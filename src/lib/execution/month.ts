/**
 * Calendar-month helpers for the Ejecución view (WS-1).
 *
 * A month is `YYYY-MM`. The cutoff is the last calendar day of that month,
 * inclusive. Spend dated on or before that day counts; later spend does not.
 * Comparison is on `YYYY-MM-DD` strings so it does not depend on the host
 * timezone. `@db.Date` values are read as UTC calendar days (same as the
 * existing category-detail query).
 */

const MES_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseMes(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return MES_RE.test(trimmed) ? trimmed : null;
}

export function isIsoDate(value: string | null | undefined): value is string {
  return value != null && ISO_DATE_RE.test(value);
}

/// Last calendar day of `YYYY-MM`, as `YYYY-MM-DD` (UTC).
export function endOfMonthIso(mes: string): string {
  const parsed = parseMes(mes);
  if (parsed == null) {
    throw new Error(`endOfMonthIso: invalid mes ${mes}`);
  }
  const year = Number(parsed.slice(0, 4));
  const month = Number(parsed.slice(5, 7));
  // Day 0 of the next month is the last day of this month.
  const last = new Date(Date.UTC(year, month, 0));
  return last.toISOString().slice(0, 10);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/// 1-based project month of `end` relative to `start`. `0` when `end` is
/// before `start`. Same formula as the dashboard and the category query.
export function projectMonthIndex(start: Date, end: Date): number {
  if (end < start) return 0;
  return (
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth()) +
    1
  );
}

/// Every `YYYY-MM` from `minIso` through `maxIso`, inclusive. Gaps included.
export function enumerateMonths(minIso: string, maxIso: string): string[] {
  const start = minIso.slice(0, 7);
  const end = maxIso.slice(0, 7);
  if (parseMes(start) == null || parseMes(end) == null || start > end) return [];

  const out: string[] = [];
  let year = Number(start.slice(0, 4));
  let month = Number(start.slice(5, 7));
  const endYear = Number(end.slice(0, 4));
  const endMonth = Number(end.slice(5, 7));

  while (year < endYear || (year === endYear && month <= endMonth)) {
    out.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return out;
}

export function monthsFromIsoDates(isoDates: readonly string[]): string[] {
  if (isoDates.length === 0) return [];
  let min = isoDates[0]!;
  let max = isoDates[0]!;
  for (const iso of isoDates) {
    if (iso < min) min = iso;
    if (iso > max) max = iso;
  }
  return enumerateMonths(min, max);
}

/// Requested month when it is in `months`; otherwise the latest month.
/// `null` when there is no spend to anchor a month.
export function resolveExecutionMonth(
  months: readonly string[],
  requested: string | null,
): string | null {
  if (months.length === 0) return null;
  if (requested != null && months.includes(requested)) return requested;
  return months[months.length - 1] ?? null;
}

export function formatMonthLabel(mes: string): string {
  const parsed = parseMes(mes);
  if (parsed == null) return mes;
  const year = Number(parsed.slice(0, 4));
  const month = Number(parsed.slice(5, 7));
  const date = new Date(Date.UTC(year, month - 1, 1));
  return date.toLocaleDateString("es-GT", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/// `path?mes=YYYY-MM` plus any extra query pairs that have a value.
export function hrefWithMes(
  path: string,
  mes: string,
  extra?: Record<string, string | null | undefined>,
): string {
  const params = new URLSearchParams();
  if (extra != null) {
    for (const [key, value] of Object.entries(extra)) {
      if (value != null && value.length > 0) params.set(key, value);
    }
  }
  params.set("mes", mes);
  return `${path}?${params.toString()}`;
}
