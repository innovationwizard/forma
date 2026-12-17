import Link from "next/link";

import { CargarForm } from "@/components/csv/CargarForm";
import { requireRole } from "@/lib/dal";
import { resolveActiveProject } from "@/lib/project/active";
import { withProyecto } from "@/lib/project/href";
import { can } from "@/lib/rbac/matrix";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CargarPage({ searchParams }: PageProps) {
  const { role } = await requireRole();
  const raw = await searchParams;
  const project = await resolveActiveProject(raw.proyecto);
  const canCreate = can(role, "CREATE", "expenditure");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header>
        <Link
          href={withProyecto("/", project.key)}
          className="text-foreground/60 hover:text-foreground text-xs"
        >
          ← Volver al tablero
        </Link>
        <h1 className="text-foreground mt-2 text-2xl font-semibold tracking-tight">CARGAR</h1>
        <p className="text-foreground/60 mt-1 text-sm">{project.name}</p>
      </header>
      {canCreate ? (
        <CargarForm proyecto={project.key} />
      ) : (
        <p className="text-foreground/70 text-sm">Tu rol ({role}) no puede cargar archivos.</p>
      )}
    </main>
  );
}
