"use client";

import type { Level1 } from "@/lib/schema";
import { billBreakdown, type Breakdown } from "@/lib/web/breakdown";
import type { BillView, FieldStatus } from "@/lib/web/view";
import { Icon } from "./Icon";
import { amount, CHARGE_LABELS, date, month, pkr, PROVIDER_NAMES, shortMonth, TAX_LABELS, units } from "./format";

type Field = keyof Level1;

const DASH = (
  <span className="not-shown" title="Not printed, or couldn't be read reliably">
    —
  </span>
);

/** Low-confidence marker (brand.md §5): alert icon and warning text; the reason is in the flags list. */
function Marker({ status, flag }: { status?: FieldStatus; flag?: string }) {
  if (!status || (status.confidence !== "low" && status.resolution !== "null")) return null;
  const why = flag ?? "Verification couldn't confirm this value. Check it against your bill.";
  return (
    <span className="marker" title={why}>
      <Icon name="alert" size={14} accent="var(--warning)" />
      Check
    </span>
  );
}

const show = <T,>(v: T | null | undefined, f: (x: T) => React.ReactNode) => (v == null ? DASH : f(v));

function SectionTitle({ icon, eyebrow, title, marker }: { icon: Parameters<typeof Icon>[0]["name"]; eyebrow: string; title: string; marker?: React.ReactNode }) {
  return (
    <div className="section-title">
      <Icon name={icon} size={32} />
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h3 className="sub-heading">
          {title} {marker}
        </h3>
      </div>
    </div>
  );
}

function Row({ label, value, marker }: { label: string; value: React.ReactNode; marker?: React.ReactNode }) {
  return (
    <div className="dl-row">
      <dt>{label}</dt>
      <dd>
        {value} {marker}
      </dd>
    </div>
  );
}

/** A: the answer first — how much, by when — with the supporting numbers on a quieter line. */
function AnswerHeader({ view, mark }: { view: BillView; mark: (f: Field) => React.ReactNode }) {
  const { level1: l1, bill } = view;
  const pay = l1.payable_within_due_date;
  return (
    <header className="answer">
      <span className="eyebrow">{l1.bill_month ? `Your ${month(l1.bill_month)} bill` : "Your bill"}</span>
      <h2 className="answer-heading">
        {pay == null ? (
          "The amount payable isn't readable on this bill"
        ) : pay < 0 ? (
          <>Nothing to pay: you have a credit of {pkr(-pay)}</>
        ) : pay === 0 ? (
          "Nothing to pay this month"
        ) : (
          <>
            Pay <span className="nowrap">{pkr(pay)}</span>
            {l1.due_date ? (
              <>
                {" "}by <span className="nowrap">{date(l1.due_date)}</span>
              </>
            ) : null}
          </>
        )}{" "}
        {mark("payable_within_due_date")} {mark("due_date")}
      </h2>
      <dl className="answer-facts">
        <div>
          <dt>After the due date</dt>
          <dd>
            {show(l1.payable_after_due_date, pkr)} {mark("payable_after_due_date")}
          </dd>
        </div>
        <div>
          <dt>Units used</dt>
          <dd>
            {show(l1.units_consumed, units)} {mark("units_consumed")}
          </dd>
        </div>
        <div>
          <dt>This month&apos;s charges</dt>
          <dd>
            {show(l1.current_bill, pkr)} {mark("current_bill")}
          </dd>
        </div>
      </dl>
      <div className="chips">
        <span className="chip">{PROVIDER_NAMES[l1.provider]}</span>
        {l1.tariff && <span className="chip">Tariff {l1.tariff}</span>}
        {bill.net_metered && (
          <span className="chip chip-icon">
            <Icon name="bolt" size={16} /> Net metered (solar)
          </span>
        )}
        {view.verified && (
          <span className="chip chip-icon">
            <Icon name="check" size={16} /> Checked by a second read
          </span>
        )}
      </div>
    </header>
  );
}

