"use client";

import { useState, useTransition } from "react";

import { cargarCsvAction } from "@/app/(app)/cargar/actions";

const KINDS = [
  ["egresos", "Egresos"],
  ["unidades", "Unidades"],
  ["preventas", "Preventas"],
  ["accionistas", "Accionistas"],
  ["banco", "Banco"],
] as const;

export function CargarForm({ proyecto }: { proyecto: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMessage(null);
    startTransition(async () => {
      const result = await cargarCsvAction(data);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      const { created, updated, rejected } = result.result;
      const lines = [`${created} nuevas`, `${updated} actualizadas`];
      if (rejected.length > 0) {
        lines.push(`${rejected.length} rechazadas`);
        for (const row of rejected.slice(0, 30)) {
          lines.push(`Línea ${row.line} ${row.ref}: ${row.message}`);
        }
      }
      setMessage(lines.join("\n"));
      form.reset();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="proyecto" value={proyecto} />
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-foreground/60 text-xs font-medium tracking-wide uppercase">
          Archivo
        </span>
        <select
          name="kind"
          required
          className="border-foreground/15 bg-background rounded-md border px-3 py-2"
        >
          {KINDS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <input
        type="file"
        name="file"
        required
        accept=".csv,text/csv"
        className="text-sm"
      />
      <button
        type="submit"
        disabled={pending}
        className="bg-foreground text-background w-fit rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {pending ? "Cargando…" : "Cargar"}
      </button>
      {message != null ? (
        <pre className="text-foreground/80 text-xs whitespace-pre-wrap">{message}</pre>
      ) : null}
      <div className="text-foreground/60 text-xs">
        <p>fecha AAAA-MM-DD. monto en la moneda del proyecto. ref se repite para actualizar.</p>
        <p>Egresos: ref, fecha, categoria, monto, descripcion, proveedor</p>
        <p>Unidades: ID, Torre, Nivel, NÚMERO, TIPO, MTS², PARQUEO, NIVEL PARQUEO, HABITACIONES</p>
        <p>Preventas: ref, fecha, unidad, monto</p>
        <p>Accionistas: ref, fecha, socio, monto</p>
        <p>Banco: ref, fecha, cuenta, banco, monto, descripcion, referencia</p>
      </div>
    </form>
  );
}
