"use client";

/* eslint-disable @next/next/no-img-element -- local object-URL preview of the user's own upload */
import { useEffect, useRef, useState } from "react";
import type { BillView } from "@/lib/web/view";
import type { PublicError } from "@/lib/web/upload";
import { AskPanel } from "./AskPanel";
import { BillDetails } from "./BillDetails";
import { ClientError, prepareUpload, readBill, type PreparedUpload } from "./client";
import { ErrorPanel } from "./ErrorPanel";
import { Icon } from "./Icon";

const GENERIC: PublicError = { kind: "unknown", status: 500, title: "Something went wrong", message: "Please try again. If it keeps happening, reload the page." };

export function Decoder() {
  const [preview, setPreview] = useState<string | null>(null);
  const [view, setView] = useState<BillView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PublicError | null>(null);
  const [dragging, setDragging] = useState(false);
  const [lastUpload, setLastUpload] = useState<PreparedUpload | null>(null);
  const abort = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function start(upload: PreparedUpload) {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setLastUpload(upload);
    setBusy(true);
    setError(null);
    setView(null);
    try {
      await readBill(
        upload,
        (e) => {
          if (e.type === "error") {
            setView(null);
            setError(e.error);
          } else setView(e.view);
        },
        ctrl.signal,
      );
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setView(null);
      setError(e instanceof ClientError ? e.error : GENERIC);
    } finally {
      if (abort.current === ctrl) setBusy(false);
    }
  }

  async function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const upload = await prepareUpload(file);
      setPreview(URL.createObjectURL(upload.blob));
      await start(upload);
    } catch (e) {
      setError(e instanceof ClientError ? e.error : GENERIC);
    }
  }

  function reset() {
    abort.current?.abort();
    setPreview(null);
    setView(null);
    setError(null);
    setBusy(false);
    setLastUpload(null);
    if (input.current) input.current.value = "";
  }

  const fileInput = (
    <input
      ref={input}
      type="file"
      accept="image/*"
      className="sr-only"
      tabIndex={-1}
      aria-hidden
      onChange={(e) => choose(e.target.files?.[0])}
    />
  );

  if (!preview) {
    return (
      <section aria-labelledby="upload-heading">
        <span className="eyebrow">Step 1</span>
        <h2 id="upload-heading" className="section-heading">
          Upload your bill
        </h2>
        <div
          className={`dropzone${dragging ? " dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void choose(e.dataTransfer.files?.[0]);
          }}
        >
          <Icon name="doc" size={48} />
          <p className="dropzone-title">Drag a photo or scan of your bill here</p>
          <p className="caption">K-Electric, LESCO or IESCO · JPEG, PNG or WebP · large photos are shrunk before upload</p>
          <button type="button" className="btn btn-primary" onClick={() => input.current?.click()}>
            Choose a bill image
          </button>
          {fileInput}
        </div>
        {error && <ErrorPanel error={error} />}
        <p className="caption">
          The image is sent to OpenAI to read it. The app doesn&apos;t save your bill, and never shows names, addresses or account numbers.
        </p>
      </section>
    );
  }

  return (
    <>
      <div className="results">
        <aside className="bill-preview">
          <img src={preview} alt="Your uploaded bill" />
          <button type="button" className="btn btn-secondary" onClick={reset}>
            Upload another bill
          </button>
          {fileInput}
        </aside>
        <div className="results-main">
          <span className="eyebrow">Your bill</span>
          <h2 className="section-heading">What you&apos;re paying for</h2>
          {error ? (
            <ErrorPanel error={error} onRetry={lastUpload ? () => start(lastUpload) : undefined} />
          ) : view ? (
            <BillDetails view={view} />
          ) : busy ? (
            <div className="reading" aria-live="polite">
              <p>
                <Icon name="clock" size={20} /> Reading your bill. This takes about 20–40 seconds: two independent reads are compared and any
                disagreement is looked at again.
              </p>
              <div className="skeleton" />
              <div className="skeleton short" />
              <div className="skeleton" />
            </div>
          ) : null}
        </div>
      </div>
      {view && <AskPanel key={view.bill.bill_month ?? "bill"} bill={view.bill} ready={view.stage === "verified"} />}
    </>
  );
}
