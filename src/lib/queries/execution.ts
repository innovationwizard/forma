/**
 * Ejecución (WS-1) — per-category budget health as of a calendar month.
 *
 * Ejecutado is every non-deleted Expenditure and PartnerContribution dated
 * on or before the last day of the selected month. Restante and the status
 * badge come from `budgetHealthAll`, the same function the dashboard uses,
 * with `projectMonth` set to the project month of that cutoff (not "today").
 *
 * The month list runs from the earliest spend through the latest, including
 * months with no new rows, so a quiet month still shows the cumulative.
 */

import type { PrismaClient } from "@prisma/client";

import { budgetHealthAll } from "../calc/budget-health";
import type { CategoryHealth } from "../calc/types";
import {
  enumerateMonths,
  endOfMonthIso,
  isoDate,
  projectMonthIndex,
  resolveExecutionMonth,
} from "../execution/month";

export interface ExecutionSnapshot {
  /// `YYYY-MM`, earliest spend through latest spend.
  months: string[];
  /// Month the numbers are computed through. Always a member of `months`.
  selected: string;
  budgetHealth: CategoryHealth[];
}

export async function loadExecutionSnapshot(
  prisma: PrismaClient,
  projectId: string,
  requestedMes: string | null,
): Promise<ExecutionSnapshot | null> {
  const [project, categories, expenditures, partnerContributions] = await Promise.all([
    prisma.project.findFirstOrThrow({
      where: { id: projectId, deletedAt: null },
      select: { startDate: true },
    }),
    prisma.budgetCategory.findMany({
      where: { projectId, deletedAt: null },
      select: {
        id: true,
        code: true,
        name: true,
        budgetAmountUsd: true,
        dashboardVisible: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.expenditure.findMany({
      where: { projectId, deletedAt: null },
      select: {
        categoryId: true,
        amountUsd: true,
        amountSinIva: true,
        ivaAmount: true,
        exchangeRate: true,
        exchangeRateAtTransaction: true,
        date: true,
      },
    }),
    prisma.partnerContribution.findMany({
      where: { projectId, deletedAt: null },
      select: { categoryId: true, amountUsd: true, date: true },
    }),
  ]);

  const dates: string[] = [
    ...expenditures.map((row) => isoDate(row.date)),
    ...partnerContributions.map((row) => isoDate(row.date)),
  ];
  if (dates.length === 0) return null;

  let minIso = dates[0]!;
  let maxIso = dates[0]!;
  for (const iso of dates) {
    if (iso < minIso) minIso = iso;
    if (iso > maxIso) maxIso = iso;
  }
  const months = enumerateMonths(minIso, maxIso);
  const selected = resolveExecutionMonth(months, requestedMes);
  if (selected == null) return null;

  const through = endOfMonthIso(selected);
  const windowedExpenditures = expenditures.filter((row) => isoDate(row.date) <= through);
  const windowedContributions = partnerContributions.filter((row) => isoDate(row.date) <= through);
  const projectMonth = projectMonthIndex(
    project.startDate ?? new Date(`${through}T00:00:00.000Z`),
    new Date(`${through}T00:00:00.000Z`),
  );

  const budgetHealth = budgetHealthAll(
    categories,
    windowedExpenditures,
    { projectMonth },
    windowedContributions,
  );

  return {
    months,
    selected,
    budgetHealth,
  };
}

/// Project-wide month list for the category-page selector. Cheap aggregate;
/// does not load the rows the health calc needs.
export async function listExecutionMonths(
  prisma: PrismaClient,
  projectId: string,
): Promise<string[]> {
  const [expenditures, contributions] = await Promise.all([
    prisma.expenditure.aggregate({
      where: { projectId, deletedAt: null },
      _min: { date: true },
      _max: { date: true },
    }),
    prisma.partnerContribution.aggregate({
      where: { projectId, deletedAt: null },
      _min: { date: true },
      _max: { date: true },
    }),
  ]);

  const isos = [
    expenditures._min.date,
    expenditures._max.date,
    contributions._min.date,
    contributions._max.date,
  ]
    .filter((date): date is Date => date != null)
    .map((date) => isoDate(date));

  if (isos.length === 0) return [];
  let minIso = isos[0]!;
  let maxIso = isos[0]!;
  for (const iso of isos) {
    if (iso < minIso) minIso = iso;
    if (iso > maxIso) maxIso = iso;
  }
  return enumerateMonths(minIso, maxIso);
}
