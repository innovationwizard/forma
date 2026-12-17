/**
 * Level 0 Dashboard — the CEO's one-glance answer to "how are we against
 * the budget?" per SDD §5.
 *
 * Server component: composes `loadDashboardSnapshot` (single round-trip
 * fan-out) and renders three canonical blocks per D25/D27/D28:
 *
 *   Block 1 (cost summary)         — HealthHeader + CategoryBars
 *   Block 2 (revenue summary)      — RevenueBlock
 *   Block 3 (financial bottom)     — FinancialBottomLine
 *
 * Plus BurnRate, Projection, and the cash-management reforecast cards, and an anomaly strip per D31.
 *
 * Per D25 the CategoryBars render in canonical order (BudgetCategory.sortOrder
 * asc, matching FCFCasas2!A10:I20). Anomalies surface via visual treatment —
 * never by reordering rows.
 */

import Link from "next/link";

import { FormaLogo } from "@/components/brand/FormaLogo";
import { AnomalyBadges } from "@/components/dashboard/AnomalyBadges";
import { BurnRateCard } from "@/components/dashboard/BurnRateCard";
import { CategoryBars } from "@/components/dashboard/CategoryBars";
import { FinancialBottomLine } from "@/components/dashboard/FinancialBottomLine";
import { HealthHeader } from "@/components/dashboard/HealthHeader";
import { ProjectionCard } from "@/components/dashboard/ProjectionCard";
import { ReforecastCard } from "@/components/dashboard/ReforecastCard";
import { RevenueBlock } from "@/components/dashboard/RevenueBlock";
import { reforecast } from "@/lib/calc/reforecast";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/db";
import { formatIsoDate } from "@/lib/format";
import { loadDashboardSnapshot } from "@/lib/queries/dashboard";
import { resolveActiveProject } from "@/lib/project/active";
import { withProyecto } from "@/lib/project/href";
import { can } from "@/lib/rbac/matrix";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  const project = await resolveActiveProject(raw.proyecto);
  const [{ role }, snapshot, unclassifiedCount] = await Promise.all([
    requireRole(),
    loadDashboardSnapshot(prisma, { projectId: project.id }),
    prisma.bankTransaction.count({
      where: { projectId: project.id, classificationStatus: "UNCLASSIFIED", deletedAt: null },
    }),
  ]);
  const canCreate = can(role, "CREATE", "expenditure");
  const canClassify = can(role, "UPDATE", "bank_transaction");
  const today = new Date();

  const totalBudgetUsd = snapshot.budgetHealth
    .reduce((acc, c) => acc + Number(c.budgetUsd), 0)
    .toString();
  const totalSpentUsd = snapshot.budgetHealth
    .reduce((acc, c) => acc + Number(c.spentUsd), 0)
    .toString();
  const cashReforecast = reforecast({
    totalBudgetUsd,
    executedUsd: totalSpentUsd,
    monthsRemaining: snapshot.burnRate.monthsRemaining,
  });

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3">
        <Link
          href={withProyecto("/", project.key)}
          className="text-foreground inline-flex w-fit transition-opacity hover:opacity-80"
        >
          <FormaLogo variant="horizontal-full" />
        </Link>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="font-heading text-foreground text-2xl font-semibold tracking-tight">
              {snapshot.project.name}
            </h1>
            {snapshot.project.towers.length > 0 ? (
              <ul className="text-foreground/60 mt-1 text-sm">
                {snapshot.project.towers.map((tower) => (
                  <li key={tower.name}>
                    Torre {tower.name} · {formatIsoDate(tower.obraInicioDate)} →{" "}
                    {formatIsoDate(tower.entregaDate)} · {tower.monthsRemaining} meses restantes
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-foreground/60 mt-1 text-sm">
                Mes {snapshot.project.currentMonth} ·{" "}
                {snapshot.project.startDate != null ? formatIsoDate(snapshot.project.startDate) : ""}{" "}
                →{" "}
                {snapshot.project.projectedEndDate != null
                  ? formatIsoDate(snapshot.project.projectedEndDate)
                  : ""}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-foreground/60 text-sm tabular-nums">
              {today.toLocaleDateString("es-GT", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <Link
              href={withProyecto("/ejecucion", project.key)}
              className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Ejecución
            </Link>
            <Link
              href={withProyecto("/resultado", project.key)}
              className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Resultado
            </Link>
            <Link
              href={withProyecto("/flujo", project.key)}
              className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Flujo
            </Link>
            <Link
              href={withProyecto("/sales", project.key)}
              className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Ventas
            </Link>
            <Link
              href={withProyecto("/forecast", project.key)}
              className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Proyección
            </Link>
            <Link
              href={withProyecto("/settings", project.key)}
              className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Ajustes
            </Link>
            {canClassify ? (
              <Link
                href={withProyecto("/inbox", project.key)}
                className="border-foreground/20 text-foreground inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
              >
                Bandeja
                {unclassifiedCount > 0 ? (
                  <span className="text-background inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-semibold tabular-nums">
                    {unclassifiedCount}
                  </span>
                ) : null}
              </Link>
            ) : null}
            {canCreate ? (
              <>
                <Link
                  href={withProyecto("/import/new", project.key)}
                  className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                >
                  Importar estado
                </Link>
                <Link
                  href={withProyecto("/cargar", project.key)}
                  className="bg-foreground text-background rounded-md px-3 py-1.5 text-xs font-medium"
                >
                  Cargar
                </Link>
                <Link
                  href={withProyecto("/entry/new", project.key)}
                  className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                >
                  + Nueva transacción
                </Link>
              </>
            ) : null}
          </div>
        </div>
        <AnomalyBadges anomalies={snapshot.anomalies} proyecto={project.key} />
      </header>

      {/* Block 1 — cost summary per D25. Per Jorge directive 2026-05-29 the
          per-category list is the only block the CEO actually asked for on
          the main view, so it spans full width here; the burn/projection
          cards live below the bottom-line block as supporting context. */}
      <HealthHeader totalBudgetUsd={totalBudgetUsd} totalSpentUsd={totalSpentUsd} />

      <CategoryBars categories={snapshot.budgetHealth} proyecto={project.key} />

      {/* Block 2 — revenue summary per D27 */}
      <RevenueBlock revenue={snapshot.revenue} proyecto={project.key} />

      {/* Block 3 — financial bottom line per D28 */}
      <FinancialBottomLine
        ebitda={snapshot.ebitda}
        creditFacility={snapshot.creditFacility}
        iva={snapshot.iva}
        isr={snapshot.isr}
      />

      {/* Supporting projections — moved below the bottom-line block per
          Jorge directive 2026-05-29 so the CEO's primary view is the
          category list. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {snapshot.project.towers.length === 0 ? (
          <>
            <BurnRateCard burnRate={snapshot.burnRate} />
            <ProjectionCard burnRate={snapshot.burnRate} totalBudgetUsd={totalBudgetUsd} />
          </>
        ) : null}
        <ReforecastCard
          reforecast={
            snapshot.project.towers.length > 0
              ? { ...cashReforecast, perMonthUsd: null }
              : cashReforecast
          }
          towers={snapshot.project.towers}
        />
      </div>
    </main>
  );
}
