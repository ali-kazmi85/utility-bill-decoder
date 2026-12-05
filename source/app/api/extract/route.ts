/**
 * POST /api/extract — multipart form with one `bill` image (record 010).
 *
 * Streams newline-delimited JSON so the page can show the first read while
 * verification runs:
 *   {"type":"first","view":BillView}      as soon as the first read is ready
 *   {"type":"verified","view":BillView}   after the second read and reconciliation
 *   {"type":"error","error":PublicError}  if the bill can't be read
 * Problems found before streaming starts (no key, bad file) return JSON with an HTTP error status.
 * Bill content is never logged.
 */
import { getApiKey } from "@/lib/config";
import { providerFromFileName } from "@/lib/extract";
import { prepareImage } from "@/lib/image";
import { ModelError } from "@/lib/openai";
import { verifyBill } from "@/lib/verify";
import { NOT_A_BILL, publicError, uploadProblem, type PublicError } from "@/lib/web/errors";
import { looksLikeBill, viewFromFirst, viewFromVerified } from "@/lib/web/view";

// Two reads in parallel plus possible re-reads: typically 20–40 s, longer on a slow API.
export const maxDuration = 300;

const fail = (e: PublicError) => Response.json({ error: e }, { status: e.status });

export async function POST(request: Request) {
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("bill");
  } catch {
    file = null;
  }
  if (!(file instanceof File)) {
    return fail({ kind: "bad_request", status: 400, title: "No image received", message: "Choose a bill image and try again." });
  }
  const problem = uploadProblem(file);
  if (problem) return fail(problem);

  try {
    getApiKey();
  } catch {
    return fail(publicError(new ModelError("missing_key", "OPENAI_API_KEY is not set.")));
  }

  const image = Buffer.from(await file.arrayBuffer());
  try {
    await prepareImage(image, { maxSide: 64 }); // cheap decode check before any model call
  } catch (err) {
    return fail(publicError(err));
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        const result = await verifyBill(image, {
          providerHint: providerFromFileName(file.name),
          onFirstRead: (first) => {
            if (looksLikeBill(first.level1)) send({ type: "first", view: viewFromFirst(first) });
          },
        });
        if (!looksLikeBill(result.level1)) send({ type: "error", error: NOT_A_BILL });
        else send({ type: "verified", view: viewFromVerified(result) });
      } catch (err) {
        send({ type: "error", error: publicError(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}
