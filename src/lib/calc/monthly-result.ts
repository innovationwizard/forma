/**
 * WS-2 — monthly ingresos vs egresos.
 *
 * Each row is one calendar month, not a cumulative total.
 *   ingresos  = house payments (RvPayment.amountUsd) dated in that month
 *   egresos   = expenditures (Expenditure.amountUsd) dated in that month
 *   resultado = ingresos − egresos
 *
 * Partner contributions and the forecast are not inputs. Decimal (or a
 * decimal string) in, decimal strings out.
 */

import type { Prisma } from "@prisma/client";

import { decimalAdd, decimalString, decimalSub } from "./currency";
import { monthsFromIsoDates, parseMes } from "../execution/month";

export interface DatedUsd {
  /// `YYYY-MM-DD`. The calendar day of the payment or the expenditure.
  isoDate: string;
  amountUsd: Prisma.Decimal | string | number | null;
}

export interface MonthlyResultRow {
  /// `YYYY-MM`.
  mes: string;
  incomeUsd: string;
  expenseUsd: string;
  resultUsd: string;
}

export interface MonthlyResult {
  /// Oldest month first, including months in the span with no rows.
  rows: MonthlyResultRow[];
  incomeUsd: string;
  expenseUsd: string;
  resultUsd: string;
}

export function monthlyResult(
  income: readonly DatedUsd[],
  expenses: readonly DatedUsd[],
): MonthlyResult {
  const incomeByMonth = new Map<string, string>();
  const expenseByMonth = new Map<string, string>();
  const dates: string[] = [];

  addAmounts(income, incomeByMonth, dates);
  addAmounts(expenses, expenseByMonth, dates);

  const rows: MonthlyResultRow[] = monthsFromIsoDates(dates).map((mes) => {
    const incomeUsd = incomeByMonth.get(mes) ?? "0";
    const expenseUsd = expenseByMonth.get(mes) ?? "0";
    return {
      mes,
      incomeUsd,
      expenseUsd,
      resultUsd: decimalSub(incomeUsd, expenseUsd),
    };
  });

  let incomeUsd = "0";
  let expenseUsd = "0";
  for (const row of rows) {
    incomeUsd = decimalAdd(incomeUsd, row.incomeUsd);
    expenseUsd = decimalAdd(expenseUsd, row.expenseUsd);
  }

  return {
    rows,
    incomeUsd,
    expenseUsd,
    resultUsd: decimalSub(incomeUsd, expenseUsd),
  };
}

function addAmounts(
  rows: readonly DatedUsd[],
  byMonth: Map<string, string>,
  dates: string[],
): void {
  for (const row of rows) {
    const mes = parseMes(row.isoDate.slice(0, 7));
    if (mes == null) continue;
    dates.push(row.isoDate);
    byMonth.set(mes, decimalAdd(byMonth.get(mes) ?? "0", decimalString(row.amountUsd)));
  }
}
