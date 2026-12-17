/**
 * Resultado — ingresos, egresos, and their difference for each calendar month.
 *
 *   /resultado
 *
 * Ingresos are house payments recorded in the app. Egresos are expenditures.
 * The dashboard at `/` stays the all-time view.
 */

import Link from "next/link";

import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/db";
import { formatMonthLabel } from "@/lib/execution/month";
import { formatUsd } from "@/lib/format";
import { resolveActiveProject } from "@/lib/project/active";
import { withProyecto } from "@/lib/project/href";
import { loadMonthlyResult } from "@/lib/queries/resultado";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ResultadoPage({ searchParams }: PageProps) {
  await requireRole();
  const project = await resolveActiveProject((await searchParams).proyecto);
  const result = await loadMonthlyResult(prisma, project.id);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header>
        <Link
          href={withProyecto("/", project.key)}
          className="text-foreground/60 hover:text-foreground inline-flex items-center gap-1 text-xs"
        >
          ← Volver al tablero
        </Link>
        <h1 className="text-foreground mt-2 text-2xl font-semibold tracking-tight">RESULTADO</h1>
      </header>

      {result.rows.length === 0 ? (
        <p className="text-foreground/60 text-sm">Sin registros.</p>
      ) : (
        <section
          aria-labelledby="resultado-title"
          className="border-foreground/10 bg-card text-card-foreground rounded-2xl border p-6 shadow-sm"
        >
          <h2 id="resultado-title" className="text-foreground text-base font-semibold">
            INGRESOS Y EGRESOS
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="text-foreground/80 w-full text-sm">
              <thead>
                <tr className="border-foreground/10 text-foreground/60 border-b text-left text-xs font-medium tracking-wide uppercase">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Mes
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Ingresos
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Egresos
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Resultado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {result.rows.map((row) => (
                  <tr key={row.mes}>
                    <th scope="row" className="text-foreground py-2 pr-3 text-left font-medium">
                      {formatMonthLabel(row.mes)}
                    </th>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {formatUsd(row.incomeUsd)}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {formatUsd(row.expenseUsd)}
                    </td>
                    <td className={cn("py-2 text-right tabular-nums", signedClass(row.resultUsd))}>
                      {formatUsd(row.resultUsd)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-foreground/10 text-foreground border-t font-medium">
                  <th scope="row" className="py-2 pr-3 text-left">
                    Total
                  </th>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {formatUsd(result.incomeUsd)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {formatUsd(result.expenseUsd)}
                  </td>
                  <td className={cn("py-2 text-right tabular-nums", signedClass(result.resultUsd))}>
                    {formatUsd(result.resultUsd)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

function signedClass(amountUsd: string): string {
  return Number(amountUsd) < 0 ? "text-red-700" : "text-foreground";
}
