/**
 * WS-4 — monthly net cash flow and the source that covers a deficit.
 *
 * Each row is one calendar month:
 *   preventas          = house payments that month
 *   accionistas        = cash partner contributions that month (distributions negative)
 *   banco              = loan disbursements that month
 *   egresos            = expenditures that month
 *   costo financiero   = drawn balance at month-end × annual rate / 12
 *   neto               = preventas + accionistas + banco − egresos
 *
 * Costo financiero is reported beside the net and is not subtracted again.
 * In-kind contributions are not an input. Decimal strings in, decimal strings out.
 */

import type { Prisma } from "@prisma/client";

import { decimalAdd, decimalDiv, decimalMul, decimalString, decimalSub } from "./currency";
import { monthsFromIsoDates, parseMes } from "../execution/month";

export interface DatedUsd {
  /// `YYYY-MM-DD`.
  isoDate: string;
  amountUsd: Prisma.Decimal | string | number | null;
}

export interface CashFlowInput {
  expenses: readonly DatedUsd[];
  preventas: readonly DatedUsd[];
  /// Cash contributions only. Caller excludes in-kind rows.
  accionistas: readonly DatedUsd[];
  banco: readonly DatedUsd[];
  /// Facility annual rate, e.g. "0.0725". "0" when there is no active facility.
  annualRate: string;
}

export interface CashFlowRow {
  mes: string;
  expensesUsd: string;
  preventasUsd: string;
  accionistasUsd: string;
  bancoUsd: string;
  interestUsd: string;
  netUsd: string;
  /// "Autofinanciado", the source names that brought cash, or "" when none did.
  fuente: string;
}

export interface CashFlow {
  rows: CashFlowRow[];
  expensesUsd: string;
  preventasUsd: string;
  accionistasUsd: string;
  bancoUsd: string;
  interestUsd: string;
  netUsd: string;
}

const SOURCE_ORDER = ["Accionistas", "Banco", "Preventas"] as const;

export function cashFlow(input: CashFlowInput): CashFlow {
  const expensesByMonth = new Map<string, string>();
  const preventasByMonth = new Map<string, string>();
  const accionistasByMonth = new Map<string, string>();
  const bancoByMonth = new Map<string, string>();
  const dates: string[] = [];

  addAmounts(input.expenses, expensesByMonth, dates);
  addAmounts(input.preventas, preventasByMonth, dates);
  addAmounts(input.accionistas, accionistasByMonth, dates);
  addAmounts(input.banco, bancoByMonth, dates);

  const monthlyRate = decimalDiv(input.annualRate || "0", "12");
  const months = monthsFromIsoDates(dates);
  let drawnUsd = "0";

  const rows: CashFlowRow[] = months.map((mes) => {
    const expensesUsd = expensesByMonth.get(mes) ?? "0";
    const preventasUsd = preventasByMonth.get(mes) ?? "0";
    const accionistasUsd = accionistasByMonth.get(mes) ?? "0";
    const bancoUsd = bancoByMonth.get(mes) ?? "0";
    drawnUsd = decimalAdd(drawnUsd, bancoUsd);
    const interestUsd = decimalMul(drawnUsd, monthlyRate);
    const netUsd = decimalSub(
      decimalAdd(decimalAdd(preventasUsd, accionistasUsd), bancoUsd),
      expensesUsd,
    );
    return {
      mes,
      expensesUsd,
      preventasUsd,
      accionistasUsd,
      bancoUsd,
      interestUsd,
      netUsd,
      fuente: fuenteFor(netUsd, accionistasUsd, bancoUsd, preventasUsd),
    };
  });

  return {
    rows,
    expensesUsd: sumField(rows, "expensesUsd"),
    preventasUsd: sumField(rows, "preventasUsd"),
    accionistasUsd: sumField(rows, "accionistasUsd"),
    bancoUsd: sumField(rows, "bancoUsd"),
    interestUsd: sumField(rows, "interestUsd"),
    netUsd: sumField(rows, "netUsd"),
  };
}

function fuenteFor(
  netUsd: string,
  accionistasUsd: string,
  bancoUsd: string,
  preventasUsd: string,
): string {
  if (Number(netUsd) >= 0) return "Autofinanciado";
  const amounts: Record<(typeof SOURCE_ORDER)[number], string> = {
    Accionistas: accionistasUsd,
    Banco: bancoUsd,
    Preventas: preventasUsd,
  };
  return SOURCE_ORDER.filter((source) => Number(amounts[source]) > 0).join(", ");
}

function sumField(
  rows: readonly CashFlowRow[],
  field: "expensesUsd" | "preventasUsd" | "accionistasUsd" | "bancoUsd" | "interestUsd" | "netUsd",
): string {
  let total = "0";
  for (const row of rows) {
    total = decimalAdd(total, row[field]);
  }
  return total;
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
