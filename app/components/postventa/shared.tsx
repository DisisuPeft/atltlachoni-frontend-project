"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRetrieveUserQuery } from "@/redux/features/auth/authApiSlice";
import { PostventaFiltros } from "@/redux/features/types/postventa/types";

export const BASE = "/dashboard/postventa";

// ── Formato ──────────────────────────────────────────────────────────

export function fmtDate(iso?: string | null, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function initials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

/** Semáforo de días sin contacto: verde < 7, ámbar < 15, rojo ≥ 15. */
export function DiasSinContactoBadge({ dias }: { dias: number | null }) {
  if (dias === null || dias === undefined) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
        Sin contacto
      </span>
    );
  }
  const tone =
    dias < 7
      ? "bg-emerald-50 text-emerald-700"
      : dias < 15
        ? "bg-amber-50 text-amber-700"
        : "bg-red-50 text-red-700";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
      {dias === 0 ? "Contactado hoy" : `${dias}d sin contacto`}
    </span>
  );
}

// ── Roles ────────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { data: user } = useRetrieveUserQuery();
  return user?.roles_list?.some((r) => r.nombre === "Administrador") ?? false;
}

// ── Filtros en la URL ────────────────────────────────────────────────
// Tablero y reportes leen los mismos query params, así "lo que ves en el
// kanban" y "lo que mide el reporte" usan exactamente el mismo filtro.

const FILTER_KEYS = ["etapa", "instituto", "campania"] as const;

export function usePostventaFiltros() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filtros = useMemo<PostventaFiltros>(() => {
    const out: PostventaFiltros = {};
    for (const key of FILTER_KEYS) {
      const v = Number(searchParams.get(key));
      if (v) out[key] = v;
    }
    return out;
  }, [searchParams]);

  const setFiltro = useCallback(
    (key: keyof PostventaFiltros, value: number | undefined) => {
      const qs = new URLSearchParams(searchParams.toString());
      if (value) qs.set(key, String(value));
      else qs.delete(key);
      const s = qs.toString();
      router.replace(`${pathname}${s ? `?${s}` : ""}`, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  const clearFiltros = useCallback(() => {
    const qs = new URLSearchParams(searchParams.toString());
    for (const key of FILTER_KEYS) qs.delete(key);
    const s = qs.toString();
    router.replace(`${pathname}${s ? `?${s}` : ""}`, { scroll: false });
  }, [searchParams, router, pathname]);

  return { filtros, setFiltro, clearFiltros };
}

/** Conserva `ref` (pestañas del sistema) y los filtros al navegar dentro del módulo. */
export function useModuloHref() {
  const searchParams = useSearchParams();
  return useCallback(
    (path: string, keepFiltros = false) => {
      const qs = new URLSearchParams();
      const ref = searchParams.get("ref");
      if (ref) qs.set("ref", ref);
      if (keepFiltros) {
        for (const key of FILTER_KEYS) {
          const v = searchParams.get(key);
          if (v) qs.set(key, v);
        }
      }
      const s = qs.toString();
      return `${path}${s ? `?${s}` : ""}`;
    },
    [searchParams],
  );
}

// ── Layout ───────────────────────────────────────────────────────────

export function PageHeader({
  title,
  description,
  extra,
  back,
}: {
  title: string;
  description?: string;
  extra?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-3 inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-sm font-medium text-slate-600 outline-none transition-colors hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-sky-700">
          Postventa
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{description}</p>
        )}
      </div>
      {extra && <div className="flex shrink-0 items-center gap-2">{extra}</div>}
    </header>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-slate-200 px-6 py-12 text-center">
      <p className="text-sm font-medium text-slate-600">{title}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50";

export const btnPrimary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm outline-none transition hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
