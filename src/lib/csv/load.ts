/**
 * CSV load onto one project.
 *
 * Egresos, preventas, accionistas, and banco use `ref` as the idempotency key.
 * A later file updates that ref and leaves refs that are absent.
 * Unidades use the inventory ID, with the five locked corrections applied on load.
 */

import { createHash } from "node:crypto";

import type { PartnerContributionKind, Prisma, PrismaClient } from "@prisma/client";

import type { ActiveProject } from "@/lib/project/active";

import { cachedBanguatRate } from "./rate";
import { cell, parseAmount, parseCsv, parseIsoDate, roundMoney } from "./parse";
import { storeInventoryRow } from "./units";

export type CsvKind = "egresos" | "unidades" | "preventas" | "accionistas" | "banco";

export interface CsvRejection {
  line: number;
  ref: string;
  message: string;
}

export interface CsvLoadResult {
  created: number;
  updated: number;
  rejected: CsvRejection[];
}

export async function loadCsv(
  prisma: PrismaClient,
  project: ActiveProject,
  userId: string,
  kind: CsvKind,
  text: string,
): Promise<CsvLoadResult> {
  const table = parseCsv(text);
  const result: CsvLoadResult = { created: 0, updated: 0, rejected: [] };
  if (table.rows.length === 0) return result;

  if (kind === "unidades") {
    await loadUnits(prisma, project, table.rows, result);
    return result;
  }
  if (kind === "egresos") {
    await loadEgresos(prisma, project, userId, table.rows, result);
    return result;
  }
  if (kind === "preventas") {
    await loadPreventas(prisma, project, userId, table.rows, result);
    return result;
  }
  if (kind === "accionistas") {
    await loadAccionistas(prisma, project, table.rows, result);
    return result;
  }
  await loadBanco(prisma, project, userId, text, table.rows, result);
  return result;
}

type Row = { line: number; cells: Record<string, string> };

async function loadUnits(
  prisma: PrismaClient,
  project: ActiveProject,
  rows: Row[],
  result: CsvLoadResult,
): Promise<void> {
  const towers = await prisma.tower.findMany({
    where: { projectId: project.id, deletedAt: null },
    select: { id: true, name: true },
  });
  const towerByName = new Map(towers.map((tower) => [tower.name, tower.id]));
  const requiresTower = towers.length > 0;

  for (const row of rows) {
    const stored = storeInventoryRow({
      id: cell(row.cells, "id"),
      torre: cell(row.cells, "torre"),
      nivel: cell(row.cells, "nivel"),
      numero: cell(row.cells, "numero"),
      tipo: cell(row.cells, "tipo"),
      metros: cell(row.cells, "mts2", "mts²"),
      parqueo: cell(row.cells, "parqueo"),
      nivelParqueo: cell(row.cells, "nivel parqueo"),
      habitaciones: cell(row.cells, "habitaciones"),
    });
    if ("error" in stored) {
      result.rejected.push({ line: row.line, ref: cell(row.cells, "id"), message: stored.error });
      continue;
    }
    const towerId = towerByName.get(stored.torre) ?? null;
    if (requiresTower && towerId == null) {
      result.rejected.push({
        line: row.line,
        ref: stored.name,
        message: "Torre desconocida",
      });
      continue;
    }
    const data = {
      towerId,
      nivel: stored.nivel,
      numero: stored.numero,
      type: stored.tipo,
      areaM2: stored.areaM2,
      parqueo: stored.parqueo,
      nivelParqueo: stored.nivelParqueo,
      habitaciones: stored.habitaciones,
      sourceId: stored.sourceId,
      sourceNumero: stored.sourceNumero,
      sourceNivel: stored.sourceNivel,
      engancheRate: null,
    };
    const existing = await prisma.rvUnit.findFirst({
      where: { projectId: project.id, name: stored.name, deletedAt: null },
      select: { id: true },
    });
    if (existing != null) {
      await prisma.rvUnit.update({ where: { id: existing.id }, data });
      result.updated++;
    } else {
      await prisma.rvUnit.create({
        data: { ...data, projectId: project.id, name: stored.name },
      });
      result.created++;
    }
  }
}

