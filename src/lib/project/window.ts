/**
 * Inclusive calendar-month count, matching the dashboard's monthsBetween.
 * `monthsRemaining` counts the current month as already elapsed.
 */

export function monthsBetween(start: Date, end: Date): number {
  if (end < start) return 0;
  return (
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth()) +
    1
  );
}

export function monthsRemaining(start: Date, end: Date, now: Date): number {
  const total = monthsBetween(start, end);
  const active = monthsBetween(start, now);
  return Math.max(0, total - active);
}
