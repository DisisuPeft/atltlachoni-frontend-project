"use client";

import { useState } from "react";
import { useInscriptionAlumnoDetailQuery } from "@/redux/features/control-escolar/alumnosApiSlice";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  GraduationCap,
  PlayCircle,
  CheckCircle2,
  FolderOpen,
  ClipboardList,
  BarChart3,
  MessageCircle,
} from "lucide-react";
import { Programa } from "@/redux/features/types/alumnos/inscription";

// ── Helpers ────────────────────────────────────────────────────────────

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-12 flex flex-col items-center text-center">
      <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
        {icon}
      </div>
      <p className="font-semibold text-gray-900 mb-1">{title}</p>
      <p className="text-sm text-gray-400 max-w-xs">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 animate-pulse space-y-4">
      <div className="h-40 bg-gray-100 rounded-xl" />
      <div className="h-5 bg-gray-100 rounded w-2/3" />
      <div className="h-3 bg-gray-100 rounded w-1/3" />
    </div>
  );
}

// Tarjeta destacada del programa: imagen, info y lista de módulos. No
// mostramos % de avance ni estado por módulo (Completado/En curso) porque
// el backend todavía no expone progreso — solo la lista real de módulos.
function ProgramaHeroCard({ programa }: { programa: Programa }) {
  const totalHoras = programa.modulos.reduce(
    (acc, m) => acc + (m.horas_totales ?? 0),
    0,
  );
  const href = `/plataforma/${programa.tipo}/${programa.ref}`;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="grid sm:grid-cols-[180px_1fr] gap-5 p-5 sm:pb-3">
        <div className="h-32 sm:h-full rounded-xl overflow-hidden bg-gradient-to-br from-[#0056D2]/10 to-[#0056D2]/5">
          {programa.imagen_url ? (
            <Image
              src={programa.imagen_url}
              alt={programa.nombre}
              width={180}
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
          <span className="inline-flex items-center gap-1.5 w-fit text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            En curso
          </span>
          <h3 className="text-lg font-bold text-gray-900 leading-snug">
            {programa.nombre}
          </h3>
          <p className="text-sm text-gray-500 mt-1 capitalize">
            {programa.tipo} · {programa.modulos.length} módulo
            {programa.modulos.length !== 1 ? "s" : ""}
            {totalHoras > 0 && ` · ${totalHoras}h`}
            {programa.duracion > 0 && ` · ${programa.duracion} meses`}
          </p>

          <div className="mt-auto pt-4 flex flex-wrap gap-2">
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 bg-[#0056D2] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#004BB5] transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              Continuar clase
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

      {programa.modulos.length > 0 && (
        <div className="border-t border-gray-100 px-5 py-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Módulos del programa
          </p>
          <ol className="space-y-1.5">
            {programa.modulos.map((m, i) => (
              <li
                key={m.id}
                className="flex items-center gap-2.5 text-sm text-gray-700"
              >
                <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {m.nombre}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function AccesoRapido({ href }: { href: string | null }) {
  const items = [
    { label: "Materiales", icon: FolderOpen, desc: "Guías y recursos" },
    { label: "Actividades", icon: ClipboardList, desc: "Entrega tus tareas" },
    { label: "Evaluaciones", icon: BarChart3, desc: "Presenta tus exámenes" },
    { label: "Comunidad", icon: MessageCircle, desc: "Pregunta a tus compañeros" },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <p className="text-sm font-semibold text-gray-900 mb-3">Acceso rápido</p>
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const content = (
            <>
              <span className="w-9 h-9 rounded-lg bg-blue-50 text-[#0056D2] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-gray-800">
                  {item.label}
                </span>
                <span className="block text-xs text-gray-400 truncate">
                  {item.desc}
                </span>
              </span>
            </>
          );
          return href ? (
            <Link
              key={item.label}
              href={href}
              className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {content}
            </Link>
          ) : (
            <span
              key={item.label}
              className="flex items-center gap-3 px-2 py-2 rounded-lg opacity-50 cursor-not-allowed"
            >
              {content}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────

export default function MainEducationDash() {
  const [tab, setTab] = useState<"progreso" | "completados">("progreso");
  const { data: detail, isLoading } = useInscriptionAlumnoDetailQuery();

  const enProgreso = detail?.programasInscritos ?? [];
  const completados = detail?.completados ?? 0;
  const destacado = enProgreso[0] ?? null;
  const resto = enProgreso.slice(1);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mi Aprendizaje</h1>
          <p className="text-sm text-gray-500 mt-1">
            Tus diplomados, tus clases y tus recursos
          </p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
          {(
            [
              { key: "progreso", label: `En curso (${enProgreso.length})` },
              { key: "completados", label: `Completados (${completados})` },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.key
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="grid lg:grid-cols-[1fr_280px] gap-5">
          <CardSkeleton />
        </div>
      )}

      {!isLoading && tab === "progreso" && (
        <>
          {!destacado ? (
            <EmptyState
              icon={<BookOpen className="w-7 h-7 text-[#0056D2]/50" />}
              title="Sin programas activos"
              description="Contacta a tu tutora para inscribirte en un programa."
            />
          ) : (
            <div className="grid lg:grid-cols-[1fr_280px] gap-5 items-start">
              <div className="space-y-4">
                <ProgramaHeroCard programa={destacado} />
                {resto.map((p) => (
                  <ProgramaHeroCard key={p.ref} programa={p} />
                ))}
              </div>
              <AccesoRapido
                href={`/plataforma/${destacado.tipo}/${destacado.ref}`}
              />
            </div>
          )}
        </>
      )}

      {!isLoading && tab === "completados" && (
        <EmptyState
          icon={<CheckCircle2 className="w-7 h-7 text-green-500/60" />}
          title={
            completados > 0
              ? `Has completado ${completados} programa${completados !== 1 ? "s" : ""}`
              : "Aún no has completado ningún programa"
          }
          description={
            completados > 0
              ? "Muy pronto podrás ver el detalle y descargar tu constancia desde aquí."
              : "Tus programas completados aparecerán aquí cuando finalices uno."
          }
          action={
            <button
              onClick={() => setTab("progreso")}
              className="px-5 py-2.5 bg-[#0056D2] text-white text-sm font-semibold rounded-lg hover:bg-[#004BB5] transition-colors"
            >
              Ver programas activos
            </button>
          }
        />
      )}
    </div>
  );
}