async function loadEgresos(
  prisma: PrismaClient,
  project: ActiveProject,
  userId: string,
  rows: Row[],
  result: CsvLoadResult,
): Promise<void> {
  for (const row of rows) {
    const ref = cell(row.cells, "ref");
    const fecha = parseIsoDate(cell(row.cells, "fecha"));
    const monto = parseAmount(cell(row.cells, "monto"));
    const descripcion = cell(row.cells, "descripcion");
    const categoria = cell(row.cells, "categoria");
    const proveedor = cell(row.cells, "proveedor");
    if (ref.length === 0 || fecha == null || monto == null || descripcion.length === 0) {
      result.rejected.push({ line: row.line, ref, message: "Fila incompleta" });
      continue;
    }
    const category = await findCategory(prisma, project.id, categoria);
    if (category == null) {
      result.rejected.push({ line: row.line, ref, message: "Categoría desconocida" });
      continue;
    }
    const money = await moneyForEgreso(prisma, project, fecha, monto);
    if (money == null) {
      result.rejected.push({ line: row.line, ref, message: "Sin tasa BANGUAT" });
      continue;
    }
    const data = {
      date: new Date(`${fecha}T00:00:00.000Z`),
      vendorRaw: proveedor,
      amountConIva: money.con,
      amountSinIva: money.sin,
      ivaAmount: money.iva,
      amountUsd: money.usd,
      exchangeRate: money.rate,
      currency: project.currencyPrimary,
      description: descripcion,
      descriptionNormalized: descripcion.replace(/\s+/g, " ").trim(),
      partitionId: category.partitionId,
      categoryId: category.id,
      source: "MANUAL" as const,
      createdByUserId: userId,
    };
    const existing = await prisma.expenditure.findFirst({
      where: { projectId: project.id, sourceWorkbookRef: ref, deletedAt: null },
      select: { id: true },
    });
    if (existing != null) {
      await prisma.expenditure.update({ where: { id: existing.id }, data });
      result.updated++;
    } else {
      await prisma.expenditure.create({
        data: { ...data, projectId: project.id, sourceWorkbookRef: ref },
      });
      result.created++;
    }
  }
}

async function loadPreventas(
  prisma: PrismaClient,
  project: ActiveProject,
  userId: string,
  rows: Row[],
  result: CsvLoadResult,
): Promise<void> {
  for (const row of rows) {
    const ref = cell(row.cells, "ref");
    const fecha = parseIsoDate(cell(row.cells, "fecha"));
    const monto = parseAmount(cell(row.cells, "monto"));
    const unidad = cell(row.cells, "unidad");
    if (ref.length === 0 || fecha == null || monto == null || unidad.length === 0) {
      result.rejected.push({ line: row.line, ref, message: "Fila incompleta" });
      continue;
    }
    const unit = await prisma.rvUnit.findFirst({
      where: { projectId: project.id, name: unidad, deletedAt: null },
      select: { id: true },
    });
    if (unit == null) {
      result.rejected.push({ line: row.line, ref, message: "Unidad desconocida" });
      continue;
    }
    const money = await moneyPlain(prisma, project, fecha, monto);
    if (money == null) {
      result.rejected.push({ line: row.line, ref, message: "Sin tasa BANGUAT" });
      continue;
    }
    const data = {
      rvUnitId: unit.id,
      paymentDate: new Date(`${fecha}T00:00:00.000Z`),
      amountUsd: money.usd,
      amountGtq: money.gtq,
      exchangeRateUsed: money.rate,
      createdByUserId: userId,
    };
    const existing = await prisma.rvPayment.findFirst({
      where: { projectId: project.id, sourceRef: ref, deletedAt: null },
      select: { id: true },
    });
    if (existing != null) {
      await prisma.rvPayment.update({ where: { id: existing.id }, data });
      result.updated++;
    } else {
      await prisma.rvPayment.create({
        data: { ...data, projectId: project.id, sourceRef: ref },
      });
      result.created++;
    }
  }
}

