"use client";

import { useRef } from "react";
import Image from "next/image";
import { useRetrieveUserQuery } from "@/redux/features/auth/authApiSlice";
import { useSubirFotoEstudianteMutation } from "@/redux/features/control-escolar/credencialesApiSlice";
import { Loader2, Mail, Building2, Camera } from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";

export default function PerfilView() {
  const { data: user, isLoading } = useRetrieveUserQuery();
  const [subirFoto, { isLoading: subiendoFoto }] =
    useSubirFotoEstudianteMutation();
  const fotoInputRef = useRef<HTMLInputElement>(null);
  const estudianteRef = user?.estudiante_info?.ref;
  const fotoUrl = user?.estudiante_info?.foto_url;

  const handleFotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !estudianteRef) return;
    try {
      const res = await subirFoto({
        estudianteId: estudianteRef,
        foto: file,
      }).unwrap();
      sweetAlert("success", res.detail ?? "Foto actualizada.", "Listo");
    } catch (err) {
      const data = (err as { data?: { detail?: string; foto?: string[] } })
        ?.data;
      const detail = data?.detail ?? data?.foto?.[0];
      sweetAlert("error", detail ?? "No se pudo subir la foto.", "Error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-gray-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Cargando perfil…</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-24 text-center text-sm text-gray-500">
        No pudimos cargar tu información de perfil.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mi perfil</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Información de tu cuenta
        </p>
      </div>

      {/* Encabezado */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 flex items-center gap-4">
        <div className="relative w-16 h-16 flex-shrink-0 group">
          <div className="w-16 h-16 rounded-full bg-[#0056D2] flex items-center justify-center text-white text-xl font-bold overflow-hidden">
            {fotoUrl ? (
              <Image
                src={fotoUrl}
                alt={user.nombre_completo}
                width={64}
                height={64}
                className="w-full h-full object-cover"
              />
            ) : (
              user.nombre_completo?.[0]?.toUpperCase() ?? "?"
            )}
          </div>
          {estudianteRef && (
            <>
              {/* Overlay completo al pasar el mouse */}
              <button
                type="button"
                onClick={() => fotoInputRef.current?.click()}
                disabled={subiendoFoto}
                title="Subir foto de perfil"
                className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-100"
              >
                {subiendoFoto ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
              </button>
              {/* Badge siempre visible: sin esto, la acción es invisible en
                  touch (no hay hover) y poco descubrible en desktop. */}
              <button
                type="button"
                onClick={() => fotoInputRef.current?.click()}
                disabled={subiendoFoto}
                title="Subir foto de perfil"
                aria-label="Subir foto de perfil"
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#0056D2] text-white shadow-sm transition-colors hover:bg-[#004BB5] disabled:opacity-60"
              >
                {subiendoFoto ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Camera className="h-3 w-3" />
                )}
              </button>
              <input
                ref={fotoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFotoChange}
              />
            </>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-lg font-semibold text-gray-900 truncate">
            {user.nombre_completo}
          </p>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-0.5">
            <Mail className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
          {estudianteRef && (
            <p className="text-xs text-gray-400 mt-1">
              Matrícula: {user.estudiante_info?.matricula}
            </p>
          )}
        </div>
      </div>

      {/* Departamento / instituto */}
      {user.departamento_info && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="w-4 h-4 text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-900">
              Departamento
            </h2>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-400">Departamento</dt>
              <dd className="text-gray-800 font-medium mt-0.5">
                {user.departamento_info.nombre}
              </dd>
            </div>
            <div>
              <dt className="text-gray-400">Instituto</dt>
              <dd className="text-gray-800 font-medium mt-0.5">
                {user.departamento_info.instituto.nombre}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
