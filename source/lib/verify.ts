/**
 * Verified extraction (record 004): first read and second read in parallel,
 * then reconciliation with checks and targeted re-reads.
 *
 *   original image ──► first read (EXTRACT_MODEL)            ─┐
 *   enhanced image ──► second read (VERIFY_MODEL)            ─┼─► reconcile ─► Level 1 + Bill + log
 *   original image + zoomed crops ──► re-read (on dispute)   ─┘
 *
 * If one read fails, the other is used unverified (all fields medium confidence)
 * rather than failing the bill.
 */
import { runChecks, factsFrom } from "./checks";
import { getModel } from "./config";
import { extractBill, type Extraction, type ExtractOptions } from "./extract";
import { enhanceImage } from "./image";
import { reconcile, type Reconciled } from "./reconcile";
import { makeRereader, type RereadCall } from "./reread";
import { LEVEL1_KEYS, type Bill, type Level1, type Provider } from "./schema";

export interface VerifyOptions {
  providerHint?: Provider | null;
  extractModel?: string;
  verifyModel?: string;
  rereadModel?: string;
  detail?: ExtractOptions["detail"];
  reasoningEffort?: ExtractOptions["reasoningEffort"];
  /** Image the targeted re-read crops from. Default `original`: the second read already used the enhanced copy, so the tie-breaker gets a different view. */
  rereadImage?: "original" | "enhanced";
  /** Called as soon as the first read is ready. */
  onFirstRead?: (first: Extraction) => void;
  /** Progress for the web app: each read finishing, then any targeted re-read (record 010). */
  onProgress?: (event: VerifyProgress) => void;
}

export type VerifyProgress =
  | { stage: "read_done"; which: "first" | "second" }
  | { stage: "recheck"; count: number };

export interface VerifiedExtraction {
  level1: Level1;
  bill: Bill;
  first: Extraction;
  second: Extraction | null;
  reconciliation: Omit<Reconciled, "level1" | "bill">;
  rereads: RereadCall[];
  meta: { verified: boolean; deskewDegrees: number; ms: number; error?: string };
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Reconciliation result when only one read is available. */
function unverified(ex: Extraction, note: string): Omit<Reconciled, "level1" | "bill"> {
  const checks = runChecks(factsFrom(ex.bill, ex.level1));
  const failing = new Set(checks.filter((c) => c.status === "fail").flatMap((c) => c.fields));
  return {
    fields: LEVEL1_KEYS.map((field) => ({
      field,
      first: ex.level1[field],
      second: null,
      final: ex.level1[field],
      resolution: "agreed",
      confidence: failing.has(field) ? "low" : "medium",
      note,
    })),
    disputed: [],
    checks: { first: checks, second: [], final: checks },
    otherDisagreements: [],
  };
}

export async function verifyBill(image: Buffer, opts: VerifyOptions = {}): Promise<VerifiedExtraction> {
  const started = Date.now();
  const common = { providerHint: opts.providerHint, detail: opts.detail, reasoningEffort: opts.reasoningEffort };

  const firstP = extractBill(image, { ...common, model: opts.extractModel ?? getModel("extract") }).then((ex) => {
    opts.onFirstRead?.(ex);
    opts.onProgress?.({ stage: "read_done", which: "first" });
    return ex;
  });
  const enhanced = await enhanceImage(image);
  const secondP = extractBill(enhanced.buffer, { ...common, model: opts.verifyModel ?? getModel("verify") }).then((ex) => {
    opts.onProgress?.({ stage: "read_done", which: "second" });
    return ex;
  });
  const [r1, r2] = await Promise.allSettled([firstP, secondP]);

  const meta = (verified: boolean, error?: string) => ({
    verified,
    deskewDegrees: enhanced.deskewDegrees,
    ms: Date.now() - started,
    ...(error ? { error } : {}),
  });

  if (r1.status === "rejected" && r2.status === "rejected") throw r1.reason;
  if (r1.status === "rejected" || r2.status === "rejected") {
    const ok = (r1.status === "fulfilled" ? r1.value : (r2 as PromiseFulfilledResult<Extraction>).value);
    const failed = r1.status === "rejected" ? `first read failed: ${message(r1.reason)}` : `second read failed: ${message((r2 as PromiseRejectedResult).reason)}`;
    return { level1: ok.level1, bill: ok.bill, first: ok, second: null, reconciliation: unverified(ok, failed), rereads: [], meta: meta(false, failed) };
  }

  const rereads: RereadCall[] = [];
  const rereadSource = opts.rereadImage === "enhanced" ? enhanced.buffer : image;
  const reread = makeRereader(rereadSource, { model: opts.rereadModel }, rereads);
  const rereader: typeof reread = (requests) => {
    opts.onProgress?.({ stage: "recheck", count: requests.length });
    return reread(requests);
  };
  const { level1, bill, ...reconciliation } = await reconcile(r1.value, r2.value, rereader);
  return { level1, bill, first: r1.value, second: r2.value, reconciliation, rereads, meta: meta(true) };
}