async function loadAccionistas(
  prisma: PrismaClient,
  project: ActiveProject,
  rows: Row[],
  result: CsvLoadResult,
): Promise<void> {
  for (const row of rows) {
    const ref = cell(row.cells, "ref");
    const fecha = parseIsoDate(cell(row.cells, "fecha"));
    const monto = parseAmount(cell(row.cells, "monto"));
    const socio = cell(row.cells, "socio");
    if (ref.length === 0 || fecha == null || monto == null || socio.length === 0) {
      result.rejected.push({ line: row.line, ref, message: "Fila incompleta" });
      continue;
    }
    const partners = await prisma.partner.findMany({
      where: { deletedAt: null, name: { equals: socio, mode: "insensitive" } },
      select: { id: true },
    });
    if (partners.length !== 1) {
      result.rejected.push({ line: row.line, ref, message: "Socio desconocido" });
      continue;
    }
    const kind = contributionKind(cell(row.cells, "tipo"), Number(monto));
    if (kind == null) {
      result.rejected.push({ line: row.line, ref, message: "Tipo desconocido" });
      continue;
    }
    const money = await moneyPlain(prisma, project, fecha, monto);
    if (money == null) {
      result.rejected.push({ line: row.line, ref, message: "Sin tasa BANGUAT" });
      continue;
    }
    const data = {
      partnerId: partners[0]!.id,
      date: new Date(`${fecha}T00:00:00.000Z`),
      amountGtq: money.gtq,
      amountUsd: money.usd,
      kind,
    };
    const existing = await prisma.partnerContribution.findFirst({
      where: { projectId: project.id, sourceWorkbookRef: ref, deletedAt: null },
      select: { id: true },
    });
    if (existing != null) {
      await prisma.partnerContribution.update({ where: { id: existing.id }, data });
      result.updated++;
    } else {
      await prisma.partnerContribution.create({
        data: { ...data, projectId: project.id, sourceWorkbookRef: ref },
      });
      result.created++;
    }
  }
}

async function loadBanco(
  prisma: PrismaClient,
  project: ActiveProject,
  userId: string,
  text: string,
  rows: Row[],
  result: CsvLoadResult,
): Promise<void> {
  const sha = createHash("sha256")
    .update(`${project.id}\n${Date.now()}\n${text}`)
    .digest("hex");
  const importRow = await prisma.bankStatementImport.create({
    data: {
      projectId: project.id,
      fileName: "banco.csv",
      fileSha256: sha,
      fileSizeBytes: Buffer.byteLength(text),
      uploadedByUserId: userId,
      detectedBank: "UNKNOWN",
    },
    select: { id: true },
  });
  const sheet = await prisma.bankStatementSheet.create({
    data: {
      importId: importRow.id,
      sheetName: "banco",
      sheetIndex: 0,
      rowCount: rows.length,
      statementType: "UNKNOWN",
      parseStatus: "PARSED",
    },
    select: { id: true },
  });

  for (const row of rows) {
    const ref = cell(row.cells, "ref");
    const fecha = parseIsoDate(cell(row.cells, "fecha"));
    const monto = parseAmount(cell(row.cells, "monto"));
    const cuenta = cell(row.cells, "cuenta");
    const banco = cell(row.cells, "banco");
    const descripcion = cell(row.cells, "descripcion");
    const referencia = cell(row.cells, "referencia");
    if (
      ref.length === 0 ||
      fecha == null ||
      monto == null ||
      cuenta.length === 0 ||
      banco.length === 0 ||
      descripcion.length === 0
    ) {
      result.rejected.push({ line: row.line, ref, message: "Fila incompleta" });
      continue;
    }
    const signed = Number(monto);
    const account = await ensureAccount(prisma, project, banco, cuenta);
    const naturalKey = `csv|${project.id}|${ref}`;
    const bronze = await prisma.bankStatementRawRow.create({
      data: {
        sheetId: sheet.id,
        sourceRowNumber: row.line,
        rawCells: row.cells as Prisma.InputJsonValue,
        parseStatus: "OK",
      },
      select: { id: true },
    });
    const data = {
      bankAccountId: account.id,
      transactionDate: new Date(`${fecha}T00:00:00.000Z`),
      amountSigned: roundMoney(signed),
      currency: project.currencyPrimary,
      reference: referencia.length > 0 ? referencia : ref,
      description: descripcion,
      direction: signed < 0 ? ("DEBIT" as const) : ("CREDIT" as const),
      bronzeRowId: bronze.id,
    };
    const existing = await prisma.bankTransaction.findFirst({
      where: { projectId: project.id, naturalKey, deletedAt: null },
      select: { id: true },
    });
    if (existing != null) {
      await prisma.bankTransaction.update({ where: { id: existing.id }, data });
      result.updated++;
    } else {
      await prisma.bankTransaction.create({
        data: { ...data, projectId: project.id, naturalKey },
      });
      result.created++;
    }
  }
}

