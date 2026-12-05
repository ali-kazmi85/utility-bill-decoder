/**
 * Image preparation before a model read.
 * First read: honour EXIF rotation, flatten transparency, cap the size, re-encode.
 * Values are never altered; only the picture is prepared.
 */
import sharp from "sharp";

export interface PreparedImage {
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
}

export class ImageError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ImageError";
  }
}

export interface PrepareOptions {
  /** Longest side after resizing (never enlarges unless `minSide` asks for it). */
  maxSide?: number;
  /** Upscale so the shortest side is at least this many pixels (small phone photos). */
  minSide?: number;
}

export async function prepareImage(input: Buffer, opts: PrepareOptions = {}): Promise<PreparedImage> {
  const { maxSide = 2400, minSide = 0 } = opts;
  let meta;
  try {
    meta = await sharp(input).metadata();
  } catch (err) {
    throw new ImageError("The file isn't a readable image. Upload a PNG or JPEG photo or scan of the bill.", { cause: err });
  }
  if (!meta.width || !meta.height) throw new ImageError("The image has no size information.");

  // EXIF orientation 5–8 swaps width and height.
  const swap = (meta.orientation ?? 1) >= 5;
  const w = swap ? meta.height : meta.width;
  const h = swap ? meta.width : meta.height;
  let scale = Math.min(1, maxSide / Math.max(w, h));
  if (minSide && Math.min(w, h) * scale < minSide) scale = Math.min(minSide / Math.min(w, h), maxSide / Math.max(w, h));

  const out = await sharp(input)
    .rotate()
    .flatten({ background: "#ffffff" })
    .resize(Math.round(w * scale), Math.round(h * scale), { kernel: "lanczos3" })
    .jpeg({ quality: 92 })
    .toBuffer({ resolveWithObject: true });

  return {
    dataUrl: `data:image/jpeg;base64,${out.data.toString("base64")}`,
    width: out.info.width,
    height: out.info.height,
    bytes: out.data.length,
  };
}

// ---------------------------------------------------------------------------
// Second read (record 004): an enhanced copy of the image
// ---------------------------------------------------------------------------

/**
 * Estimate the page tilt in degrees (positive = rotated clockwise) from the
 * projection profile of dark pixels: text rows line up best at the true angle.
 */
export async function estimateSkew(input: Buffer, maxDegrees = 8): Promise<number> {
  const { data, info } = await sharp(input)
    .rotate()
    .flatten({ background: "#ffffff" })
    .greyscale()
    .resize({ width: 900, withoutEnlargement: false })
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const xs: number[] = [];
  const ys: number[] = [];
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[y * info.width + x] < 110) {
        xs.push(x);
        ys.push(y);
      }
    }
  }
  if (xs.length < 200) return 0;

  const size = info.width + info.height;
  const score = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    const bins = new Float64Array(2 * size);
    for (let i = 0; i < xs.length; i++) bins[Math.round(ys[i] * cos - xs[i] * sin) + size]++;
    let s = 0;
    for (const b of bins) s += b * b;
    return s;
  };

  const search = (from: number, to: number, step: number) => {
    let best = 0;
    let bestScore = -1;
    for (let d = from; d <= to + 1e-9; d += step) {
      const s = score(d);
      if (s > bestScore) [best, bestScore] = [d, s];
    }
    return best;
  };
  const coarse = search(-maxDegrees, maxDegrees, 0.5);
  return Math.round(search(coarse - 0.5, coarse + 0.5, 0.1) * 10) / 10;
}

export interface EnhancedImage {
  buffer: Buffer;
  /** Clockwise tilt that was corrected (0 if none). */
  deskewDegrees: number;
}

/** Deskew, stretch contrast, sharpen and upscale. Pixels change; printed values don't. */
export async function enhanceImage(
  input: Buffer,
  opts: { minLongSide?: number; minSkew?: number } = {},
): Promise<EnhancedImage> {
  const { minLongSide = 2400, minSkew = 0.3 } = opts;
  let upright: Buffer;
  try {
    upright = await sharp(input).rotate().flatten({ background: "#ffffff" }).png().toBuffer();
  } catch (err) {
    throw new ImageError("The file isn't a readable image. Upload a PNG or JPEG photo or scan of the bill.", { cause: err });
  }

  const skew = await estimateSkew(upright);
  const deskewDegrees = Math.abs(skew) >= minSkew ? skew : 0;
  const straight = deskewDegrees
    ? await sharp(upright).rotate(-deskewDegrees, { background: "#ffffff" }).png().toBuffer()
    : upright;

  const meta = await sharp(straight).metadata();
  const long = Math.max(meta.width!, meta.height!);
  const scale = long < minLongSide ? minLongSide / long : 1;

  const buffer = await sharp(straight)
    .resize(Math.round(meta.width! * scale), Math.round(meta.height! * scale), { kernel: "lanczos3" })
    .normalise({ lower: 1, upper: 99 })
    .sharpen({ sigma: 1 })
    .png()
    .toBuffer();
  return { buffer, deskewDegrees };
}

export interface Tile {
  name: string;
  buffer: Buffer;
}

/** Overlapping crops of the page, each enlarged, for targeted re-reads of small print. */
export async function zoomTiles(
  input: Buffer,
  opts: { rows?: number; cols?: number; overlap?: number; longSide?: number } = {},
): Promise<Tile[]> {
  const { rows = 2, cols = 2, overlap = 0.1, longSide = 1600 } = opts;
  const meta = await sharp(input).metadata();
  const W = meta.width!;
  const H = meta.height!;
  const rowNames = rows === 2 ? ["top", "bottom"] : Array.from({ length: rows }, (_, i) => `row${i + 1}`);
  const colNames = cols === 2 ? ["left", "right"] : Array.from({ length: cols }, (_, i) => `col${i + 1}`);

  const tiles: Tile[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const left = Math.max(0, Math.floor((c / cols - overlap / 2) * W));
      const top = Math.max(0, Math.floor((r / rows - overlap / 2) * H));
      const right = Math.min(W, Math.ceil(((c + 1) / cols + overlap / 2) * W));
      const bottom = Math.min(H, Math.ceil(((r + 1) / rows + overlap / 2) * H));
      const w = right - left;
      const h = bottom - top;
      const s = longSide / Math.max(w, h);
      const buffer = await sharp(input)
        .extract({ left, top, width: w, height: h })
        .resize(Math.round(w * s), Math.round(h * s), { kernel: "lanczos3" })
        .png()
        .toBuffer();
      tiles.push({ name: `${rowNames[r]}-${colNames[c]}`, buffer });
    }
  }
  return tiles;
}
