"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

interface ProjectSwitcherProps {
  projects: readonly { key: string; name: string }[];
}

export function ProjectSwitcher({ projects }: ProjectSwitcherProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const wanted = searchParams.get("proyecto")?.trim().toLowerCase();
  const active =
    projects.find((project) => project.key.toLowerCase() === wanted) ?? projects[0];

  if (projects.length < 2 || active == null) return null;

  return (
    <nav className="border-foreground/10 bg-background border-b">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap gap-2 px-4 py-2 sm:px-6 lg:px-8">
        {projects.map((project) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("proyecto", project.key);
          const current = project.key === active.key;
          return (
            <Link
              key={project.key}
              href={`${pathname}?${params.toString()}`}
              aria-current={current ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium",
                current
                  ? "bg-foreground text-background"
                  : "border-foreground/20 text-foreground border hover:bg-zinc-50",
              )}
            >
              {project.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
