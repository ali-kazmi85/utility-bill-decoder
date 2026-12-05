"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export interface ProgressState {
  readsDone: number;
  recheck: number | null;
}

type Status = "done" | "active" | "pending";

function Step({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <li className={`step step-${status}`}>
      {status === "done" ? <Icon name="check" size={22} /> : status === "active" ? <Icon name="clock" size={22} /> : <span className="step-dot" aria-hidden />}
      <span>
        {children}
        <span className="sr-only">{status === "done" ? " (done)" : status === "active" ? " (in progress)" : ""}</span>
      </span>
    </li>
  );
}

/** Real pipeline stages streamed from /api/extract (record 010). */
export function Progress({ state }: { state: ProgressState }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const readsDone = state.readsDone >= 2;
  return (
    <div className="progress" aria-live="polite">
      <ol className="steps">
        <Step status={readsDone ? "done" : "active"}>
          Reading your bill twice, independently{state.readsDone === 1 ? " (1 of 2 done)" : ""}
        </Step>
        <Step status={readsDone ? (state.recheck ? "done" : "active") : "pending"}>Comparing the two reads and checking the totals</Step>
        {state.recheck != null && (
          <Step status="active">
            Looking again at {state.recheck === 1 ? "1 value" : `${state.recheck} values`} the reads disagreed on
          </Step>
        )}
      </ol>
      <p className="caption">
        {seconds} {seconds === 1 ? "second" : "seconds"} so far. It usually takes 20–40 seconds.
      </p>
    </div>
  );
}
