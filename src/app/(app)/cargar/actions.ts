"use server";

import { revalidatePath } from "next/cache";

import { loadCsv, type CsvKind, type CsvLoadResult } from "@/lib/csv/load";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/dal";
import { resolveActiveProject } from "@/lib/project/active";
import { can } from "@/lib/rbac/matrix";

const KINDS = new Set<CsvKind>(["egresos", "unidades", "preventas", "accionistas", "banco"]);

export type CargarResult =
  | { ok: true; result: CsvLoadResult }
  | { ok: false; message: string };

export async function cargarCsvAction(formData: FormData): Promise<CargarResult> {
  const { user, role } = await requireRole();
  if (!can(role, "CREATE", "expenditure")) {
    return { ok: false, message: "Tu rol no puede cargar archivos." };
  }
  const kindRaw = String(formData.get("kind") ?? "");
  if (!KINDS.has(kindRaw as CsvKind)) {
    return { ok: false, message: "Tipo de archivo desconocido." };
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Archivo vacío." };
  }
  const project = await resolveActiveProject(String(formData.get("proyecto") ?? ""));
  const text = await file.text();
  const result = await loadCsv(prisma, project, user.id, kindRaw as CsvKind, text);
  revalidatePath("/");
  return { ok: true, result };
}
