"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { ArrowRight, HeartHandshake, Loader2 } from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useCreateCuentaPostventaMutation,
  useGetPostventaEstudianteQuery,
  useLazyGetPostventaEstudianteQuery,
} from "@/redux/features/postventa/postventaApiSlice";
import { CuentaEstudiantePostventa } from "@/redux/features/types/postventa/types";
import { BASE, DiasSinContactoBadge, fmtDate } from "./shared";

const cuentaHref = (id: number) => `${BASE}/cuentas/${id}`;
const inscripcionDe = (c: CuentaEstudiantePostventa) => c.inscripcion_id ?? c.inscripcion;

/**
 * Crea la cuenta de postventa de una inscripción (siempre explícito: la API
 * no la crea sola). Un 400 significa "ya tiene seguimiento": en vez de error
 * se navega a la cuenta existente.
 */
export function useIniciarSeguimiento(estudianteRef: string) {
  const router = useRouter();
  const [crear, { isLoading }] = useCreateCuentaPostventaMutation();
  const [buscarCuentas] = useLazyGetPostventaEstudianteQuery();

  const iniciar = useCallback(
    async (inscripcion: number) => {
      try {
        const cuenta = await crear({ inscripcion }).unwrap();
        router.push(cuentaHref(cuenta.id));
      } catch (err) {
        const status = (err as { status?: number })?.status;
        if (status === 400) {
          const cuentas = await buscarCuentas(estudianteRef).unwrap().catch(() => []);
          const existente = cuentas.find((c) => inscripcionDe(c) === inscripcion);
          if (existente) {
            router.push(cuentaHref(existente.id));
            return;
          }
        }
        sweetAlert(
          "error",
          getApiErrorMessage(err, "No se pudo iniciar el seguimiento postventa."),
          "Error",
        );
      }
    },
    [crear, buscarCuentas, estudianteRef, router],
  );

  /** Ofrece iniciar el seguimiento (p. ej. tras completar el pago de inscripción). */
  const ofrecer = useCallback(
    async (inscripcion: number) => {
      const cuentas = await buscarCuentas(estudianteRef).unwrap().catch(() => []);
      if (cuentas.some((c) => inscripcionDe(c) === inscripcion)) return;
      const { isConfirmed } = await Swal.fire({
        icon: "question",
        title: "Pago de inscripción completado",
        text: "¿Quieres iniciar el seguimiento postventa de esta inscripción?",
        showCancelButton: true,
        confirmButtonText: "Iniciar seguimiento",
        cancelButtonText: "Ahora no",
      });
      if (isConfirmed) await iniciar(inscripcion);
    },
    [buscarCuentas, estudianteRef, iniciar],
  );

  return { iniciar, ofrecer, isLoading };
}

/**
 * Acción por inscripción en la ficha del alumno: si ya hay cuenta, enlaza a
 * ella; si no, ofrece "Iniciar seguimiento postventa".
 */
export function IniciarSeguimientoButton({
  estudianteRef,
  inscripcion,
}: {
  estudianteRef: string;
  inscripcion: number;
}) {
  const { data: cuentas } = useGetPostventaEstudianteQuery(estudianteRef);
  const { iniciar, isLoading } = useIniciarSeguimiento(estudianteRef);
  const existente = cuentas?.find((c) => inscripcionDe(c) === inscripcion);

  if (existente) {
    return (
      <Link
        href={cuentaHref(existente.id)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-100"
      >
        <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
        Postventa: {existente.etapa_nombre ?? "en seguimiento"}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => iniciar(inscripcion)}
      disabled={isLoading}
      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      Iniciar seguimiento postventa
    </button>
  );
}

/** Sección "Postventa" de la ficha: en qué etapa está cada inscripción del alumno. */
export function EstudiantePostventaSection({ estudianteRef }: { estudianteRef: string }) {
  const { data: cuentas = [], isLoading, isError, error } =
    useGetPostventaEstudianteQuery(estudianteRef);

  if (isLoading) return <div className="h-24 animate-pulse rounded-xl bg-gray-100" />;
  if (isError) {
    return (
      <p className="text-sm text-red-600">
        {getApiErrorMessage(error, "No se pudo cargar el seguimiento postventa.")}
      </p>
    );
  }
  if (!cuentas.length) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 px-6 py-10 text-center">
        <p className="text-sm font-medium text-gray-600">Este alumno no tiene seguimiento postventa</p>
        <p className="mt-1 text-xs text-gray-400">
          Inícialo desde la pestaña Inscripciones, en la inscripción correspondiente.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {cuentas.map((c) => (
        <li key={c.id}>
          <Link
            href={cuentaHref(c.id)}
            className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-50"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {c.programa_nombre ?? `Inscripción #${inscripcionDe(c)}`}
              </p>
              {c.campania_nombre && <p className="text-xs text-[#0056D2]">{c.campania_nombre}</p>}
              <p className="mt-0.5 text-xs text-gray-400">
                Tutor: {c.tutor_nombre ?? "sin asignar"} · Último contacto:{" "}
                {fmtDate(c.ultima_interaccion)}
              </p>
            </div>
            <span className="rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-white">
              {c.etapa_nombre ?? `Etapa ${c.etapa}`}
            </span>
            <DiasSinContactoBadge dias={c.dias_sin_contacto} />
            <ArrowRight className="h-4 w-4 text-gray-400" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
