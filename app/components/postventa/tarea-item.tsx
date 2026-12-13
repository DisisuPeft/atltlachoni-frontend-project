"use client";

import Link from "next/link";
import { Bot, Check, Loader2, X } from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useCompletarTareaPostventaMutation,
  useDescartarTareaPostventaMutation,
} from "@/redux/features/postventa/postventaApiSlice";
import { TareaPostventa } from "@/redux/features/types/postventa/types";
import { BASE, fmtDate, useModuloHref } from "./shared";

function vencimiento(fecha?: string | null) {
  if (!fecha) return null;
  const d = new Date(fecha);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - hoy.getTime()) / 86_400_000);
  if (diff < 0) return { label: `Vencida ${fmtDate(fecha)}`, tone: "text-red-600" };
  if (diff === 0) return { label: "Vence hoy", tone: "text-amber-600" };
  return { label: `Vence ${fmtDate(fecha)}`, tone: "text-slate-500" };
}

/**
 * Fila de tarea con acciones rápidas ✓/✗ (endpoints dedicados: el estado es
 * read-only, nunca se hace PATCH). `showLinks` añade enlaces a alumno y cuenta.
 */
export default function TareaItem({
  tarea,
  showLinks = false,
}: {
  tarea: TareaPostventa;
  showLinks?: boolean;
}) {
  const href = useModuloHref();
  const [completar, { isLoading: completing }] = useCompletarTareaPostventaMutation();
  const [descartar, { isLoading: discarding }] = useDescartarTareaPostventaMutation();
  const pendiente = tarea.estado === "pendiente";
  const busy = completing || discarding;
  const venc = pendiente ? vencimiento(tarea.fecha_vencimiento) : null;

  const run = async (fn: typeof completar, msg: string) => {
    try {
      await fn({ id: tarea.id, cuenta: tarea.cuenta }).unwrap();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, msg), "Error");
    }
  };

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={`text-sm font-medium ${
              pendiente ? "text-slate-900" : "text-slate-400 line-through"
            }`}
          >
            {tarea.titulo}
          </p>
          {tarea.origen === "regla" && (
            <span
              title="Generada automáticamente por una regla"
              className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700"
            >
              <Bot className="h-3 w-3" aria-hidden="true" />
              Automática
            </span>
          )}
          {!pendiente && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-500">
              {tarea.estado}
            </span>
          )}
        </div>
        {tarea.descripcion && (
          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{tarea.descripcion}</p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {venc && <span className={venc.tone}>{venc.label}</span>}
          {showLinks && tarea.estudiante_ref && (
            <Link
              href={`/dashboard/control-escolar/alumnos/${tarea.estudiante_ref}`}
              className="font-medium text-sky-700 hover:underline"
            >
              {tarea.estudiante_nombre ?? "Ver alumno"}
            </Link>
          )}
          {showLinks && (
            <Link
              href={href(`${BASE}/cuentas/${tarea.cuenta}`)}
              className="text-slate-500 hover:text-slate-900 hover:underline"
            >
              Ver cuenta{tarea.etapa_nombre ? ` · ${tarea.etapa_nombre}` : ""}
            </Link>
          )}
        </div>
      </div>
      {pendiente && (
        <div className="flex flex-shrink-0 items-center gap-1">
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-label="Guardando" />
          ) : (
            <>
              <button
                type="button"
                onClick={() => run(completar, "No se pudo completar la tarea.")}
                title="Completar"
                aria-label={`Completar: ${tarea.titulo}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-emerald-600 hover:bg-emerald-50"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => run(descartar, "No se pudo descartar la tarea.")}
                title="Descartar"
                aria-label={`Descartar: ${tarea.titulo}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
