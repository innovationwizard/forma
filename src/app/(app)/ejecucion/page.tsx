/**
 * Ejecución — budget health through the end of a calendar month.
 *
 *   /ejecucion?mes=YYYY-MM
 *
 * The dashboard at `/` stays the all-time view. This page reuses that
 * page's hero and category bars, with spend limited to dates on or before
 * the selected month. Opening a category keeps `mes`.
 */

import Link from "next/link";
import { redirect } from "next/navigation";

import { MonthSelector } from "@/components/execution/MonthSelector";
import { CategoryBars } from "@/components/dashboard/CategoryBars";
import { HealthHeader } from "@/components/dashboard/HealthHeader";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/db";
import { decimalAdd } from "@/lib/calc/currency";
import { formatMonthLabel, parseMes } from "@/lib/execution/month";
import { resolveActiveProject } from "@/lib/project/active";
import { withProyecto } from "@/lib/project/href";
import { loadExecutionSnapshot } from "@/lib/queries/execution";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EjecucionPage({ searchParams }: PageProps) {
  await requireRole();
  const raw = await searchParams;
  const project = await resolveActiveProject(raw.proyecto);
  const requested = parseMes(firstString(raw["mes"]));
  const snapshot = await loadExecutionSnapshot(prisma, project.id, requested);

  if (snapshot == null) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header>
          <BackToDashboard proyecto={project.key} />
          <h1 className="text-foreground mt-2 text-2xl font-semibold tracking-tight">EJECUCIÓN</h1>
        </header>
        <p className="text-foreground/60 text-sm">Sin gastos registrados.</p>
      </main>
    );
  }

  if (requested !== snapshot.selected) {
    redirect(`/ejecucion?mes=${snapshot.selected}`);
  }

  // Same summation as the dashboard hero: every category, including the
  // ones CategoryBars hides (`dashboardVisible = false`).
  const totalBudgetUsd = snapshot.budgetHealth.reduce(
    (acc, category) => decimalAdd(acc, category.budgetUsd),
    "0",
  );
  const totalSpentUsd = snapshot.budgetHealth.reduce(
    (acc, category) => decimalAdd(acc, category.spentUsd),
    "0",
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header>
        <BackToDashboard proyecto={project.key} />
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">EJECUCIÓN</h1>
          <span className="text-foreground/60 text-sm tabular-nums">
            {formatMonthLabel(snapshot.selected)}
          </span>
        </div>
        <div className="mt-4">
          <MonthSelector
            action="/ejecucion"
            months={snapshot.months}
            selected={snapshot.selected}
            hidden={{ proyecto: project.key }}
          />
        </div>
      </header>

      <HealthHeader totalBudgetUsd={totalBudgetUsd} totalSpentUsd={totalSpentUsd} />
      <CategoryBars
        categories={snapshot.budgetHealth}
        mes={snapshot.selected}
        proyecto={project.key}
      />
    </main>
  );
}

function BackToDashboard({ proyecto }: { proyecto: string }) {
  return (
    <Link
      href={withProyecto("/", proyecto)}
      className="text-foreground/60 hover:text-foreground inline-flex items-center gap-1 text-xs"
    >
      ← Volver al tablero
    </Link>
  );
}

function firstString(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw ?? null;
}
