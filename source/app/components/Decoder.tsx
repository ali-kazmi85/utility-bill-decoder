"use client";

/* eslint-disable @next/next/no-img-element -- local object-URL preview of the user's own upload */
import { useEffect, useRef, useState } from "react";
import type { PublicError } from "@/lib/web/upload";
import type { BillView } from "@/lib/web/view";
import { AskPanel, QuickQuestions, useQuestions } from "./AskPanel";
import { BillDetails } from "./BillDetails";
import { ClientError, fetchNeedsKey, getUserKey, prepareUpload, readBill, setUserKey, type PreparedUpload } from "./client";
import { ErrorPanel } from "./ErrorPanel";
import { Icon } from "./Icon";
import { KeyPanel } from "./KeyPanel";
import { Progress, type ProgressState } from "./Progress";
import { SiteHeader } from "./SiteHeader";

const GENERIC: PublicError = { kind: "unknown", status: 500, title: "Something went wrong", message: "Please try again. If it keeps happening, reload the page." };
const START: ProgressState = { readsDone: 0, recheck: null };

/** F: the uploaded bill at full size, to compare flagged values with what's printed. */
function BillLightbox({ src, open, onClose }: { src: string; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="lightbox" onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} aria-label="Your bill, full size">
      <button type="button" className="btn btn-secondary lightbox-close" onClick={onClose} autoFocus>
        Close
      </button>
      <img src={src} alt="Your uploaded bill, full size" />
    </dialog>
  );
}

export function Decoder() {
  const [preview, setPreview] = useState<string | null>(null);
  const [view, setView] = useState<BillView | null>(null);
  const [progress, setProgress] = useState<ProgressState>(START);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PublicError | null>(null);
  const [dragging, setDragging] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [lastUpload, setLastUpload] = useState<PreparedUpload | null>(null);
  const abort = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const questions = useQuestions(view?.bill ?? null);
  // Bring your own key (record 010 §9): null until /api/status answers.
  const [needsKey, setNeedsKey] = useState<boolean | null>(null);
  const [userKey, setKeyState] = useState<string | null>(null);
  const locked = needsKey === true && !userKey;

  useEffect(() => {
    // sessionStorage is read after mount (not during render) to keep server and client HTML identical.
    void fetchNeedsKey().then((needs) => {
      setKeyState(getUserKey());
      setNeedsKey(needs);
    });
  }, []);

  function changeKey(key: string | null) {
    setUserKey(key);
    setKeyState(key);
    if (key && (error?.kind === "missing_key" || error?.kind === "key_rejected")) setError(null);
  }

  /** A key problem from the server: forget the stored key so the panel asks again. */
  function noteKeyProblem(e: PublicError) {
    if (e.kind === "missing_key" || e.kind === "key_rejected") {
      setNeedsKey(true);
      setUserKey(null);
      setKeyState(null);
    }
  }

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function start(upload: PreparedUpload) {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setLastUpload(upload);
    setBusy(true);
    setError(null);
    setView(null);
    setProgress(START);
    questions.clear();
    try {
      await readBill(
        upload,
        (e) => {
          if (e.type === "progress") {
            setProgress((p) => (e.stage === "read_done" ? { ...p, readsDone: p.readsDone + 1 } : { ...p, recheck: e.count }));
          } else if (e.type === "error") {
            setView(null);
            noteKeyProblem(e.error);
            setError(e.error);
          } else setView(e.view);
        },
        ctrl.signal,
      );
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setView(null);
      const pe = e instanceof ClientError ? e.error : GENERIC;
      noteKeyProblem(pe);
      setError(pe);
    } finally {
      if (abort.current === ctrl) setBusy(false);
    }
  }

  async function choose(file: File | undefined) {
    if (!file || locked) return;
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
    questions.clear();
    if (input.current) input.current.value = "";
  }

  const fileInput = (
    <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => choose(e.target.files?.[0])} />
  );

  return (
    <>
      {/* A: the hero shrinks to a slim band once a bill is loaded, so the results start near the top. */}
      <div className={`mesh wave-dots-tr${preview ? " hero-compact" : ""}`}>
        <SiteHeader dark />
        {!preview && (
          <section className="container hero">
            <h1 className="hero-heading">
              Your bill, <span className="keyword">decoded</span>.
            </h1>
            <p className="lead hero-lead">Upload your electricity bill to see what you&apos;re paying for, then ask questions about it.</p>
          </section>
        )}
      </div>

      <main className="container main">
        {!preview ? (
          <section aria-labelledby="upload-heading">
            <span className="eyebrow">K-Electric, LESCO and IESCO</span>
            <h2 id="upload-heading" className="section-heading">
              Upload your bill
            </h2>
            {needsKey && <KeyPanel current={userKey} onChange={changeKey} />}
            <div
              className={`dropzone${dragging ? " dragging" : ""}${locked ? " locked" : ""}`}
              aria-disabled={locked || undefined}
              onDragOver={(e) => {
                e.preventDefault();
                if (!locked) setDragging(true);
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
              <p className="caption">{locked ? "Add your OpenAI API key above first." : "JPEG, PNG or WebP. Large photos are shrunk before upload."}</p>
              <button type="button" className="btn btn-primary" onClick={() => input.current?.click()} disabled={locked}>
                Choose a bill image
              </button>
              {fileInput}
            </div>
            {error && <ErrorPanel error={error} />}
            <p className="caption">
              The image is sent to OpenAI to read it{needsKey ? ", using your key" : ""}. The app doesn&apos;t save your bill, and never shows names, addresses or account numbers.
            </p>
          </section>
        ) : (
          <>
            <div className="results">
              <aside className="bill-preview">
                <button type="button" className="preview-btn" onClick={() => setZoomed(true)} aria-label="Show your bill full size">
                  <img src={preview} alt="Your uploaded bill" />
                  <span className="preview-hint">Tap to enlarge</span>
                </button>
                <button type="button" className="btn btn-secondary" onClick={reset}>
                  Upload another bill
                </button>
                {fileInput}
              </aside>
              <div className="results-main">
                {error ? (
                  <>
                    <span className="eyebrow">Your bill</span>
                    <h2 className="section-heading">We couldn&apos;t finish reading it</h2>
                    {needsKey && !userKey && <KeyPanel current={null} onChange={changeKey} />}
                    <ErrorPanel error={error} onRetry={lastUpload && !locked ? () => start(lastUpload) : undefined} />
                  </>
                ) : view ? (
                  <BillDetails view={view} quick={<QuickQuestions q={questions} />} />
                ) : busy ? (
                  <>
                    <span className="eyebrow">Your bill</span>
                    <h2 className="section-heading">Reading your bill</h2>
                    <Progress state={progress} />
                  </>
                ) : null}
              </div>
            </div>
            {view && <AskPanel q={questions} />}
            <BillLightbox src={preview} open={zoomed} onClose={() => setZoomed(false)} />
          </>
        )}
      </main>
    </>
  );
}
