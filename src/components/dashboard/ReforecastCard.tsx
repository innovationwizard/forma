/**
 * WS-3 card. Sits with the burn and cierre cards. The headline is the
 * monthly amount still to execute. It is not the IRR forecast.
 */

import type { Reforecast } from "@/lib/calc/reforecast";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ReforecastCardProps {
  reforecast: Reforecast;
  towers?: readonly { name: string; monthsRemaining: number }[];
}

export function ReforecastCard({ reforecast, towers = [] }: ReforecastCardProps) {
  const monthly = reforecast.perMonthUsd;
  const remainingNegative = Number(reforecast.remainingUsd) < 0;

  return (
    <section
      aria-labelledby="reforecast-title"
      className="border-foreground/10 bg-card text-card-foreground rounded-2xl border p-5 shadow-sm"
    >
      <h2
        id="reforecast-title"
        className="text-foreground/60 text-xs font-medium tracking-wider uppercase"
      >
        Falta por ejecutar
      </h2>

      {monthly != null ? (
        <div className="mt-3 flex items-baseline gap-2">
          <span
            className={cn(
              "text-3xl font-semibold tabular-nums",
              Number(monthly) < 0 ? "text-red-700" : "text-foreground",
            )}
          >
            {formatUsd(monthly)}
          </span>
          <span className="text-foreground/60 text-xs">por mes</span>
        </div>
      ) : null}

      <dl
        className={cn(
          "text-foreground/70 grid grid-cols-2 gap-x-4 gap-y-1 text-xs",
          monthly != null ? "mt-4" : "mt-3",
        )}
      >
        <dt className="text-foreground/50">Presupuesto</dt>
        <dd className="text-foreground text-right tabular-nums">
          {formatUsd(reforecast.budgetUsd)}
        </dd>
        <dt className="text-foreground/50">Ejecutado</dt>
        <dd className="text-foreground text-right tabular-nums">
          {formatUsd(reforecast.executedUsd)}
        </dd>
        <dt className="text-foreground/50">Restante</dt>
        <dd
          className={cn(
            "text-right tabular-nums",
            remainingNegative ? "text-red-700" : "text-foreground",
          )}
        >
          {formatUsd(reforecast.remainingUsd)}
        </dd>
        {towers.length > 0 ? (
          towers.map((tower) => (
            <span key={tower.name} className="contents">
              <dt className="text-foreground/50">Torre {tower.name}</dt>
              <dd className="text-foreground text-right tabular-nums">
                {tower.monthsRemaining} meses restantes
              </dd>
            </span>
          ))
        ) : (
          <>
            <dt className="text-foreground/50">Meses restantes</dt>
            <dd className="text-foreground text-right tabular-nums">{reforecast.monthsRemaining}</dd>
          </>
        )}
      </dl>
    </section>
  );
}