async function ensureAccount(
  prisma: PrismaClient,
  project: ActiveProject,
  bankName: string,
  accountNumber: string,
): Promise<{ id: string }> {
  const existing = await prisma.bankAccount.findFirst({
    where: { projectId: project.id, accountNumber, deletedAt: null },
    select: { id: true },
  });
  if (existing != null) return existing;
  return prisma.bankAccount.create({
    data: {
      projectId: project.id,
      bankName,
      accountNumber,
      currency: project.currencyPrimary,
      displayName: `${bankName} (${project.currencyPrimary})`,
    },
    select: { id: true },
  });
}

async function findCategory(prisma: PrismaClient, projectId: string, name: string) {
  const categories = await prisma.budgetCategory.findMany({
    where: { projectId, deletedAt: null },
    select: { id: true, code: true, name: true, partitionId: true },
  });
  const needle = name.trim().toLowerCase();
  return (
    categories.find((category) => category.code.toLowerCase() === needle) ??
    categories.find((category) => category.name.toLowerCase() === needle) ??
    null
  );
}

function contributionKind(tipo: string, amount: number): PartnerContributionKind | null {
  const normalized = tipo.trim().toUpperCase();
  if (normalized === "CASH_CALL" || normalized === "CASH_PURCHASE" || normalized === "DISTRIBUTION") {
    return normalized;
  }
  if (normalized.length > 0) return null;
  return amount < 0 ? "DISTRIBUTION" : "CASH_CALL";
}

async function moneyForEgreso(
  prisma: PrismaClient,
  project: ActiveProject,
  fecha: string,
  monto: string,
): Promise<{ con: string; sin: string; iva: string; usd: string; rate: string } | null> {
  const amount = Number(monto);
  if (project.currencyPrimary === "USD") {
    const usd = roundMoney(amount);
    return { con: usd, sin: usd, iva: "0.00", usd, rate: "1" };
  }
  const rate = await cachedBanguatRate(prisma, fecha);
  if (rate == null || Number(rate.rate) === 0) return null;
  const con = roundMoney(amount);
  const sin = roundMoney(amount / 1.12);
  const iva = roundMoney(Number(con) - Number(sin));
  const usd = roundMoney(Number(sin) / Number(rate.rate));
  return { con, sin, iva, usd, rate: rate.rate };
}

async function moneyPlain(
  prisma: PrismaClient,
  project: ActiveProject,
  fecha: string,
  monto: string,
): Promise<{ gtq: string; usd: string; rate: string } | null> {
  const amount = Number(monto);
  if (project.currencyPrimary === "USD") {
    const usd = roundMoney(amount);
    return { gtq: usd, usd, rate: "1" };
  }
  const rate = await cachedBanguatRate(prisma, fecha);
  if (rate == null || Number(rate.rate) === 0) return null;
  const gtq = roundMoney(amount);
  const usd = roundMoney(amount / Number(rate.rate));
  return { gtq, usd, rate: rate.rate };
}
