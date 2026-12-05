"use client";

import type { BillView, FieldStatus } from "@/lib/web/view";
import type { Level1 } from "@/lib/schema";
import { Icon } from "./Icon";
import { amount, CHARGE_LABELS, date, month, pkr, PROVIDER_NAMES, shortDate, shortMonth, TAX_LABELS, units } from "./format";

type Field = keyof Level1;

const NOT_SHOWN = <span className="not-shown">Not shown</span>;

/** Low-confidence marker (brand.md §5): alert icon and warning text, with the reason as a tooltip. */
function Marker({ status, flag }: { status?: FieldStatus; flag?: string }) {
  if (!status || (status.confidence !== "low" && status.resolution !== "null")) return null;
  const why = flag ?? "Verification couldn't confirm this value. Check it against your bill.";
  return (
    <span className="marker" title={why} tabIndex={0} aria-label={`Check this value: ${why}`}>
      <Icon name="alert" size={14} accent="var(--warning)" />
      Check
    </span>
  );
}

function Stat({ label, value, marker }: { label: string; value: React.ReactNode; marker?: React.ReactNode }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-number">{value}</span>
      {marker}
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

const show = <T,>(v: T | null | undefined, f: (x: T) => React.ReactNode) => (v == null ? NOT_SHOWN : f(v));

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

export function BillDetails({ view }: { view: BillView }) {
  const { level1: l1, bill } = view;
  const mark = (f: Field) => <Marker status={view.fields[f]} flag={view.flags.find((x) => x.field === f)?.message} />;
  const history = bill.history.filter((h) => h.month);
  const maxUnits = Math.max(1, ...history.map((h) => h.units ?? 0));
  const showRegisters = bill.registers.length > 1 || bill.net_metered;

  return (
    <div className="details">
      <div className="chips">
        <span className="chip">{PROVIDER_NAMES[l1.provider]}</span>
        {l1.tariff && <span className="chip">Tariff {l1.tariff}</span>}
        {l1.bill_month && <span className="chip">{month(l1.bill_month)}</span>}
        {bill.net_metered && (
          <span className="chip chip-icon">
            <Icon name="bolt" size={16} /> Net metered
          </span>
        )}
        {view.stage === "first" ? (
          <span className="chip chip-quiet chip-icon" aria-live="polite">
            <Icon name="clock" size={16} /> Checking the values…
          </span>
        ) : view.verified ? (
          <span className="chip chip-icon">
            <Icon name="check" size={16} /> Checked by a second read
          </span>
        ) : null}
      </div>

      {view.stage === "first" && (
        <p className="caption">You&apos;re seeing the first read. A second read is checking every value; flagged values will be marked.</p>
      )}
      {view.notice && <p className="warning-note">{view.notice}</p>}

      <div className="stats">
        <Stat label="Payable by due date" value={show(l1.payable_within_due_date, pkr)} marker={mark("payable_within_due_date")} />
        <Stat label="Due date" value={show(l1.due_date, shortDate)} marker={mark("due_date")} />
        <Stat label="Units used" value={show(l1.units_consumed, units)} marker={mark("units_consumed")} />
        <Stat label="This month's bill" value={show(l1.current_bill, pkr)} marker={mark("current_bill")} />
      </div>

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
        <SectionTitle icon="checklist" eyebrow="Extracted details" title="Dates, readings and amounts" />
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
          <Row label="Payable after due date" value={show(l1.payable_after_due_date, pkr)} marker={mark("payable_after_due_date")} />
          <Row
            label="Fuel adjustment (FPA)"
            value={bill.fpa.amount == null ? NOT_SHOWN : `${pkr(bill.fpa.amount)}${bill.fpa.month ? ` for ${month(bill.fpa.month)}` : ""}`}
          />
        </dl>
        {(l1.previous_reading == null || l1.current_reading == null) && (bill.registers.length > 1 || bill.meter_change.detected) && (
          <p className="caption">This bill prints several meter registers or a meter change, so a single previous/current reading isn&apos;t shown.</p>
        )}
      </section>

      <section>
        <SectionTitle icon="layers" eyebrow="Charges" title="What you're charged for" marker={mark("charges")} />
        <table className="table">
          <thead>
            <tr>
              <th>Item as printed</th>
              <th>Type</th>
              <th className="num">PKR</th>
            </tr>
          </thead>
          <tbody>
            {bill.charges.map((c, i) => (
              <tr key={i}>
                <td>{c.label}</td>
                <td>{CHARGE_LABELS[c.type] ?? c.type}</td>
                <td className="num">{amount(c.amount)}</td>
              </tr>
            ))}
            {bill.charges.length === 0 && (
              <tr>
                <td colSpan={3} className="not-shown">No individual charges are printed.</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>Total charges {mark("total_charges")}</td>
              <td className="num">{show(l1.total_charges, amount)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section>
        <SectionTitle icon="shield" eyebrow="Taxes" title="Government taxes and duties" marker={mark("taxes")} />
        <table className="table">
          <thead>
            <tr>
              <th>Item as printed</th>
              <th>Type</th>
              <th className="num">PKR</th>
            </tr>
          </thead>
          <tbody>
            {bill.taxes.map((t, i) => (
              <tr key={i}>
                <td>{t.label}</td>
                <td>{TAX_LABELS[t.type] ?? t.type}</td>
                <td className="num">{amount(t.amount)}</td>
              </tr>
            ))}
            {bill.taxes.length === 0 && (
              <tr>
                <td colSpan={3} className="not-shown">
                  {l1.total_taxes != null ? "Only a combined tax amount is printed." : "No taxes are printed."}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>Total taxes {mark("total_taxes")}</td>
              <td className="num">{show(l1.total_taxes, amount)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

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

      {history.length > 0 && (
        <section>
          <SectionTitle icon="growth" eyebrow="History" title="Your past months" />
          <table className="table history">
            <thead>
              <tr>
                <th>Month</th>
                <th className="num">Units</th>
                <th className="bar-col" aria-hidden />
                <th className="num">Billed</th>
                <th className="num">Paid</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.month} className={h.month === l1.bill_month ? "current" : undefined}>
                  <td>{shortMonth(h.month!)}</td>
                  <td className="num">{show(h.units, units)}</td>
                  <td className="bar-col" aria-hidden>
                    <span className="bar" style={{ width: `${Math.max(0, ((h.units ?? 0) / maxUnits) * 100)}%` }} />
                  </td>
                  <td className="num">{show(h.billed_amount, amount)}</td>
                  <td className="num">{show(h.payment, amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="caption">Amounts in PKR, as printed. “Not shown” means the value isn&apos;t printed or couldn&apos;t be read reliably.</p>
        </section>
      )}
    </div>
  );
}
