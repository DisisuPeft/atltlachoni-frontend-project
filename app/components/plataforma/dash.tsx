"use client";

import { useInscriptionAlumnoDetailQuery } from "@/redux/features/control-escolar/alumnosApiSlice";
import { useGetMisProgramasDocenteQuery } from "@/redux/features/control-escolar/maestrosApiSlice";
import { useGetPonenciasQuery } from "@/redux/features/control-escolar/ponenciasApiSlice";
import { useRetrieveUserQuery } from "@/redux/features/auth/authApiSlice";
import { BookOpen, GraduationCap, ArrowRight, PlayCircle, FolderOpen, ClipboardList, ClipboardCheck, Film, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Programa } from "@/redux/features/types/alumnos/inscription";
import { ProgramaDocente, Ponencia } from "@/redux/features/types/control-escolar/type";

function isDocente(roles: { nombre: string }[]) {
  return roles.some((r) => r.nombre === "Docente");
}

const TIPO_BADGE_STYLES: Record<string, string> = {
  masterclass: "bg-indigo-50 text-indigo-700",
  webinar: "bg-emerald-50 text-emerald-700",
};

function tipoBadgeStyle(tipo: string) {
  return TIPO_BADGE_STYLES[tipo.toLowerCase()] ?? "bg-blue-50 text-[#0056D2]";
}

function formatFechaEvento(iso: string | null) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

