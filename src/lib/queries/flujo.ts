/**
 * Flujo de caja (WS-4). One row per calendar month.
 *
 * Accionistas are cash partner contributions only (`CASH_CALL`,
 * `CASH_PURCHASE`, `DISTRIBUTION`). In-kind rows are excluded.
 * Banco is a recorded disbursement. Interest uses the active facility rate
 * on the drawn balance and is not taken from the forecast.
 */

import type { PrismaClient } from "@prisma/client";

import { cashFlow, type CashFlow } from "../calc/cash-flow";
import { decimalString } from "../calc/currency";
import { isoDate } from "../execution/month";

const CASH_CONTRIBUTION_KINDS = ["CASH_CALL", "CASH_PURCHASE", "DISTRIBUTION"] as const;

export async function loadCashFlow(prisma: PrismaClient, projectId: string): Promise<CashFlow> {
  const [expenditures, payments, contributions, disbursements, facility] = await Promise.all([
    prisma.expenditure.findMany({
      where: { projectId, deletedAt: null },
      select: { date: true, amountUsd: true },
    }),
    prisma.rvPayment.findMany({
      where: { projectId, deletedAt: null },
      select: { paymentDate: true, amountUsd: true },
    }),
    prisma.partnerContribution.findMany({
      where: { projectId, deletedAt: null, kind: { in: [...CASH_CONTRIBUTION_KINDS] } },
      select: { date: true, amountUsd: true },
    }),
    prisma.disbursement.findMany({
      where: { projectId, deletedAt: null },
      select: { date: true, amountUsd: true },
    }),
    prisma.creditFacility.findFirst({
      where: { projectId, deletedAt: null, isActive: true },
      select: { annualRate: true },
    }),
  ]);

  return cashFlow({
    expenses: expenditures.map((row) => ({
      isoDate: isoDate(row.date),
      amountUsd: row.amountUsd,
    })),
    preventas: payments.map((row) => ({
      isoDate: isoDate(row.paymentDate),
      amountUsd: row.amountUsd,
    })),
    accionistas: contributions.map((row) => ({
      isoDate: isoDate(row.date),
      amountUsd: row.amountUsd,
    })),
    banco: disbursements.map((row) => ({
      isoDate: isoDate(row.date),
      amountUsd: row.amountUsd,
    })),
    annualRate: facility == null ? "0" : decimalString(facility.annualRate),
  });
}
