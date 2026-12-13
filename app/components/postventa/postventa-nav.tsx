"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Columns3, ListTodo, Workflow } from "lucide-react";
import { BASE, useIsAdmin, useModuloHref } from "./shared";

export default function PostventaNav() {
  const pathname = usePathname();
  const isAdmin = useIsAdmin();
  const href = useModuloHref();

  const items = [
    // Tablero y reportes comparten filtros: se propagan al navegar entre ellos.
    { path: `${BASE}/tablero`, label: "Tablero", icon: Columns3, keepFiltros: true },
    { path: `${BASE}/tareas`, label: "Mis tareas", icon: ListTodo, keepFiltros: false },
    { path: `${BASE}/reportes`, label: "Reportes", icon: BarChart3, keepFiltros: true },
    ...(isAdmin
      ? [{ path: `${BASE}/reglas`, label: "Reglas", icon: Workflow, keepFiltros: false }]
      : []),
  ];

  return (
    <nav
      aria-label="Navegación postventa"
      className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 sm:px-6"
    >
      {items.map(({ path, label, icon: Icon, keepFiltros }) => {
        const active =
          pathname.startsWith(path) ||
          (path.endsWith("/tablero") && pathname.startsWith(`${BASE}/cuentas`));
        return (
          <Link
            key={path}
            href={href(path, keepFiltros)}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-12 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors ${
              active
                ? "border-sky-700 text-sky-800"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
