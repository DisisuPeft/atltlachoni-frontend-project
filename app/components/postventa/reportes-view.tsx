"use client";

import { RefreshCw } from "lucide-react";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useGetReporteConversionQuery,
  useGetReporteTiemposEtapaQuery,
} from "@/redux/features/postventa/postventaApiSlice";
import FiltrosBar from "./filtros-bar";
import { EmptyState, PageHeader, btnSecondary, usePostventaFiltros } from "./shared";

const fmtNum = (n: number | null | undefined, digits = 1) =>
  n === null || n === undefined ? "—" : n.toLocaleString("es-MX", { maximumFractionDigits: digits });

/**
 * Analítica de postventa. Usa los mismos filtros (URL) que el tablero.
 * Se carga al entrar y con "Actualizar"; los movimientos de cards no la
 * invalidan a propósito (los reportes no llevan tags).
 */
export default function ReportesView() {
  const { filtros } = usePostventaFiltros();
  const tiempos = useGetReporteTiemposEtapaQuery(filtros, { refetchOnMountOrArgChange: true });
  const conversion = useGetReporteConversionQuery(filtros, { refetchOnMountOrArgChange: true });
  const fetching = tiempos.isFetching || conversion.isFetching;

  const maxDias = Math.max(1, ...(tiempos.data ?? []).map((t) => t.promedio_dias ?? 0));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Tiempo promedio por etapa y conversión entre etapas, con los mismos filtros del tablero."
        extra={
          <button
            type="button"
            className={btnSecondary}
            disabled={fetching}
            onClick={() => {
              tiempos.refetch();
              conversion.refetch();
            }}
          >
            <RefreshCw className={`h-4 w-4 ${fetching ? "animate-spin" : ""}`} aria-hidden="true" />
            Actualizar
          </button>
        }
      />

      <FiltrosBar />

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Tiempos por etapa */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Tiempo en cada etapa</h2>
          <p className="mb-4 text-xs text-slate-500">Promedio de días que una cuenta permanece en la etapa.</p>
          {tiempos.isLoading ? (
            <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
          ) : tiempos.isError ? (
            <p className="text-sm text-red-600">{getApiErrorMessage(tiempos.error)}</p>
          ) : !tiempos.data?.length ? (
            <EmptyState title="Sin datos para estos filtros" />
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="pb-2 font-semibold">Etapa</th>
                  <th className="pb-2 font-semibold">Promedio</th>
                  <th className="pb-2 text-right font-semibold">Mediana</th>
                  <th className="pb-2 text-right font-semibold">Cuentas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tiempos.data.map((t) => (
                  <tr key={t.etapa}>
                    <td className="py-2.5 pr-3 font-medium text-slate-800">{t.etapa_nombre}</td>
                    <td className="w-1/2 py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-sky-600"
                            style={{ width: `${((t.promedio_dias ?? 0) / maxDias) * 100}%` }}
                          />
                        </div>
                        <span className="w-16 text-right tabular-nums text-slate-700">
                          {fmtNum(t.promedio_dias)} d
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-slate-600">
                      {t.mediana_dias === undefined ? "—" : `${fmtNum(t.mediana_dias)} d`}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-slate-600">{t.cuentas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Conversión */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Conversión por etapa</h2>
          <p className="mb-4 text-xs text-slate-500">Cuentas que entraron a la etapa y cuántas avanzaron a la siguiente.</p>
          {conversion.isLoading ? (
            <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
          ) : conversion.isError ? (
            <p className="text-sm text-red-600">{getApiErrorMessage(conversion.error)}</p>
          ) : !conversion.data?.length ? (
            <EmptyState title="Sin datos para estos filtros" />
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="pb-2 font-semibold">Etapa</th>
                  <th className="pb-2 text-right font-semibold">Entraron</th>
                  <th className="pb-2 text-right font-semibold">Avanzaron</th>
                  <th className="pb-2 text-right font-semibold">Conversión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {conversion.data.map((c) => {
                  // Acepta tasa como fracción (0–1) o porcentaje (0–100).
                  const tasa =
                    c.tasa_conversion === null || c.tasa_conversion === undefined
                      ? null
                      : c.tasa_conversion <= 1
                        ? c.tasa_conversion * 100
                        : c.tasa_conversion;
                  return (
                    <tr key={c.etapa}>
                      <td className="py-2.5 pr-3 font-medium text-slate-800">{c.etapa_nombre}</td>
                      <td className="py-2.5 text-right tabular-nums text-slate-600">{c.entraron}</td>
                      <td className="py-2.5 text-right tabular-nums text-slate-600">{c.avanzaron}</td>
                      <td className="py-2.5 text-right font-semibold tabular-nums text-slate-900">
                        {tasa === null ? "—" : `${fmtNum(tasa)}%`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
