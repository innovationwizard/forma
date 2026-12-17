/**
 * Level 1 — Category detail page.
 *
 *   /category/{code}?sort=date_desc&status=VERIFIED&q=Forma
 *
 * Server component. URL search params drive sort/filter/search. `params`
 * and `searchParams` are both async per Next 16 — awaited before use.
 *
 * Composes:
 *   - CategoryHeader  (budget / spent / over-by / status)
 *   - CategoryTimeline (Recharts area+line, client component)
 *   - SubItemsList   (L3 PARTIDA INTERNA rows)
 *   - TransactionsTable (unified Expenditure + PartnerContribution)
 *
 * The transactions table is the L1 acceptance criterion: TERRENOS shows
 * its real events summing to the over-budget figure on L0.
 */

import { notFound } from "next/navigation";

import { CategoryHeader } from "@/components/category/Header";
import { SubItemsList } from "@/components/category/SubItemsList";
import { CategoryTimeline } from "@/components/category/Timeline";
import { TransactionsTable } from "@/components/category/TransactionsTable";
import { MonthSelector } from "@/components/execution/MonthSelector";
import { prisma } from "@/lib/db";
import { endOfMonthIso, parseMes } from "@/lib/execution/month";
import { resolveActiveProject } from "@/lib/project/active";
import { withProyecto } from "@/lib/project/href";
import { loadCategoryDetail, type SortKey } from "@/lib/queries/category-detail";
import { listExecutionMonths } from "@/lib/queries/execution";

import type { ExpenditureStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const VALID_SORTS: ReadonlySet<SortKey> = new Set([
  "date_desc",
  "date_asc",
  "amount_desc",
  "amount_asc",
]);

const VALID_STATUSES: ReadonlySet<ExpenditureStatus> = new Set([
  "PENDING",
  "VERIFIED",
  "FLAGGED",
  "VOIDED",
  "ANULADO",
]);

interface PageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CategoryDetailPage({ params, searchParams }: PageProps) {
  const { code } = await params;
  const rawSearch = await searchParams;

  const sort = parseSort(rawSearch["sort"]);
  const statusFilter = parseStatus(rawSearch["status"]);
  const counterpartySearch = parseSearch(rawSearch["q"]);
  const mes = parseMes(firstString(rawSearch["mes"]));
  const throughIso = mes != null ? endOfMonthIso(mes) : null;
  const project = await resolveActiveProject(rawSearch.proyecto);

  const snapshot = await loadCategoryDetail(
    prisma,
    decodeURIComponent(code),
    {
      sort,
      statusFilter,
      counterpartySearch,
      throughIso,
    },
    { projectId: project.id },
  );
  if (snapshot == null) notFound();

  const monthOptions = mes != null ? await monthOptionsFor(project.id, mes) : [];
  const categoryPath = `/category/${encodeURIComponent(snapshot.category.code)}`;
  const preserved: Record<string, string> = {};
  if (sort !== "date_desc") preserved.sort = sort;
  if (statusFilter != null) preserved.status = statusFilter;
  if (counterpartySearch != null) preserved.q = counterpartySearch;
  preserved.proyecto = project.key;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <CategoryHeader
        category={snapshot.category}
        backHref={
          mes != null
            ? withProyecto(`/ejecucion?mes=${mes}`, project.key)
            : withProyecto("/", project.key)
        }
        backLabel={mes != null ? "← Volver a ejecución" : "← Volver al tablero"}
      />

      {mes != null && monthOptions.length > 0 ? (
        <MonthSelector
          action={categoryPath}
          months={monthOptions}
          selected={mes}
          hidden={preserved}
        />
      ) : null}

      {snapshot.timeline.length > 0 ? (
        <CategoryTimeline
          timeline={snapshot.timeline}
          currentMonth={snapshot.project.currentMonth}
        />
      ) : null}

      <SubItemsList subItems={snapshot.subItems} />

      <TransactionsTable
        categoryCode={snapshot.category.code}
        events={snapshot.events}
        totalEventCount={snapshot.totalEventCount}
        activeSort={sort}
        activeStatus={statusFilter ?? "ALL"}
        activeSearch={counterpartySearch ?? ""}
        mes={mes}
      />
    </main>
  );
}

async function monthOptionsFor(projectId: string, mes: string): Promise<string[]> {
  const months = await listExecutionMonths(prisma, projectId);
  if (months.includes(mes)) return months;
  return [...months, mes].sort();
}

function firstString(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw ?? null;
}

function parseSort(value: string | string[] | undefined): SortKey {
  const v = Array.isArray(value) ? value[0] : value;
  if (v != null && VALID_SORTS.has(v as SortKey)) return v as SortKey;
  return "date_desc";
}

function parseStatus(value: string | string[] | undefined): ExpenditureStatus | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (v != null && VALID_STATUSES.has(v as ExpenditureStatus)) return v as ExpenditureStatus;
  return null;
}

function parseSearch(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (v == null) return null;
  const trimmed = v.trim();
  return trimmed.length > 0 ? trimmed : null;
}
