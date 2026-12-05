import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { enhanceImage, estimateSkew, zoomTiles } from "./image";

/** A white page with dark horizontal "text lines", like a scanned bill. */
async function page(width = 1200, height = 1600): Promise<Buffer> {
  const lines = Array.from({ length: 40 }, (_, i) => {
    const y = 80 + i * 36;
    const x = 80 + (i % 3) * 40;
    return `<rect x="${x}" y="${y}" width="${width - 2 * x}" height="10" fill="#222"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#fff"/>${lines}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

const rotated = async (img: Buffer, deg: number) =>
  sharp(img).rotate(deg, { background: "#ffffff" }).png().toBuffer();

describe("estimateSkew", () => {
  it("finds no skew on a straight page", async () => {
    expect(Math.abs(await estimateSkew(await page()))).toBeLessThanOrEqual(0.25);
  });

  it.each([3, -2, 1.5])("finds a %s° clockwise tilt", async (deg) => {
    const angle = await estimateSkew(await rotated(await page(), deg));
    expect(Math.abs(angle - deg)).toBeLessThanOrEqual(0.3);
  });
});

describe("enhanceImage", () => {
  it("straightens a tilted page and reports the correction", async () => {
    const out = await enhanceImage(await rotated(await page(), 3));
    expect(Math.abs(out.deskewDegrees - 3)).toBeLessThanOrEqual(0.3);
    expect(Math.abs(await estimateSkew(out.buffer))).toBeLessThanOrEqual(0.3);
  });

  it("upscales small photos so the long side is at least minLongSide", async () => {
    const small = await sharp(await page()).resize(600).png().toBuffer();
    const out = await enhanceImage(small, { minLongSide: 2400 });
    const meta = await sharp(out.buffer).metadata();
    expect(Math.max(meta.width!, meta.height!)).toBeGreaterThanOrEqual(2390);
  });

  it("leaves a straight page unrotated", async () => {
    const out = await enhanceImage(await page());
    expect(out.deskewDegrees).toBe(0);
  });
});

describe("zoomTiles", () => {
  it("cuts overlapping tiles that together cover the page, each enlarged", async () => {
    const tiles = await zoomTiles(await page(1200, 1600), { rows: 2, cols: 2, overlap: 0.1, longSide: 1600 });
    expect(tiles).toHaveLength(4);
    for (const t of tiles) {
      const meta = await sharp(t.buffer).metadata();
      expect(Math.max(meta.width!, meta.height!)).toBe(1600);
    }
    expect(tiles.map((t) => t.name)).toEqual(["top-left", "top-right", "bottom-left", "bottom-right"]);
  });
});
