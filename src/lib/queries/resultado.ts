/**
 * Resultado (WS-2) — one row per calendar month.
 *
 * Ingresos are non-deleted house payments. Egresos are non-deleted
 * expenditures, the same `amountUsd` rows the dashboard sums, limited to
 * the calendar month of `Expenditure.date`.
 */

import type { PrismaClient } from "@prisma/client";

import { monthlyResult, type MonthlyResult } from "../calc/monthly-result";
import { isoDate } from "../execution/month";

export async function loadMonthlyResult(
  prisma: PrismaClient,
  projectId: string,
): Promise<MonthlyResult> {
  const [expenditures, payments] = await Promise.all([
    prisma.expenditure.findMany({
      where: { projectId, deletedAt: null },
      select: { date: true, amountUsd: true },
    }),
    prisma.rvPayment.findMany({
      where: { projectId, deletedAt: null },
      select: { paymentDate: true, amountUsd: true },
    }),
  ]);

  return monthlyResult(
    payments.map((payment) => ({
      isoDate: isoDate(payment.paymentDate),
      amountUsd: payment.amountUsd,
    })),
    expenditures.map((expenditure) => ({
      isoDate: isoDate(expenditure.date),
      amountUsd: expenditure.amountUsd,
    })),
  );
}
