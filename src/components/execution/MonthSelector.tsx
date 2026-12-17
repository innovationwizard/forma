/**
 * Server-rendered month control. The selected month lives in `?mes=`.
 * Choosing another month is a GET (the select) or a link (anterior / siguiente).
 */

import Link from "next/link";

import { formatMonthLabel, hrefWithMes } from "@/lib/execution/month";

interface MonthSelectorProps {
  /// Form `action` and the path used by the anterior / siguiente links.
  action: string;
  months: readonly string[];
  selected: string;
  /// Other query params the GET must keep (sort, status, search).
  hidden?: Record<string, string>;
}

export function MonthSelector({ action, months, selected, hidden }: MonthSelectorProps) {
  const index = months.indexOf(selected);
  const previous = index > 0 ? months[index - 1] : undefined;
  const next = index >= 0 && index < months.length - 1 ? months[index + 1] : undefined;

  return (
    <form action={action} method="get" className="flex flex-wrap items-center gap-2">
      <label
        htmlFor="mes"
        className="text-foreground/50 text-[10px] font-medium tracking-wide uppercase"
      >
        Mes
      </label>
      <select
        id="mes"
        name="mes"
        defaultValue={selected}
        className="border-foreground/10 bg-background rounded-md border px-3 py-1.5 text-sm"
      >
        {months.map((month) => (
          <option key={month} value={month}>
            {formatMonthLabel(month)}
          </option>
        ))}
      </select>
      {hidden != null
        ? Object.entries(hidden).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))
        : null}
      <button
        type="submit"
        className="bg-foreground text-background rounded-md px-3 py-1.5 text-xs font-medium"
      >
        Ver
      </button>
      {previous != null ? (
        <Link
          href={hrefWithMes(action, previous, hidden)}
          className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
        >
          Anterior
        </Link>
      ) : null}
      {next != null ? (
        <Link
          href={hrefWithMes(action, next, hidden)}
          className="border-foreground/20 text-foreground rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
        >
          Siguiente
        </Link>
      ) : null}
    </form>
  );
}
