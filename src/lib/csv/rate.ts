/**
 * BANGUAT rate for a CSV row. The cache only. No 7.7 and no project locked rate.
 * A date with no published rate uses the nearest previous cached rate.
 */

import type { PrismaClient } from "@prisma/client";

export interface CachedRate {
  rate: string;
  rateDate: string;
  stale: boolean;
}

export async function cachedBanguatRate(
  prisma: PrismaClient,
  isoDate: string,
): Promise<CachedRate | null> {
  const requested = new Date(`${isoDate}T00:00:00.000Z`);
  const exact = await prisma.exchangeRate.findFirst({
    where: { date: requested, deletedAt: null, source: "BANGUAT" },
    select: { date: true, rateGtqPerUsd: true },
  });
  if (exact != null) {
    return { rate: exact.rateGtqPerUsd.toString(), rateDate: isoDate, stale: false };
  }
  const previous = await prisma.exchangeRate.findFirst({
    where: { date: { lt: requested }, deletedAt: null, source: "BANGUAT" },
    orderBy: { date: "desc" },
    select: { date: true, rateGtqPerUsd: true },
  });
  if (previous == null) return null;
  return {
    rate: previous.rateGtqPerUsd.toString(),
    rateDate: previous.date.toISOString().slice(0, 10),
    stale: true,
  };
}
