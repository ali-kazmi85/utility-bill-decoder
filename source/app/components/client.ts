/**
 * Browser-side helpers: shrink large photos before upload (record 002: Vercel's
 * 4.5 MB request limit) and read the streamed extraction events.
 */
import type { BillView } from "@/lib/web/view";
import { ACCEPTED_TYPES, err, KEY_HEADER, MAX_UPLOAD_BYTES, resizePlan, uploadProblem, type PublicError } from "@/lib/web/upload";

export class ClientError extends Error {
  constructor(public readonly error: PublicError) {
    super(error.message);
  }
}

const UNSUPPORTED = err("unsupported", 415, "This file type isn't supported", "Upload a photo or scan of the bill as a JPEG, PNG or WebP image.");

/*
 * The visitor's own OpenAI key (record 010 §9), only when the server has none.
 * Kept in sessionStorage (gone when the tab closes) and sent only to this app's API.
 */
const KEY_STORE = "openai-key";

export function getUserKey(): string | null {
  try {
    return sessionStorage.getItem(KEY_STORE);
  } catch {
    return null;
  }
}

export function setUserKey(key: string | null) {
  try {
    if (key) sessionStorage.setItem(KEY_STORE, key);
    else sessionStorage.removeItem(KEY_STORE);
  } catch {
    /* storage blocked: the key simply isn't remembered */
  }
}

function keyHeaders(): Record<string, string> {
  const key = getUserKey();
  return key ? { [KEY_HEADER]: key } : {};
}

/** Whether this deployment needs the visitor's key. Assumes not if the check fails (errors will say otherwise). */
export async function fetchNeedsKey(): Promise<boolean> {
  try {
    const res = await fetch("/api/status", { cache: "no-store" });
    return Boolean((await res.json()).needsKey);
  } catch {
    return false;
  }
}

export interface PreparedUpload {
  blob: Blob;
  name: string;
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new ClientError(UNSUPPORTED))), "image/jpeg", quality),
  );
}

/** Decode the image (honouring EXIF rotation); resize or re-encode to JPEG only when needed. */
export async function prepareUpload(file: File): Promise<PreparedUpload> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ClientError(UNSUPPORTED);
  }
  const plan = resizePlan(bitmap.width, bitmap.height, file.size);
  if (!plan.reencode && ACCEPTED_TYPES.includes(file.type)) {
    bitmap.close();
    return { blob: file, name: file.name };
  }
  const canvas = document.createElement("canvas");
  canvas.width = plan.width;
  canvas.height = plan.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, plan.width, plan.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, plan.width, plan.height);
  bitmap.close();
  let blob = await toBlob(canvas, 0.92);
  if (blob.size > MAX_UPLOAD_BYTES) blob = await toBlob(canvas, 0.8);
  const name = `${file.name.replace(/\.[^.]+$/, "") || "bill"}.jpg`;
  const problem = uploadProblem({ size: blob.size, type: "image/jpeg" });
  if (problem) throw new ClientError(problem);
  return { blob, name };
}

export type ExtractEvent =
  | { type: "progress"; stage: "read_done"; which: "first" | "second" }
  | { type: "progress"; stage: "recheck"; count: number }
  | { type: "verified"; view: BillView }
  | { type: "error"; error: PublicError };

const GENERIC = err("unknown", 500, "Something went wrong", "Please try again. If it keeps happening, reload the page.");
const TIMED_OUT = err("model", 504, "Reading the bill took too long", "The connection closed before the check finished. Try again.");

async function errorFrom(res: Response): Promise<PublicError> {
  if (res.status === 413) return err("too_large", 413, "The image is too large", "Images must be under 4 MB. Try a smaller photo.");
  const body = await res.json().catch(() => null);
  return body?.error ?? GENERIC;
}

/** Upload the bill and call `onEvent` for each streamed event. Throws `ClientError` on failure. */
export async function readBill(upload: PreparedUpload, onEvent: (e: ExtractEvent) => void, signal?: AbortSignal): Promise<void> {
  const form = new FormData();
  form.append("bill", upload.blob, upload.name);
  let res: Response;
  try {
    res = await fetch("/api/extract", { method: "POST", body: form, headers: keyHeaders(), signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ClientError(err("model", 503, "The app couldn't be reached", "Check your connection and try again."));
  }
  if (!res.ok || !res.body) throw new ClientError(await errorFrom(res));

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let finished = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buffer += value;
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      const event = JSON.parse(line) as ExtractEvent;
      if (event.type !== "progress") finished = true;
      onEvent(event);
    }
    if (done) break;
  }
  if (!finished) throw new ClientError(TIMED_OUT);
}

export interface AskResult {
  question: string;
  answer: string;
  source: "model" | "computed" | "fallback";
  estimate: boolean;
  interpretation: string | null;
}

export async function ask(body: { bill: BillView["bill"]; question_id?: string; question?: string }): Promise<AskResult> {
  let res: Response;
  try {
    res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json", ...keyHeaders() }, body: JSON.stringify(body) });
  } catch {
    throw new ClientError(err("model", 503, "The app couldn't be reached", "Check your connection and try again."));
  }
  if (!res.ok) throw new ClientError(await errorFrom(res));
  return res.json();
}
