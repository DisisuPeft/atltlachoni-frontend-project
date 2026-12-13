"use client";

import { X } from "lucide-react";
import { useRetrieveInstitucionesQuery } from "@/redux/features/catalogos/genericosApiSlice";
import { useRetrieveCampaniasQuery } from "@/redux/features/control-escolar/campaniasApiSlice";
import { useGetEtapasPostventaQuery } from "@/redux/features/postventa/postventaApiSlice";
import { usePostventaFiltros } from "./shared";

const selectClass =
  "min-h-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100";

/** Filtros etapa/instituto/campaña. Viven en la URL: el mismo filtro aplica a tablero y reportes. */
export default function FiltrosBar({ showEtapa = true }: { showEtapa?: boolean }) {
  const { filtros, setFiltro, clearFiltros } = usePostventaFiltros();
  const { data: etapas } = useGetEtapasPostventaQuery(undefined, { skip: !showEtapa });
  const { data: institutos } = useRetrieveInstitucionesQuery();
  const { data: campanias } = useRetrieveCampaniasQuery({
    pagination: false,
    instituto: filtros.instituto,
  });

  const hasFiltros = Boolean(filtros.etapa || filtros.instituto || filtros.campania);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {showEtapa && (
        <select
          aria-label="Filtrar por etapa"
          className={selectClass}
          value={filtros.etapa ?? ""}
          onChange={(e) => setFiltro("etapa", Number(e.target.value) || undefined)}
        >
          <option value="">Todas las etapas</option>
          {etapas?.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </select>
      )}
      <select
        aria-label="Filtrar por instituto"
        className={selectClass}
        value={filtros.instituto ?? ""}
        onChange={(e) => {
          setFiltro("instituto", Number(e.target.value) || undefined);
        }}
      >
        <option value="">Todos los institutos</option>
        {institutos?.map((i) => (
          <option key={i.id} value={i.id}>
            {i.nombre}
          </option>
        ))}
      </select>
      <select
        aria-label="Filtrar por campaña"
        className={`${selectClass} max-w-64`}
        value={filtros.campania ?? ""}
        onChange={(e) => setFiltro("campania", Number(e.target.value) || undefined)}
      >
        <option value="">Todas las campañas</option>
        {campanias?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nombre}
          </option>
        ))}
      </select>
      {hasFiltros && (
        <button
          type="button"
          onClick={clearFiltros}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Limpiar
        </button>
      )}
    </div>
  );
}
