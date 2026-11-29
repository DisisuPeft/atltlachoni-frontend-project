"use client";

import { useParams } from "next/navigation";
import { useGetCredencialPublicaQuery } from "@/redux/features/control-escolar/credencialesApiSlice";
import {
  IdCard,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  GraduationCap,
  Calendar,
} from "lucide-react";
import Image from "next/image";

function formatFecha(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function VerificacionCredencialPage() {
  const params = useParams();
  const token = typeof params.token === "string" ? params.token : "";

  const { data, isLoading, isError } = useGetCredencialPublicaQuery(token, {
    skip: !token,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex flex-col">
      {/* Minimal header */}
      <header className="flex items-center gap-3 px-8 py-4 border-b border-gray-100 bg-white">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center">
          <Image
            src="/assets/logos/Logo CINFA-01.webp"
            alt="CINFA"
            width={36}
            height={36}
          />
        </div>
        <span className="text-lg font-bold text-gray-900">CINFA</span>
        <span className="text-gray-300 mx-1">·</span>
        <span className="text-sm text-gray-500">
          Verificación de credencial
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {isLoading && (
            <div className="flex flex-col items-center gap-4 text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-sm">Verificando credencial…</p>
            </div>
          )}

          {isError && !isLoading && (
            <div className="bg-white border border-red-100 rounded-2xl shadow-sm p-8 flex flex-col items-center gap-4 text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-7 h-7 text-red-400" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">
                  Credencial no encontrada
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  El código no corresponde a ninguna credencial válida.
                </p>
              </div>
            </div>
          )}

          {data && !isLoading && !isError && (
            <div
              className={`bg-white border rounded-2xl shadow-sm overflow-hidden ${
                data.vigente ? "border-green-100" : "border-red-100"
              }`}
            >
              {/* Top strip */}
              <div
                className={`px-6 py-4 flex items-center gap-3 bg-gradient-to-r ${
                  data.vigente
                    ? "from-green-500 to-emerald-500"
                    : "from-red-500 to-rose-500"
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  {data.vigente ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : (
                    <XCircle className="w-5 h-5 text-white" />
                  )}
                </div>
                <div>
                  <p className="text-white font-bold text-sm">
                    {data.vigente ? "Credencial vigente" : "Credencial no vigente"}
                  </p>
                  <p
                    className={`text-xs ${
                      data.vigente ? "text-green-100" : "text-red-100"
                    }`}
                  >
                    {data.vigente
                      ? "Documento auténtico emitido por CINFA"
                      : "Esta credencial fue revocada o ya expiró"}
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                <div className="flex justify-center">
                  <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">
                    <IdCard className="w-7 h-7 text-indigo-500" />
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    Estudiante
                  </p>
                  <p className="text-xl font-bold text-gray-900 mt-0.5">
                    {data.alumno_nombre}
                  </p>
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-400">
                        Programa
                      </p>
                      <p className="text-sm text-gray-800 font-medium">
                        {data.programa_nombre}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                      <Calendar className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-400">
                        Vigencia
                      </p>
                      <p className="text-sm text-gray-800 font-medium">
                        {formatFecha(data.vigente_desde)} – {formatFecha(data.vigente_hasta)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs text-gray-400 text-center">
                    Generada el {formatFecha(data.fecha_generacion)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
