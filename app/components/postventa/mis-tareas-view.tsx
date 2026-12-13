"use client";

import { useMemo, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { useGetMisTareasPostventaQuery } from "@/redux/features/postventa/postventaApiSlice";
import { TareaPostventa } from "@/redux/features/types/postventa/types";
import TareaItem from "./tarea-item";
import { EmptyState, PageHeader, btnSecondary } from "./shared";

type Grupo = { key: string; titulo: string; tareas: TareaPostventa[] };

function agrupar(tareas: TareaPostventa[]): Grupo[] {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const manana = hoy.getTime() + 86_400_000;
  const vencidas: TareaPostventa[] = [];
  const deHoy: TareaPostventa[] = [];
  const proximas: TareaPostventa[] = [];
  const sinFecha: TareaPostventa[] = [];
  for (const t of tareas) {
    if (!t.fecha_vencimiento) sinFecha.push(t);
    else {
      const ts = new Date(t.fecha_vencimiento).getTime();
      if (ts < hoy.getTime()) vencidas.push(t);
      else if (ts < manana) deHoy.push(t);
      else proximas.push(t);
    }
  }
  const byFecha = (a: TareaPostventa, b: TareaPostventa) =>
    (a.fecha_vencimiento ?? "").localeCompare(b.fecha_vencimiento ?? "");
  return [
    { key: "vencidas", titulo: "Vencidas", tareas: vencidas.sort(byFecha) },
    { key: "hoy", titulo: "Para hoy", tareas: deHoy },
    { key: "proximas", titulo: "Próximas", tareas: proximas.sort(byFecha) },
    { key: "sin-fecha", titulo: "Sin fecha", tareas: sinFecha },
  ].filter((g) => g.tareas.length);
}

export default function MisTareasView() {
  const [verCerradas, setVerCerradas] = useState(false);
  const { data = [], isLoading, isFetching, refetch } = useGetMisTareasPostventaQuery(
    verCerradas ? undefined : { estado: "pendiente" },
  );

  // Por si el backend ignora ?estado=, filtramos también aquí.
  const tareas = verCerradas ? data : data.filter((t) => t.estado === "pendiente");
  const grupos = useMemo(() => agrupar(tareas), [tareas]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mis tareas"
        description="Qué hacer hoy con tus alumnos en seguimiento. Las tareas automáticas aparecen solas cuando corren las reglas nocturnas."
        extra={
          <button type="button" className={btnSecondary} onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
            Actualizar
          </button>
        }
      />

      <label className="inline-flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={verCerradas}
          onChange={(e) => setVerCerradas(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300"
        />
        Mostrar también completadas y descartadas
      </label>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : !tareas.length ? (
        <EmptyState title="No tienes tareas pendientes 🎉" hint="Cuando se te asigne una, aparecerá aquí." />
      ) : (
        <div className="space-y-6">
          {grupos.map((g) => (
            <section key={g.key}>
              <h2
                className={`mb-2 text-xs font-semibold uppercase tracking-wide ${
                  g.key === "vencidas" ? "text-red-600" : "text-slate-500"
                }`}
              >
                {g.titulo} · {g.tareas.length}
              </h2>
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {g.tareas.map((t) => (
                  <TareaItem key={t.id} tarea={t} showLinks />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