/** B: the one visual — the printed totals as a single bar, then the sum written out. */
function AddsUp({ b }: { b: Breakdown }) {
  const segments = [
    ...b.parts.map((p) => ({ ...p, cls: `seg-${p.key}` })),
    ...b.adjustments.map((a) => ({ ...a, cls: `seg-adj-${a.key}` })),
  ].filter((s) => s.amount > 0);
  const total = segments.reduce((a, s) => a + s.amount, 0);
  return (
    <div className="adds-up">
      {total > 0 && (
        <div className="bar-stack" role="img" aria-label={segments.map((s) => `${s.label} ${pkr(s.amount)}`).join(", ")}>
          {segments.map((s) => (
            <span key={s.key + s.label} className={`seg ${s.cls}`} style={{ flexGrow: s.amount }} />
          ))}
        </div>
      )}
      <table className="sum">
        <tbody>
          {b.parts.map((p) => (
            <tr key={p.key}>
              <td>
                <span className={`swatch seg-${p.key}`} aria-hidden /> {p.label}
              </td>
              <td className="num">{amount(p.amount)}</td>
            </tr>
          ))}
          {b.currentBill != null && (
            <tr className="subtotal">
              <td>This month&apos;s charges</td>
              <td className="num">{amount(b.currentBill)}</td>
            </tr>
          )}
          {b.adjustments.map((a) => (
            <tr key={a.key}>
              <td>
                <span className={`swatch seg-adj-${a.key}${a.amount < 0 ? " swatch-credit" : ""}`} aria-hidden /> {a.label}
              </td>
              <td className="num">{amount(a.amount)}</td>
            </tr>
          ))}
          {b.payable != null && b.currentBill != null && (
            <tr className="total">
              <td>Payable by the due date</td>
              <td className="num">{amount(b.payable)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="caption">
        Amounts in PKR, as printed.
        {b.rounded ? " The bill rounds the amount payable to the nearest rupee." : ""}
        {[...b.parts, ...b.adjustments].some((x) => x.key === "other") ? " “Difference” is worked out from the printed totals." : ""}
      </p>
    </div>
  );
}

function LineTable({ kind, rows, labels, total, empty, totalLabel, mark }: {
  kind: string;
  rows: { label: string; type: string; amount: number }[];
  labels: Record<string, string>;
  total: number | null;
  empty: string;
  totalLabel: string;
  mark: React.ReactNode;
}) {
  return (
    <table className="table">
      <caption className="sr-only">{kind}</caption>
      <thead>
        <tr>
          <th>Line on your bill</th>
          <th className="kind-col">Kind</th>
          <th className="num">PKR</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((c, i) => (
          <tr key={i}>
            <td>
              {c.label}
              {/* Narrow screens drop the Kind column and show it under the line instead. */}
              <span className="kind-inline">{labels[c.type] ?? c.type}</span>
            </td>
            <td className="kind-col">{labels[c.type] ?? c.type}</td>
            <td className="num">{amount(c.amount)}</td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={3} className="not-shown">
              {empty}
            </td>
          </tr>
        )}
      </tbody>
      <tfoot>
        <tr>
          <td>
            {totalLabel} {mark}
          </td>
          <td className="kind-col" />
          <td className="num">{show(total, amount)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

const DETAIL_FIELDS: Field[] = ["bill_month", "reading_date", "issue_date", "due_date", "previous_reading", "current_reading", "units_consumed", "sanctioned_load_kw", "arrears"];

export function BillDetails({ view, quick }: { view: BillView; quick?: React.ReactNode }) {
  const { level1: l1, bill } = view;
  const flagFor = (f: string) => view.flags.find((x) => x.field === f)?.message;
  const mark = (f: Field) => <Marker status={view.fields[f]} flag={flagFor(f)} />;
  const breakdown = billBreakdown(bill);

  // E: history columns that are empty for every month are hidden.
  const history = bill.history.filter((h) => h.month);
  const hasBilled = history.some((h) => h.billed_amount != null);
  const hasPaid = history.some((h) => h.payment != null);
  const partial = (hasBilled && history.some((h) => h.billed_amount == null)) || (hasPaid && history.some((h) => h.payment == null));
  const maxUnits = Math.max(1, ...history.map((h) => h.units ?? 0));
  const historyFlagged = view.flags.some((f) => f.field.startsWith("history."));

  const showRegisters = bill.registers.length > 1 || bill.net_metered;
  const detailsFlagged = DETAIL_FIELDS.some((f) => view.fields[f]?.confidence === "low" || view.fields[f]?.resolution === "null");

  return (
    <div className="details">
      <AnswerHeader view={view} mark={mark} />
      {quick}

      {view.notice && <p className="warning-note">{view.notice}</p>}
      {view.flags.length > 0 && (
        <div className="flags">
          <p className="flags-title">
            <Icon name="alert" size={20} accent="var(--warning)" /> {view.flags.length === 1 ? "1 value to double-check" : `${view.flags.length} values to double-check`}
          </p>
          <ul>
            {view.flags.map((f) => (
              <li key={f.field}>
                <strong>{f.label}:</strong> {f.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <section>
        <SectionTitle icon="layers" eyebrow="Where your money goes" title="How your bill adds up" />
        {breakdown ? <AddsUp b={breakdown} /> : <p className="not-shown">The bill&apos;s totals couldn&apos;t be read, so they can&apos;t be broken down.</p>}

        <h4 className="table-title">
          <Icon name="layers" size={22} /> Charges {mark("charges")}
        </h4>
        <LineTable
          kind="Charges"
          rows={bill.charges}
          labels={CHARGE_LABELS}
          total={l1.total_charges}
          empty="No individual charges are printed."
          totalLabel="Total charges"
          mark={mark("total_charges")}
        />

        <h4 className="table-title">
          <Icon name="shield" size={22} /> Taxes and duties {mark("taxes")}
        </h4>
        <LineTable
          kind="Taxes"
          rows={bill.taxes}
          labels={TAX_LABELS}
          total={l1.total_taxes}
          empty={l1.total_taxes != null ? "Only a combined tax amount is printed." : "No taxes are printed."}
          totalLabel="Total taxes"
          mark={mark("total_taxes")}
        />
        {bill.fpa.amount != null && (
          <p className="caption">
            Fuel adjustment: {pkr(bill.fpa.amount)}
            {bill.fpa.month ? `, for ${month(bill.fpa.month)}` : ""}.
          </p>
        )}
      </section>

      {history.length > 0 && (
        <section>
          <SectionTitle icon="growth" eyebrow="History" title="Your past months" marker={historyFlagged ? <span className="marker"><Icon name="alert" size={14} accent="var(--warning)" />Check</span> : null} />
          <table className="table history">
            <thead>
              <tr>
                <th>Month</th>
                <th className="num">Units</th>
                <th className="bar-col" aria-hidden />
                {hasBilled && <th className="num">Billed</th>}
                {hasPaid && <th className="num">Paid</th>}
              </tr>
            </thead>
            <tbody>
              {history.map((h) => {
                const current = h.month === l1.bill_month;
                return (
                  <tr key={h.month} className={current ? "current" : undefined}>
                    <td>
                      {shortMonth(h.month!)}
                      {current && <span className="this-bill"> this bill</span>}
                    </td>
                    <td className="num">{show(h.units, units)}</td>
                    <td className="bar-col" aria-hidden>
                      <span className="bar" style={{ width: `${Math.max(0, ((h.units ?? 0) / maxUnits) * 100)}%` }} />
                    </td>
                    {hasBilled && <td className="num">{show(h.billed_amount, amount)}</td>}
                    {hasPaid && <td className="num">{show(h.payment, amount)}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="caption">
            Amounts in PKR, as printed.
            {!hasBilled && !hasPaid ? " This bill prints units only in its history." : ""}
            {partial && l1.provider === "KE" ? " K-Electric prints billed and paid amounts for the last 3 months only." : ""}
            {partial && l1.provider !== "KE" ? " A dash means the value isn't printed or couldn't be read reliably." : ""}
          </p>
        </section>
      )}

      {showRegisters && (
        <section>
          <SectionTitle icon="bolt" eyebrow="Meter registers" title={bill.net_metered ? "Grid import and solar export" : "Meter registers"} />
          {bill.net_metered && bill.net_metering_evidence.length > 0 && (
            <p className="caption">Net metering shown by: {bill.net_metering_evidence.map((e) => `“${e.text}”`).join(", ")}.</p>
          )}
          <table className="table">
            <thead>
              <tr>
                <th>Register</th>
                <th className="num">Previous</th>
                <th className="num">Present</th>
                <th className="num">Units</th>
              </tr>
            </thead>
            <tbody>
              {bill.registers.map((r, i) => (
                <tr key={i}>
                  <td>
                    {r.direction === "export" ? "Export" : r.direction === "net" ? "Net" : "Import"}
                    {r.band !== "total" ? `, ${r.band === "peak" ? "peak" : "off-peak"}` : ""}
                    {r.label ? <span className="caption"> ({r.label})</span> : null}
                  </td>
                  <td className="num">{show(r.previous, units)}</td>
                  <td className="num">{show(r.present, units)}</td>
                  <td className="num">{show(r.units, units)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <details className="more" open={detailsFlagged || undefined}>
        <summary>
          <Icon name="checklist" size={22} /> Dates and meter readings {detailsFlagged && <span className="marker"><Icon name="alert" size={14} accent="var(--warning)" />Check</span>}
        </summary>
        <dl className="dl">
          <Row label="Bill month" value={show(l1.bill_month, month)} marker={mark("bill_month")} />
          <Row label="Reading date" value={show(l1.reading_date, date)} marker={mark("reading_date")} />
          <Row label="Issue date" value={show(l1.issue_date, date)} marker={mark("issue_date")} />
          <Row label="Due date" value={show(l1.due_date, date)} marker={mark("due_date")} />
          <Row label="Previous reading" value={show(l1.previous_reading, units)} marker={mark("previous_reading")} />
          <Row label="Current reading" value={show(l1.current_reading, units)} marker={mark("current_reading")} />
          <Row label="Units consumed" value={show(l1.units_consumed, units)} marker={mark("units_consumed")} />
          <Row label="Sanctioned load" value={show(l1.sanctioned_load_kw, (v) => `${v} kW`)} marker={mark("sanctioned_load_kw")} />
          <Row label="Arrears" value={show(l1.arrears, pkr)} marker={mark("arrears")} />
        </dl>
        {(l1.previous_reading == null || l1.current_reading == null) && (bill.registers.length > 1 || bill.meter_change.detected) && (
          <p className="caption">This bill prints several meter registers or a meter change, so a single previous and current reading isn&apos;t shown.</p>
        )}
        {l1.previous_reading != null && bill.registers.length > 1 && (
          <p className="caption">This is a time-of-use bill: the readings shown are the off-peak register. All registers are listed in the meter registers table.</p>
        )}
      </details>
    </div>
  );
}
