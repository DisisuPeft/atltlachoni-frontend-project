"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  File,
  GraduationCap,
  ListChecks,
  Loader2,
  MessageCircle,
  PlayCircle,
  X,
} from "lucide-react";
import ExamenesView from "@/app/components/plataforma/examenes-view";
import ActividadesAlumnoView from "@/app/components/plataforma/actividades-alumno-view";
import ComentariosView from "@/app/components/plataforma/comentarios-view";
import type { Material } from "@/redux/features/types/control-escolar/type";
import { ProgramaHeader } from "./diplomado/programa-header";
import { FiltrosMateriales } from "./diplomado/filtros";
import { ModuloCard } from "./diplomado/modulo-card";
import { MaterialList } from "./diplomado/material-item";
import { MaterialViewer } from "./diplomado/material-viewer";
import { useContenidoDiplomado } from "./diplomado/use-contenido-diplomado";
import { usePreferenciaModulos } from "./diplomado/use-preferencia-modulos";
import { ToggleModulos } from "./diplomado/toggle-modulos";

interface Props {
  programaId: string;
  slug: string;
}

type Tab = "clases" | "actividades" | "examenes" | "comunidad";

const TABS: { key: Tab; label: string; icon: typeof ListChecks }[] = [
  { key: "clases", label: "Clases", icon: PlayCircle },
  { key: "actividades", label: "Actividades", icon: ListChecks },
  { key: "examenes", label: "Evaluaciones", icon: GraduationCap },
  { key: "comunidad", label: "Comunidad", icon: MessageCircle },
];

function TabsBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1600px] gap-1 overflow-x-auto px-4 sm:px-6">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3.5 text-sm font-medium transition-colors ${
              tab === key
                ? "border-[#0056D2] text-[#0056D2]"
                : "border-transparent text-slate-500 hover:border-slate-200 hover:text-slate-800"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function BienvenidaView({ programaId, slug }: Props) {
  const [tab, setTab] = useState<Tab>("clases");
  const [selected, setSelected] = useState<Material | null>(null);

  const c = useContenidoDiplomado(programaId);
  const { contraidos, setContraidos } = usePreferenciaModulos();
  const basePath = `/plataforma/${slug}/${programaId}`;

  // Video de presentación: el primer video sin módulo (igual que antes).
  const presentacion = c.generales.find((m) => m.file_type === "video");
  const generalesLista = c.generalesVisibles.filter(
    (m) => m.id !== presentacion?.id,
  );

  const abrir = (m: Material) => {
    setSelected(m);
    // En mobile el reproductor queda debajo de la lista de contenido (grid
    // de una sola columna); sin esto habría que bajar manualmente para verlo.
    document
      .getElementById("reproductor-clase")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // "Materiales de esta clase": el resto de archivos del mismo módulo (o,
  // si es un recurso general, el resto de recursos generales) que el que
  // está abierto en el visor — no existe el concepto de "clase" individual
  // en los datos, así que usamos la agrupación real más cercana: el módulo.
  const entradaDelSeleccionado = selected
    ? c.entradas.find((e) => e.materiales.some((m) => m.id === selected.id))
    : null;
  const materialesDeEstaClase = selected
    ? entradaDelSeleccionado
      ? entradaDelSeleccionado.materiales.filter((m) => m.id !== selected.id)
      : generalesLista.filter((m) => m.id !== selected.id)
    : [];

  if (c.programaLoading)
    return (
      <div className="flex min-h-full items-center justify-center gap-2 bg-slate-50 py-24 text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Cargando tu diplomado…</span>
      </div>
    );

  if (c.programaError || !c.programa)
    return (
      <div className="flex min-h-full flex-col items-center gap-3 bg-slate-50 py-24 text-center">
        <AlertCircle className="h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">
          No pudimos cargar la información del programa.
        </p>
      </div>
    );

  const programa = c.programa;
  const sinResultados =
    c.modulosVisibles.length === 0 && generalesLista.length === 0;

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6">
        <Link
          href="/plataforma/educacion"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a mis{" "}
          {programa.tipo_nombre ? `${programa.tipo_nombre.toLowerCase()}s` : "programas"}
        </Link>
        <div className="mt-4">
          <ProgramaHeader programa={programa} totalMateriales={c.totalMateriales} />
        </div>
      </div>

      <div className="mt-5">
        <TabsBar tab={tab} onChange={setTab} />
      </div>

      {tab === "actividades" && <ActividadesAlumnoView programaId={programaId} />}
      {tab === "examenes" && <ExamenesView programaId={programaId} />}
      {tab === "comunidad" && <ComentariosView diplomadoId={programaId} />}

      {tab === "clases" && (
        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8">
          <div className="grid gap-6 lg:grid-cols-[340px_1fr] lg:items-start xl:grid-cols-[380px_1fr]">
            {/* ── Columna izquierda: contenido del programa ───────── */}
            <aside className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-20">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Contenido del programa
                </h2>
                {c.materialesLoading && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
                )}
              </div>

              <FiltrosMateriales
                modulos={c.entradas}
                moduloFiltro={c.moduloFiltro}
                onModulo={c.setModuloFiltro}
                tipoFiltro={c.tipoFiltro}
                onTipo={c.setTipoFiltro}
                conteo={c.conteo}
              />

              {c.modulosVisibles.length > 0 && (
                <div className="flex justify-end">
                  <ToggleModulos contraidos={contraidos} onChange={setContraidos} />
                </div>
              )}

              {c.entradas.length === 0 && generalesLista.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 text-slate-400">
                  <BookOpen className="h-7 w-7" />
                  <p className="text-center text-xs">Aún no hay módulos publicados.</p>
                </div>
              ) : sinResultados ? (
                <div className="flex flex-col items-center gap-2 py-10 text-slate-400">
                  <File className="h-7 w-7" />
                  <p className="text-center text-xs">
                    No hay materiales que coincidan con los filtros.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {c.modulosVisibles.map(({ entrada, index, materiales }) => (
                    <ModuloCard
                      key={`${entrada.key}-${contraidos}`}
                      defaultOpen={!contraidos}
                      nombre={entrada.nombre}
                      modulo={entrada.modulo}
                      index={index}
                      materiales={materiales}
                      filtrando={c.filtrandoTipo}
                      programaId={programaId}
                      basePath={basePath}
                      onOpen={abrir}
                      selectedId={selected?.id ?? null}
                    />
                  ))}

                  {generalesLista.length > 0 && (
                    <section className="rounded-xl border border-slate-200 p-3">
                      <h3 className="mb-2 text-xs font-semibold text-slate-900">
                        Recursos generales
                      </h3>
                      <MaterialList
                        materiales={generalesLista}
                        programaId={programaId}
                        onOpen={abrir}
                        selectedId={selected?.id ?? null}
                      />
                    </section>
                  )}
                </div>
              )}
            </aside>

            {/* ── Columna derecha: reproductor + materiales de la clase ── */}
            <div id="reproductor-clase" className="space-y-4 scroll-mt-20">
              {selected ? (
                <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words text-base font-semibold text-slate-900">
                        {selected.original_name}
                      </h2>
                      {selected.description && (
                        <p className="mt-0.5 text-sm text-slate-500">
                          {selected.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      aria-label="Cerrar material"
                      className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <MaterialViewer material={selected} programaId={programaId} />
                </section>
              ) : presentacion ? (
                <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Presentación
                  </p>
                  <MaterialViewer material={presentacion} programaId={programaId} />
                </section>
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-slate-400">
                  <PlayCircle className="h-8 w-8" />
                  <p className="text-sm">
                    Selecciona una clase o material del panel izquierdo.
                  </p>
                </div>
              )}

              {selected && materialesDeEstaClase.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="mb-3 text-sm font-semibold text-slate-900">
                    Materiales de esta clase
                  </h3>
                  <MaterialList
                    materiales={materialesDeEstaClase}
                    programaId={programaId}
                    onOpen={abrir}
                    selectedId={selected?.id ?? null}
                  />
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
