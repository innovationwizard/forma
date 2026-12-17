/**
 * The active project is the `proyecto` query value. A missing or unknown
 * value falls back to the oldest project, which is Santa Elena.
 */

import type { Currency } from "@prisma/client";

import { prisma } from "@/lib/db";
import { decimalString } from "@/lib/calc/currency";

export interface ProjectChoice {
  id: string;
  name: string;
  code: string | null;
  key: string;
}

export interface ActiveProject extends ProjectChoice {
  currencyPrimary: Currency;
  ivaRate: string;
  lockedExchangeRate: string | null;
  startDate: Date | null;
  projectedEndDate: Date | null;
}

export function projectKey(project: { id: string; code: string | null }): string {
  return project.code ?? project.id;
}

export function firstQueryValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed == null || trimmed.length === 0 ? undefined : trimmed;
}

export async function listProjects(): Promise<ProjectChoice[]> {
  const rows = await prisma.project.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, code: true },
  });
  return rows.map((row) => ({ ...row, key: projectKey(row) }));
}

export async function resolveActiveProject(
  raw: string | string[] | undefined,
): Promise<ActiveProject> {
  const wanted = firstQueryValue(raw)?.toLowerCase();
  const rows = await prisma.project.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      code: true,
      currencyPrimary: true,
      ivaRate: true,
      lockedExchangeRate: true,
      startDate: true,
      projectedEndDate: true,
    },
  });
  if (rows.length === 0) {
    throw new Error("No project row.");
  }
  const match =
    wanted == null
      ? undefined
      : rows.find((row) => row.id === wanted || row.code?.toLowerCase() === wanted);
  const row = match ?? rows[0]!;
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    key: projectKey(row),
    currencyPrimary: row.currencyPrimary,
    ivaRate: decimalString(row.ivaRate),
    lockedExchangeRate:
      row.lockedExchangeRate == null ? null : decimalString(row.lockedExchangeRate),
    startDate: row.startDate,
    projectedEndDate: row.projectedEndDate,
  };
}