// Ponencias recientes — solo contenido real (título, tipo, fecha del
// evento); el detalle/reproducción vive en /plataforma/ponencias.
function PonenciasSection() {
  const { data, isLoading } = useGetPonenciasQuery(undefined);
  const recientes = [...(data?.results ?? [])]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 3);

  if (!isLoading && recientes.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">Ponencias</h2>
        <Link
          href="/plataforma/ponencias"
          className="flex items-center gap-1 text-sm text-[#0056D2] font-medium hover:underline"
        >
          Ver todas <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        )}
        {!isLoading &&
          recientes.map((p: Ponencia) => {
            const fecha = formatFechaEvento(p.fecha_evento);
            return (
              <Link
                key={p.id}
                href="/plataforma/ponencias"
                className="group bg-white border border-gray-100 rounded-xl p-4 hover:border-[#0056D2]/30 hover:shadow-md transition-all"
              >
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${tipoBadgeStyle(p.tipo)}`}
                >
                  {p.tipo}
                </span>
                <h3 className="font-semibold text-gray-900 text-sm mt-2 line-clamp-2">
                  {p.titulo}
                </h3>
                {fecha && (
                  <span className="mt-2 inline-flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    {fecha}
                  </span>
                )}
              </Link>
            );
          })}
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-4 animate-pulse">
      <div className="w-14 h-14 bg-gray-100 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-1/4" />
        <div className="h-4 bg-gray-100 rounded w-2/3" />
        <div className="h-2 bg-gray-100 rounded-full" />
      </div>
      <div className="w-20 h-8 bg-gray-100 rounded-lg hidden sm:block" />
    </div>
  );
}

function AlumnoProgramaCard({ programa }: { programa: Programa }) {
  return (
    <Link
      href={`/plataforma/${programa.tipo}/${programa.ref}`}
      className="group bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-4 hover:border-[#0056D2]/30 hover:shadow-md transition-all"
    >
      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-[#0056D2]/10 to-[#0056D2]/5 flex-shrink-0">
        {programa.imagen_url ? (
          <Image src={programa.imagen_url} alt={programa.nombre} width={56} height={56} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-[#0056D2]/50" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold text-[#0056D2] uppercase tracking-wide mb-0.5">{programa.tipo}</p>
        <h3 className="font-semibold text-gray-900 text-sm truncate">{programa.nombre}</h3>
        <p className="text-xs text-gray-400 mt-0.5">{programa.modulos.length} módulos</p>
      </div>
      <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#0056D2] text-white text-xs font-semibold px-3 py-2 rounded-lg group-hover:bg-[#004BB5] transition-colors whitespace-nowrap flex-shrink-0">
        <PlayCircle className="w-3.5 h-3.5" />
        Continuar
      </span>
      <ArrowRight className="w-4 h-4 text-gray-300 sm:hidden flex-shrink-0" />
    </Link>
  );
}

// Tarjeta "continuar clase" destacada. No mostramos barra de progreso ni
// "última clase vista" porque el backend aún no expone esa información por
// programa — solo lo que sí es real: nombre, tipo y módulos.
function ContinuarClaseCard({ programa }: { programa: Programa }) {
  const href = `/plataforma/${programa.tipo}/${programa.ref}`;
  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="grid sm:grid-cols-[200px_1fr] gap-5 p-5">
        <div className="h-32 sm:h-full rounded-xl overflow-hidden bg-gradient-to-br from-[#0056D2]/10 to-[#0056D2]/5 shrink-0">
          {programa.imagen_url ? (
            <Image
              src={programa.imagen_url}
              alt={programa.nombre}
              width={200}
              height={140}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <GraduationCap className="w-10 h-10 text-[#0056D2]/40" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex flex-col">
          <span className="inline-flex items-center gap-1.5 w-fit text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2 capitalize">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            En curso
          </span>
          <h3 className="text-lg font-bold text-gray-900 leading-snug">
            {programa.nombre}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {programa.modulos.length} módulo{programa.modulos.length !== 1 ? "s" : ""}
          </p>
          <div className="mt-auto pt-4 flex flex-wrap gap-2">
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 bg-[#0056D2] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#004BB5] transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              Continuar mi clase
            </Link>
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 border border-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FolderOpen className="w-4 h-4" />
              Ver materiales
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocenteProgramaCard({ programa }: { programa: ProgramaDocente }) {
  return (
    <Link
      href={`/plataforma/educacion?programa=${encodeURIComponent(programa.ref)}&tab=materiales`}
      className="group bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-4 hover:border-purple-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 transition-all"
      aria-label={`Gestionar ${programa.nombre}`}
    >
      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-purple-50 to-purple-100 flex-shrink-0">
        {programa.imagen_url ? (
          <Image src={programa.imagen_url} alt={programa.nombre} width={56} height={56} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-purple-400" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold text-purple-600 uppercase tracking-wide mb-0.5">{programa.tipo}</p>
        <h3 className="font-semibold text-gray-900 text-sm truncate">{programa.nombre}</h3>
        <p className="text-xs text-gray-400 mt-0.5">
          {programa.modulos.length} módulos · {programa.duracion} meses
        </p>
      </div>
      <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-purple-700">
        Gestionar <ArrowRight className="h-3.5 w-3.5" />
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 sm:hidden" />
    </Link>
  );
}

export default function Dashboard() {
  const { data: user } = useRetrieveUserQuery();
  const esDocente = user?.roles_list ? isDocente(user.roles_list) : false;

  const { data: detail, isLoading: loadingAlumno } = useInscriptionAlumnoDetailQuery(undefined, {
    skip: !user || esDocente,
  });

  const { data: docenteData, isLoading: loadingDocente } = useGetMisProgramasDocenteQuery(undefined, {
    skip: !user || !esDocente,
  });

  const nombre = user?.nombre_completo?.split(" ")[0] ?? "";
  const programasAlumno = detail?.programasInscritos ?? [];
  const programasDocente = docenteData?.programas ?? [];

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-8">
      {/* ── Greeting ─────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            ¡Hola, {nombre}!
          </h1>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              esDocente
                ? "bg-purple-100 text-purple-700"
                : "bg-blue-50 text-[#0056D2]"
            }`}
          >
            {esDocente ? "Docente" : "Estudiante"}
          </span>
        </div>
        <p className="text-sm text-gray-500">
          {esDocente
            ? "Bienvenido a tu espacio de enseñanza."
            : "Continúa donde lo dejaste."}
        </p>
      </div>

      {/* ── Estadísticas — solo Estudiante ───────────────────── */}
      {!esDocente && detail && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center mb-3">
              <BookOpen className="w-4 h-4 text-[#0056D2]" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{detail.countCursos}</p>
            <p className="text-xs text-gray-500 mt-0.5">Inscritos</p>
          </div>
        </div>
      )}

      {/* ── Programas — Estudiante ────────────────────────────── */}
      {!esDocente && (
        <div className="space-y-6">
          {loadingAlumno && <CardSkeleton />}

          {!loadingAlumno && programasAlumno.length === 0 && (
            <div className="bg-white border border-gray-100 rounded-xl p-10 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                <BookOpen className="w-6 h-6 text-[#0056D2]/60" />
              </div>
              <p className="font-semibold text-gray-900 mb-1">Sin programas inscritos</p>
              <p className="text-sm text-gray-400">Contacta a tu tutora para inscribirte en un programa.</p>
            </div>
          )}

          {!loadingAlumno && programasAlumno.length > 0 && (
            <>
              <ContinuarClaseCard programa={programasAlumno[0]} />

              {/* Accesos rápidos — llevan al programa destacado; sus tabs
                  internas (materiales/actividades/evaluaciones) viven dentro
                  de esa misma vista. */}
              <div className="grid gap-3 sm:grid-cols-3">
                <Link
                  href={`/plataforma/${programasAlumno[0].tipo}/${programasAlumno[0].ref}`}
                  className="group flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50"
                >
                  <span className="rounded-lg bg-white p-2 text-[#0056D2] shadow-sm">
                    <Film className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-gray-900">Mis grabaciones</span>
                    <span className="text-xs text-gray-500">Revisa las clases grabadas</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-blue-400 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href={`/plataforma/${programasAlumno[0].tipo}/${programasAlumno[0].ref}`}
                  className="group flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50"
                >
                  <span className="rounded-lg bg-white p-2 text-[#0056D2] shadow-sm">
                    <FolderOpen className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-gray-900">Presentaciones y lecturas</span>
                    <span className="text-xs text-gray-500">Accede a materiales y recursos</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-blue-400 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href={`/plataforma/${programasAlumno[0].tipo}/${programasAlumno[0].ref}`}
                  className="group flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50"
                >
                  <span className="rounded-lg bg-white p-2 text-[#0056D2] shadow-sm">
                    <ClipboardCheck className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-gray-900">Actividades y evaluaciones</span>
                    <span className="text-xs text-gray-500">Entregas y exámenes pendientes</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-blue-400 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </>
          )}

          {!loadingAlumno && programasAlumno.length > 1 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-gray-900">Otros programas</h2>
                <Link href="/plataforma/educacion" className="flex items-center gap-1 text-sm text-[#0056D2] font-medium hover:underline">
                  Ver todos <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {programasAlumno.slice(1, 4).map((p) => (
                  <AlumnoProgramaCard key={p.ref} programa={p} />
                ))}
              </div>
            </div>
          )}

          {!loadingAlumno && programasAlumno.length > 0 && <PonenciasSection />}
        </div>
      )}

      {/* ── Programas — Docente ───────────────────────────────── */}
      {esDocente && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Mis programas asignados</h2>
            {docenteData && (
              <span className="text-xs text-gray-400 font-medium">
                {docenteData.countProgramas} {docenteData.countProgramas === 1 ? "programa" : "programas"}
              </span>
            )}
          </div>
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <Link href="/plataforma/educacion?tab=materiales" className="group flex items-center gap-3 rounded-xl border border-purple-100 bg-purple-50/60 p-4 transition-colors hover:border-purple-300 hover:bg-purple-50">
              <span className="rounded-lg bg-white p-2 text-purple-600 shadow-sm"><FolderOpen className="h-5 w-5" /></span>
              <span className="flex-1"><span className="block text-sm font-semibold text-gray-900">Materiales</span><span className="text-xs text-gray-500">Sube y organiza recursos</span></span>
              <ArrowRight className="h-4 w-4 text-purple-400 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/plataforma/educacion?tab=actividades" className="group flex items-center gap-3 rounded-xl border border-purple-100 bg-purple-50/60 p-4 transition-colors hover:border-purple-300 hover:bg-purple-50">
              <span className="rounded-lg bg-white p-2 text-purple-600 shadow-sm"><ClipboardList className="h-5 w-5" /></span>
              <span className="flex-1"><span className="block text-sm font-semibold text-gray-900">Actividades</span><span className="text-xs text-gray-500">Crea y califica tareas</span></span>
              <ArrowRight className="h-4 w-4 text-purple-400 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/plataforma/educacion?tab=evaluaciones" className="group flex items-center gap-3 rounded-xl border border-purple-100 bg-purple-50/60 p-4 transition-colors hover:border-purple-300 hover:bg-purple-50">
              <span className="rounded-lg bg-white p-2 text-purple-600 shadow-sm"><ClipboardCheck className="h-5 w-5" /></span>
              <span className="flex-1"><span className="block text-sm font-semibold text-gray-900">Evaluaciones</span><span className="text-xs text-gray-500">Crea y revisa exámenes</span></span>
              <ArrowRight className="h-4 w-4 text-purple-400 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {!loadingDocente && programasDocente.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl p-10 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-3">
                <GraduationCap className="w-6 h-6 text-purple-400" />
              </div>
              <p className="font-semibold text-gray-900 mb-1">Sin programas asignados</p>
              <p className="text-sm text-gray-400">Contacta al administrador para que te asigne a un programa.</p>
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {loadingDocente && <><CardSkeleton /><CardSkeleton /></>}
              {!loadingDocente && programasDocente.map((p) => (
                <DocenteProgramaCard key={p.ref} programa={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
