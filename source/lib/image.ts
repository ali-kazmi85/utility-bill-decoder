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
