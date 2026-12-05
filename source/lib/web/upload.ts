/**
 * Upload limits and error shape shared by the browser and the API routes (record 010).
 * No server imports: this file is bundled into the page.
 */

export type PublicErrorKind = "missing_key" | "key_rejected" | "unreadable" | "not_a_bill" | "too_large" | "unsupported" | "model" | "bad_request" | "unknown";

export interface PublicError {
  kind: PublicErrorKind;
  status: number;
  title: string;
  message: string;
}

export const err = (kind: PublicErrorKind, status: number, title: string, message: string): PublicError => ({ kind, status, title, message });

/** Under Vercel's 4.5 MB request body limit, with room for the multipart envelope. */
export const MAX_UPLOAD_BYTES = 4_000_000;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** The pipeline reads at up to 2,400 px; a little more keeps detail for the zoomed re-read crops. */
export const MAX_LONG_SIDE = 3200;
const REENCODE_ABOVE_BYTES = 3_000_000;

export function uploadProblem(file: { size: number; type: string }): PublicError | null {
  if (!ACCEPTED_TYPES.includes(file.type))
    return err("unsupported", 415, "This file type isn't supported", "Upload a photo or scan of the bill as a JPEG, PNG or WebP image.");
  if (file.size === 0) return err("unreadable", 422, "The file is empty", "Choose the bill image again.");
  if (file.size > MAX_UPLOAD_BYTES)
    return err("too_large", 413, "The image is too large", "Images must be under 4 MB. The app shrinks photos automatically; if this persists, take a smaller photo.");
  return null;
}

/** Whether the browser should shrink or re-encode an image before upload, and to what size. */
export function resizePlan(width: number, height: number, bytes: number): { reencode: boolean; width: number; height: number } {
  const scale = Math.min(1, MAX_LONG_SIDE / Math.max(width, height));
  const reencode = scale < 1 || bytes > REENCODE_ABOVE_BYTES;
  return { reencode, width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Request header carrying the visitor's own OpenAI key when the server has none (record 010 §9). */
export const KEY_HEADER = "x-openai-key";

/** Shape check only (the API decides validity): "sk-" then 20–300 key characters. */
export function looksLikeKey(key: string): boolean {
  return /^sk-[A-Za-z0-9_-]{20,300}$/.test(key);
}
