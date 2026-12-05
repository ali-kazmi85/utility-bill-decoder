/**
 * Errors the web app shows (record 010): plain-language title and next step,
 * never raw API text, stack traces or file paths. Server-only (imports sharp via
 * lib/image); the browser-safe part is in ./upload.
 */
import { ImageError } from "../image";
import { ModelError } from "../openai";
import { err, type PublicError } from "./upload";

export { MAX_UPLOAD_BYTES, resizePlan, uploadProblem, type PublicError, type PublicErrorKind } from "./upload";

export const NOT_A_BILL = err(
  "not_a_bill",
  422,
  "We couldn't find bill details",
  "This doesn't look like a K-Electric, LESCO or IESCO bill, or the print is too faint to read. Try a sharper photo of the full bill, taken straight on.",
);

export function publicError(e: unknown): PublicError {
  if (e instanceof ImageError) return err("unreadable", 422, "We couldn't read this image", `${e.message} Try a sharper photo, taken straight on.`);
  if (e instanceof ModelError) {
    switch (e.kind) {
      case "missing_key":
        return err("missing_key", 503, "The app isn't set up yet", "OPENAI_API_KEY is not set on the server. Copy .env.example to .env, add your key and restart the app.");
      case "auth":
      case "model_not_found":
        return err("model", 503, "The AI service isn't available", e.message);
      case "rate_limit":
      case "timeout":
      case "connection":
        return err("model", 503, "The AI service didn't respond", e.message);
      default:
        return err("model", 502, "The AI model couldn't finish", "Something went wrong while reading the bill. Try again, or try a sharper photo.");
    }
  }
  return err("unknown", 500, "Something went wrong", "Please try again. If it keeps happening, reload the page.");
}
