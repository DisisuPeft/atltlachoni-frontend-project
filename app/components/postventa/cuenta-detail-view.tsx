"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  History,
  ListTodo,
  Loader2,
  MessageSquarePlus,
  MessagesSquare,
  Phone,
  Plus,
  Timer,
} from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useCreateTareaPostventaMutation,
  useGetCuentaPostventaQuery,
  useGetEtapasPostventaQuery,
  useGetHistorialCuentaQuery,
  useGetInteraccionesCuentaQuery,
  useGetTareasCuentaQuery,
  useGetTutoresPostventaQuery,
  useMoverEtapaCuentaMutation,
} from "@/redux/features/postventa/postventaApiSlice";
import InteraccionForm from "./interaccion-form";
import TareaItem from "./tarea-item";
import { TutorQuickSelect } from "./tablero-view";
import {
  BASE,
  DiasSinContactoBadge,
  EmptyState,
  PageHeader,
  btnPrimary,
  btnSecondary,
  fmtDate,
  inputClass,
  initials,
  useModuloHref,
} from "./shared";

type Tab = "interacciones" | "tareas" | "historial";

export default function CuentaDetailView({ id }: { id: number }) {
  const href = useModuloHref();
  const { data: cuenta, isLoading, isError, error } = useGetCuentaPostventaQuery(id);
  const { data: etapas = [] } = useGetEtapasPostventaQuery();
  const { data: tutores = [] } = useGetTutoresPostventaQuery();
  const [moverEtapa, { isLoading: moving }] = useMoverEtapaCuentaMutation();
  const [tab, setTab] = useState<Tab>("interacciones");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }
  if (isError || !cuenta) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-700">
        {getApiErrorMessage(error, "No se encontró la cuenta de postventa.")}
      </div>
    );
  }

  const handleEtapa = async (raw: string) => {
    const etapa = Number(raw);
    if (!etapa || etapa === cuenta.etapa) return;
    try {
      await moverEtapa({ id: cuenta.id, etapa }).unwrap();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, "No se pudo mover la cuenta."), "Error");
    }
  };

  const tabs: { key: Tab; label: string; icon: typeof History }[] = [
    { key: "interacciones", label: "Interacciones", icon: MessagesSquare },
    { key: "tareas", label: "Tareas", icon: ListTodo },
    { key: "historial", label: "Historial", icon: History },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={cuenta.estudiante_nombre ?? `Cuenta #${cuenta.id}`}
        description={[cuenta.programa_nombre, cuenta.campania_nombre].filter(Boolean).join(" · ")}
        back={{ href: href(`${BASE}/tablero`), label: "Volver al tablero" }}
        extra={
          cuenta.estudiante_ref && (
            <Link
              href={`/dashboard/control-escolar/alumnos/${cuenta.estudiante_ref}`}
              className={btnSecondary}
            >
              Ficha del alumno
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )
        }
      />

      {/* Resumen */}
      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
            {initials(cuenta.estudiante_nombre)}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Último contacto</p>
            <p className="text-sm font-medium text-slate-900">
              {fmtDate(cuenta.ultima_interaccion, true)}
            </p>
            <DiasSinContactoBadge dias={cuenta.dias_sin_contacto} />
          </div>
        </div>
        <label className="block space-y-1">
          <span className="text-xs text-slate-400">Etapa</span>
          <div className="flex items-center gap-2">
            <select
              className={inputClass}
              value={cuenta.etapa}
              disabled={moving}
              onChange={(e) => handleEtapa(e.target.value)}
            >
              {!etapas.some((e) => e.id === cuenta.etapa) && (
                <option value={cuenta.etapa}>{cuenta.etapa_nombre ?? `Etapa ${cuenta.etapa}`}</option>
              )}
              {etapas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
            {moving && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
          </div>
        </label>
        <div className="space-y-1">
          <span className="block text-xs text-slate-400">Tutor</span>
          <TutorQuickSelect cuentas={[cuenta.id]} value={cuenta.tutor} tutores={tutores} />
        </div>
        <div className="space-y-1">
          <span className="block text-xs text-slate-400">En la etapa desde</span>
          <p className="text-sm font-medium text-slate-900">{fmtDate(cuenta.fecha_ingreso_etapa)}</p>
          {cuenta.instituto_nombre && (
            <p className="text-xs text-slate-500">{cuenta.instituto_nombre}</p>
          )}
        </div>
      </section>

      {/* Tabs */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div role="tablist" className="flex border-b border-slate-100">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-sm font-medium transition-colors ${
                tab === key
                  ? "border-sky-700 text-sky-800"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {tab === "interacciones" && <InteraccionesTab cuentaId={cuenta.id} />}
          {tab === "tareas" && <TareasTab cuentaId={cuenta.id} />}
          {tab === "historial" && <HistorialTab cuentaId={cuenta.id} />}
        </div>
      </section>
    </div>
  );
}

// ── Interacciones ────────────────────────────────────────────────────

function InteraccionesTab({ cuentaId }: { cuentaId: number }) {
  const { data = [], isLoading } = useGetInteraccionesCuentaQuery(cuentaId);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-5">
      {open ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <InteraccionForm cuentaId={cuentaId} onDone={() => setOpen(false)} />
        </div>
      ) : (
        <button type="button" className={btnPrimary} onClick={() => setOpen(true)}>
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          Registrar interacción
        </button>
      )}

      {isLoading ? (
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
      ) : !data.length ? (
        <EmptyState title="Aún no hay interacciones" hint="Registra el primer contacto con el alumno." />
      ) : (
        <ol className="space-y-3">
          {data.map((i) => (
            <li key={i.id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {i.tipo_nombre ?? `Tipo ${i.tipo}`}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {i.estado_nombre ?? `Estado ${i.estado}`}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {fmtDate(i.fecha ?? i.created_at, true)}
                  {i.usuario_nombre ? ` · ${i.usuario_nombre}` : ""}
                </span>
              </div>
              {i.descripcion && <p className="mt-2 text-sm text-slate-600">{i.descripcion}</p>}
              {(i.duracion_minutos || i.numero_telefono) && (
                <div className="mt-2 flex gap-4 text-xs text-slate-500">
                  {i.duracion_minutos ? (
                    <span className="inline-flex items-center gap-1">
                      <Timer className="h-3 w-3" /> {i.duracion_minutos} min
                    </span>
                  ) : null}
                  {i.numero_telefono && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {i.numero_telefono}
                    </span>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// ── Tareas ───────────────────────────────────────────────────────────

function TareasTab({ cuentaId }: { cuentaId: number }) {
  const { data = [], isLoading } = useGetTareasCuentaQuery(cuentaId);
  const [crear, { isLoading: creating }] = useCreateTareaPostventaMutation();
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");

  const pendientes = data.filter((t) => t.estado === "pendiente");
  const cerradas = data.filter((t) => t.estado !== "pendiente");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    try {
      await crear({
        cuenta: cuentaId,
        titulo: titulo.trim(),
        ...(fecha ? { fecha_vencimiento: fecha } : {}),
      }).unwrap();
      setTitulo("");
      setFecha("");
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, "No se pudo crear la tarea."), "Error");
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleCreate} className="flex flex-col gap-2 sm:flex-row">
        <input
          className={inputClass}
          placeholder="Nueva tarea (ej. Llamar para confirmar documentos)"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          aria-label="Título de la tarea"
        />
        <input
          type="date"
          className={`${inputClass} sm:w-44`}
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          aria-label="Fecha de vencimiento"
        />
        <button type="submit" className={btnPrimary} disabled={creating || !titulo.trim()}>
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Agregar
        </button>
      </form>

      {isLoading ? (
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
      ) : !data.length ? (
        <EmptyState title="Sin tareas para esta cuenta" />
      ) : (
        <>
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {pendientes.length ? (
              pendientes.map((t) => <TareaItem key={t.id} tarea={t} />)
            ) : (
              <li className="px-4 py-3 text-sm text-slate-500">Nada pendiente.</li>
            )}
          </ul>
          {cerradas.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-slate-500 hover:text-slate-800">
                {cerradas.length} cerrada{cerradas.length === 1 ? "" : "s"}
              </summary>
              <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
                {cerradas.map((t) => (
                  <TareaItem key={t.id} tarea={t} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}

// ── Historial ────────────────────────────────────────────────────────

function HistorialTab({ cuentaId }: { cuentaId: number }) {
  const { data = [], isLoading } = useGetHistorialCuentaQuery(cuentaId);

  if (isLoading) return <div className="h-24 animate-pulse rounded-lg bg-slate-100" />;
  if (!data.length) return <EmptyState title="Sin movimientos de etapa" />;

  return (
    <ol className="relative space-y-4 border-l border-slate-200 pl-5">
      {data.map((h) => (
        <li key={h.id} className="relative">
          <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-sky-600" />
          <p className="text-sm text-slate-900">
            {h.etapa_anterior_nombre ? (
              <>
                <span className="text-slate-500">{h.etapa_anterior_nombre}</span>
                <ArrowRight className="mx-1.5 inline h-3.5 w-3.5 text-slate-400" />
              </>
            ) : (
              <span className="text-slate-500">Inicio · </span>
            )}
            <span className="font-medium">{h.etapa_nueva_nombre ?? `Etapa ${h.etapa_nueva}`}</span>
          </p>
          <p className="text-xs text-slate-400">
            {fmtDate(h.fecha, true)}
            {h.usuario_nombre ? ` · ${h.usuario_nombre}` : ""}
          </p>
          {h.comentario && <p className="mt-1 text-sm text-slate-600">{h.comentario}</p>}
        </li>
      ))}
    </ol>
  );
}
