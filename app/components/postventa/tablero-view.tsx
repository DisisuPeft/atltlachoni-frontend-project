"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckSquare, GripVertical, Loader2, Search, Square, X } from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useBulkAsignarTutorMutation,
  useBulkMoverEtapaMutation,
  useGetTableroPostventaQuery,
  useGetTutoresPostventaQuery,
  useMoverEtapaCuentaMutation,
} from "@/redux/features/postventa/postventaApiSlice";
import {
  CuentaPostventa,
  TableroColumna,
  TutorOption,
} from "@/redux/features/types/postventa/types";
import FiltrosBar from "./filtros-bar";
import {
  BASE,
  DiasSinContactoBadge,
  fmtDate,
  initials,
  useModuloHref,
  usePostventaFiltros,
} from "./shared";

const DRAG_MIME = "application/x-cuenta-postventa";

// ── Selector rápido de tutor ─────────────────────────────────────────

export function TutorQuickSelect({
  cuentas,
  value,
  tutores,
  compact = false,
  onDone,
}: {
  cuentas: number[];
  value: number | null;
  tutores: TutorOption[];
  compact?: boolean;
  onDone?: () => void;
}) {
  const [asignar, { isLoading }] = useBulkAsignarTutorMutation();

  const handleChange = async (raw: string) => {
    const tutor = raw ? Number(raw) : null;
    try {
      // Mismo endpoint para 1 o N cuentas.
      await asignar({ cuentas, tutor }).unwrap();
      onDone?.();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, "No se pudo asignar el tutor."), "Error");
    }
  };

  return (
    <select
      aria-label="Asignar tutor"
      disabled={isLoading}
      value={value ?? ""}
      onChange={(e) => handleChange(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      className={`rounded-md border border-slate-200 bg-white text-slate-700 outline-none focus:border-sky-600 disabled:opacity-60 ${
        compact ? "max-w-full px-2 py-1 text-xs" : "min-h-9 px-3 py-1.5 text-sm"
      }`}
    >
      <option value="">{cuentas.length > 1 ? "Asignar tutor…" : "Sin tutor"}</option>
      {tutores.map((t) => (
        <option key={t.id} value={t.id}>
          {t.nombre}
        </option>
      ))}
    </select>
  );
}

// ── Card ─────────────────────────────────────────────────────────────

function CuentaCard({
  cuenta,
  selected,
  onToggle,
  tutores,
  detailHref,
  onDragStart,
}: {
  cuenta: CuentaPostventa;
  selected: boolean;
  onToggle: () => void;
  tutores: TutorOption[];
  detailHref: string;
  onDragStart: (e: React.DragEvent) => void;
}) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`group cursor-grab space-y-3 rounded-xl border bg-white p-3.5 transition-all active:cursor-grabbing ${
        selected
          ? "border-sky-500 ring-2 ring-sky-100"
          : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={selected}
          aria-label={selected ? "Quitar de la selección" : "Seleccionar"}
          className="mt-0.5 text-slate-400 hover:text-sky-700"
        >
          {selected ? (
            <CheckSquare className="h-4 w-4 text-sky-700" />
          ) : (
            <Square className="h-4 w-4" />
          )}
        </button>
        <Link href={detailHref} className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-white">
            {initials(cuenta.estudiante_nombre)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-sky-800">
              {cuenta.estudiante_nombre ?? `Cuenta #${cuenta.id}`}
            </p>
            {cuenta.programa_nombre && (
              <p className="truncate text-xs text-slate-400">{cuenta.programa_nombre}</p>
            )}
          </div>
        </Link>
        <GripVertical className="h-4 w-4 flex-shrink-0 text-slate-300" aria-hidden="true" />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <DiasSinContactoBadge dias={cuenta.dias_sin_contacto} />
        {!!cuenta.tareas_pendientes && (
          <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">
            {cuenta.tareas_pendientes} tarea{cuenta.tareas_pendientes === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <TutorQuickSelect
          cuentas={[cuenta.id]}
          value={cuenta.tutor}
          tutores={tutores}
          compact
        />
        <span className="flex-shrink-0 text-[11px] text-slate-400">
          {cuenta.ultima_interaccion ? fmtDate(cuenta.ultima_interaccion) : "—"}
        </span>
      </div>
    </div>
  );
}

// ── Tablero ──────────────────────────────────────────────────────────

export default function TableroView() {
  const { filtros } = usePostventaFiltros();
  const href = useModuloHref();
  const { data: columnas, isLoading, isFetching, isError, error } =
    useGetTableroPostventaQuery(filtros);
  const { data: tutores = [] } = useGetTutoresPostventaQuery();
  const [moverEtapa] = useMoverEtapaCuentaMutation();
  const [bulkMover] = useBulkMoverEtapaMutation();

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  const [movingTo, setMovingTo] = useState<number | null>(null);
  const [bulkEtapa, setBulkEtapa] = useState("");

  const visibles: TableroColumna[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (columnas ?? []).map((col) => ({
      ...col,
      cuentas: q
        ? col.cuentas.filter(
            (c) =>
              c.estudiante_nombre?.toLowerCase().includes(q) ||
              c.programa_nombre?.toLowerCase().includes(q) ||
              c.tutor_nombre?.toLowerCase().includes(q),
          )
        : col.cuentas,
    }));
  }, [columnas, search]);

  const etapaDe = useMemo(() => {
    const map = new Map<number, number>();
    for (const col of columnas ?? []) for (const c of col.cuentas) map.set(c.id, col.etapa.id);
    return map;
  }, [columnas]);

  const total = (columnas ?? []).reduce((n, c) => n + (c.total ?? c.cuentas.length), 0);

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const mover = async (ids: number[], etapa: number) => {
    // Solo las que realmente cambian de columna.
    const aMover = ids.filter((id) => etapaDe.get(id) !== etapa);
    if (!aMover.length) return;
    setMovingTo(etapa);
    try {
      if (aMover.length === 1) {
        await moverEtapa({ id: aMover[0], etapa }).unwrap();
      } else {
        await bulkMover({ cuentas: aMover, etapa }).unwrap();
      }
      setSelected(new Set());
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, "No se pudo mover la cuenta."), "Error");
    } finally {
      setMovingTo(null);
    }
  };

  const handleDragStart = (cuentaId: number) => (e: React.DragEvent) => {
    // Si arrastras una card seleccionada, viaja toda la selección.
    const ids = selected.has(cuentaId) ? [...selected] : [cuentaId];
    e.dataTransfer.setData(DRAG_MIME, JSON.stringify(ids));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (etapa: number) => (e: React.DragEvent) => {
    e.preventDefault();
    setDropTarget(null);
    const raw = e.dataTransfer.getData(DRAG_MIME);
    if (!raw) return;
    try {
      mover(JSON.parse(raw) as number[], etapa);
    } catch {
      /* payload ajeno */
    }
  };

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-72 flex-shrink-0 space-y-3">
            <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="h-32 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-700">
        {getApiErrorMessage(error, "No se pudo cargar el tablero de postventa.")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Buscar alumno, programa o tutor…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </div>
          <FiltrosBar />
        </div>
        <p className="flex items-center gap-2 text-xs text-slate-500">
          {isFetching && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
          <span className="font-semibold text-slate-900">{total}</span> cuentas en seguimiento
        </p>
      </div>

      {/* Barra de selección múltiple */}
      {selected.size > 0 && (
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5">
          <span className="text-sm font-semibold text-sky-900">
            {selected.size} seleccionada{selected.size === 1 ? "" : "s"}
          </span>
          <div className="flex items-center gap-2">
            <select
              aria-label="Mover selección a etapa"
              value={bulkEtapa}
              onChange={(e) => setBulkEtapa(e.target.value)}
              className="min-h-9 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">Mover a etapa…</option>
              {(columnas ?? []).map((c) => (
                <option key={c.etapa.id} value={c.etapa.id}>
                  {c.etapa.nombre}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!bulkEtapa || movingTo !== null}
              onClick={async () => {
                await mover([...selected], Number(bulkEtapa));
                setBulkEtapa("");
              }}
              className="min-h-9 rounded-md bg-slate-950 px-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              Mover
            </button>
          </div>
          <TutorQuickSelect
            cuentas={[...selected]}
            value={null}
            tutores={tutores}
            onDone={() => setSelected(new Set())}
          />
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-sky-800 hover:text-sky-950"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Limpiar selección
          </button>
        </div>
      )}

      {!visibles.length ? (
        <div className="rounded-xl border-2 border-dashed border-slate-200 py-20 text-center">
          <p className="text-sm font-medium text-slate-600">No hay etapas de postventa configuradas</p>
          <p className="mt-1 text-xs text-slate-400">El catálogo de etapas se administra en backend.</p>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-6">
          {visibles.map((col) => {
            const isTarget = dropTarget === col.etapa.id;
            return (
              <section
                key={col.etapa.id}
                aria-label={`Etapa ${col.etapa.nombre}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dropTarget !== col.etapa.id) setDropTarget(col.etapa.id);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropTarget(null);
                }}
                onDrop={handleDrop(col.etapa.id)}
                className={`flex w-72 flex-shrink-0 flex-col rounded-xl p-2 transition-colors ${
                  isTarget ? "bg-sky-50 ring-2 ring-sky-200" : "bg-slate-100/60"
                }`}
              >
                <div className="mb-2 flex items-center justify-between px-2 py-1.5">
                  <div className="flex items-center gap-2">
                    {col.etapa.color && (
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: col.etapa.color }}
                        aria-hidden="true"
                      />
                    )}
                    <h2 className="text-sm font-semibold text-slate-700">{col.etapa.nombre}</h2>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-medium text-slate-500">
                      {col.total ?? col.cuentas.length}
                    </span>
                  </div>
                  {movingTo === col.etapa.id && (
                    <Loader2 className="h-4 w-4 animate-spin text-sky-700" aria-label="Moviendo" />
                  )}
                </div>
                <div className="max-h-[calc(100vh-280px)] flex-1 space-y-2.5 overflow-y-auto pb-2">
                  {col.cuentas.length === 0 ? (
                    <div className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center">
                      <p className="text-xs text-slate-400">Suelta aquí una cuenta</p>
                    </div>
                  ) : (
                    col.cuentas.map((cuenta) => (
                      <CuentaCard
                        key={cuenta.id}
                        cuenta={cuenta}
                        selected={selected.has(cuenta.id)}
                        onToggle={() => toggle(cuenta.id)}
                        tutores={tutores}
                        detailHref={href(`${BASE}/cuentas/${cuenta.id}`)}
                        onDragStart={handleDragStart(cuenta.id)}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
