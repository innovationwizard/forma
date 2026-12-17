/**
 * Flujo de caja — net cash by month and the source of a deficit.
 *
 *   /flujo
 *
 * Egresos match Resultado. Preventas are recorded house payments.
 * Accionistas are cash contributions. Banco is a recorded disbursement.
 * Costo financiero sits beside the net and is not inside it.
 */

import Link from "next/link";

import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/db";
import { formatMonthLabel } from "@/lib/execution/month";
import { formatUsd } from "@/lib/format";
import { resolveActiveProject } from "@/lib/project/active";
import { withProyecto } from "@/lib/project/href";
import { loadCashFlow } from "@/lib/queries/flujo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function FlujoPage({ searchParams }: PageProps) {
  await requireRole();
  const project = await resolveActiveProject((await searchParams).proyecto);
  const flow = await loadCashFlow(prisma, project.id);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header>
        <Link
          href={withProyecto("/", project.key)}
          className="text-foreground/60 hover:text-foreground inline-flex items-center gap-1 text-xs"
        >
          ← Volver al tablero
        </Link>
        <h1 className="text-foreground mt-2 text-2xl font-semibold tracking-tight">FLUJO</h1>
      </header>

      {flow.rows.length === 0 ? (
        <p className="text-foreground/60 text-sm">Sin registros.</p>
      ) : (
        <section
          aria-labelledby="flujo-title"
          className="border-foreground/10 bg-card text-card-foreground rounded-2xl border p-6 shadow-sm"
        >
          <h2 id="flujo-title" className="text-foreground text-base font-semibold">
            FLUJO DE CAJA NETO
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="text-foreground/80 w-full text-sm">
              <thead>
                <tr className="border-foreground/10 text-foreground/60 border-b text-left text-xs font-medium tracking-wide uppercase">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Mes
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Egresos
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Preventas
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Accionistas
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Banco
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Costo financiero
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Neto
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Fuente
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {flow.rows.map((row) => (
                  <tr key={row.mes}>
                    <th
                      scope="row"
                      className="text-foreground py-2 pr-3 text-left font-medium whitespace-nowrap"
                    >
                      {formatMonthLabel(row.mes)}
                    </th>
                    <Money amount={row.expensesUsd} />
                    <Money amount={row.preventasUsd} />
                    <Money amount={row.accionistasUsd} />
                    <Money amount={row.bancoUsd} />
                    <Money amount={row.interestUsd} />
                    <Money amount={row.netUsd} />
                    <td className="text-foreground py-2 whitespace-nowrap">{row.fuente}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-foreground/10 text-foreground border-t font-medium">
                  <th scope="row" className="py-2 pr-3 text-left">
                    Total
                  </th>
                  <Money amount={flow.expensesUsd} />
                  <Money amount={flow.preventasUsd} />
                  <Money amount={flow.accionistasUsd} />
                  <Money amount={flow.bancoUsd} />
                  <Money amount={flow.interestUsd} />
                  <Money amount={flow.netUsd} />
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

function Money({ amount }: { amount: string }) {
  return (
    <td className={cn("py-2 pr-3 text-right tabular-nums", signedClass(amount))}>
      {formatUsd(amount)}
    </td>
  );
}

function signedClass(amountUsd: string): string {
  return Number(amountUsd) < 0 ? "text-red-700" : "text-foreground";
}
