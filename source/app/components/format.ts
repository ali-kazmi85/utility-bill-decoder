/** Display formatting for the details view. Values are shown as extracted; nothing is recalculated. */
import { dateName, monthName } from "@/lib/level2/format";

const grouped = (n: number) =>
  Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

/** Amount in a PKR column: 3430.24 → "3,430.24"; credits → "−274.99". */
export const amount = (n: number) => `${n < 0 ? "−" : ""}${grouped(n)}`;
/** "PKR 3,430"; credits read as "PKR 0.53 credit". */
export const pkr = (n: number) => `PKR ${grouped(n)}${n < 0 ? " credit" : ""}`;
export const units = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
export const month = (iso: string) => monthName(iso);
export const date = (iso: string) => dateName(iso);
/** "2026-09-09" → "9 Sep 2026" (stat row). */
export const shortDate = (iso: string) => {
  const [, , d] = iso.split("-");
  return `${Number(d)} ${shortMonth(iso.slice(0, 7))}`;
};
export const shortMonth = (iso: string) => {
  const [y, m] = iso.split("-");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}`;
};

export const CHARGE_LABELS: Record<string, string> = {
  energy: "Energy",
  fixed: "Fixed",
  fpa: "Fuel adjustment",
  quarterly_adjustment: "Quarterly adjustment",
  surcharge: "Surcharge",
  meter_rent: "Meter rent",
  subsidy: "Subsidy",
  other: "Other",
};

export const TAX_LABELS: Record<string, string> = {
  gst: "GST",
  electricity_duty: "Electricity duty",
  income_tax: "Income tax",
  municipal_tax: "Municipal tax",
  other_tax: "Other tax",
};

export const PROVIDER_NAMES: Record<string, string> = { KE: "K-Electric", LESCO: "LESCO", IESCO: "IESCO" };
