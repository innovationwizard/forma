/**
 * WS-3 — cash-management reforecast.
 *
 *   per month = (presupuesto − ejecutado) ÷ meses restantes
 *
 * Presupuesto and ejecutado are the dashboard hero totals. Meses restantes
 * is the burn-rate card's count (current month already elapsed). When that
 * count is 0 there is no monthly figure. This is not the IRR model.
 *
 * Decimal strings in, decimal strings out.
 */

import { decimalDiv, decimalSub } from "./currency";

export interface ReforecastInput {
  totalBudgetUsd: string;
  executedUsd: string;
  monthsRemaining: number;
}

export interface Reforecast {
  budgetUsd: string;
  executedUsd: string;
  remainingUsd: string;
  monthsRemaining: number;
  /// Null when `monthsRemaining` is 0. The card then shows the remainder only.
  perMonthUsd: string | null;
}

export function reforecast(input: ReforecastInput): Reforecast {
  const remainingUsd = decimalSub(input.totalBudgetUsd, input.executedUsd);
  const monthsRemaining = Number.isFinite(input.monthsRemaining)
    ? Math.max(0, Math.trunc(input.monthsRemaining))
    : 0;
  const perMonthUsd =
    monthsRemaining > 0 ? decimalDiv(remainingUsd, String(monthsRemaining)) : null;

  return {
    budgetUsd: input.totalBudgetUsd,
    executedUsd: input.executedUsd,
    remainingUsd,
    monthsRemaining,
    perMonthUsd,
  };
}
