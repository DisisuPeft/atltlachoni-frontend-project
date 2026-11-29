"use client";

import { useMemo, useState } from "react";
import {
  useGetActividadesQuery,
  useCreateActividadMutation,
  useUpdateActividadMutation,
  useDeleteActividadMutation,
} from "@/redux/features/control-escolar/actividadesApiSlice";
import { useRetrieveCampaniasQuery } from "@/redux/features/control-escolar/campaniasApiSlice";
import { useModulosProgramaQuery } from "@/redux/features/control-escolar/programasApiSlice";
import type { Actividad, Campania } from "@/redux/features/types/control-escolar/type";
import { Modal } from "@/app/components/common/modal";
import EntregasModal from "@/app/components/control-escolar/actividades/entregas-modal";
import { DescripcionActividad } from "@/app/utils/plataforma/descripcion-actividad";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import {
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FolderOpen,
  Plus,
  X,
  Clock,
  Users,
  Loader2,
  Trash2,
  Pencil,
  Eye,
} from "lucide-react";

function formatFecha(fecha: string | null) {
  if (!fecha) return null;
  return new Date(fecha).toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Convierte un ISO string a la hora local que espera <input type="datetime-local">.
function toDatetimeLocalValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function ActividadRow({
  actividad,
  onVerEntregas,
  onEdit,
  onDelete,
}: {
  actividad: Actividad;
  onVerEntregas: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const vencida =
    !!actividad.fecha_limite && new Date(actividad.fecha_limite) < new Date();

  return (
    <div className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50">
      <button
        type="button"
        onClick={onVerEntregas}
        className="flex-1 flex items-center gap-3 min-w-0 text-left"
      >
        <ClipboardList className="w-4 h-4 text-[#0056D2] shrink-0" />
        <span className="flex-1 text-sm text-gray-800 truncate min-w-0">
          {actividad.nombre}
        </span>
        {actividad.fecha_limite && (
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
              vencida ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-500"
            }`}
          >
            <Clock className="w-3 h-3" />
            {formatFecha(actividad.fecha_limite)}
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-xs text-gray-400 shrink-0">
          <Users className="w-3.5 h-3.5" />
          {actividad.total_entregas}
        </span>
      </button>

      {confirming ? (
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs text-red-600">¿Eliminar?</span>
          <button
            type="button"
            onClick={onDelete}
            className="text-xs px-2 py-0.5 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Sí
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="text-xs px-2 py-0.5 border border-gray-300 rounded hover:bg-gray-50 text-gray-600"
          >
            No
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            title="Editar actividad"
            className="p-1 text-gray-400 hover:text-[#0056D2] transition-all"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            title="Eliminar actividad"
            className="p-1 text-gray-400 hover:text-red-500 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

interface CrearActividadModalProps {
  show: boolean;
  onClose: () => void;
  programaId: string;
  modulos: { modulo_id: number; modulo_nombre: string }[];
  campanias: Campania[];
  defaultCampania?: number;
  /** Cuando viene presente, el modal edita esta actividad en vez de crear una nueva. */
  actividad?: Actividad | null;
}

function CrearActividadModal({
  show,
  onClose,
  programaId,
  modulos,
  campanias,
  defaultCampania,
  actividad = null,
}: CrearActividadModalProps) {
  const isEditing = !!actividad;
  const [createActividad, { isLoading: creando }] = useCreateActividadMutation();
  const [updateActividad, { isLoading: actualizando }] = useUpdateActividadMutation();
  const isLoading = creando || actualizando;

  const [nombre, setNombre] = useState(actividad?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(actividad?.descripcion ?? "");
  const [modulo, setModulo] = useState<number | undefined>(
    actividad?.modulo ?? undefined,
  );
  const [campania, setCampania] = useState<number | undefined>(
    actividad?.campania ?? defaultCampania,
  );
  const [fechaLimite, setFechaLimite] = useState(
    actividad?.fecha_limite ? toDatetimeLocalValue(actividad.fecha_limite) : "",
  );
  const [permiteTardia, setPermiteTardia] = useState(
    actividad?.permite_entrega_tardia ?? true,
  );
  const [calMax, setCalMax] = useState(
    actividad ? Number(actividad.calificacion_maxima) : 10,
  );
  const [showPreview, setShowPreview] = useState(false);

  const reset = () => {
    setNombre(actividad?.nombre ?? "");
    setDescripcion(actividad?.descripcion ?? "");
    setModulo(actividad?.modulo ?? undefined);
    setCampania(actividad?.campania ?? defaultCampania);
    setFechaLimite(
      actividad?.fecha_limite ? toDatetimeLocalValue(actividad.fecha_limite) : "",
    );
    setPermiteTardia(actividad?.permite_entrega_tardia ?? true);
    setCalMax(actividad ? Number(actividad.calificacion_maxima) : 10);
    setShowPreview(false);
  };

  const handleSubmit = async () => {
    if (!nombre.trim()) {
      sweetAlert("error", "El nombre de la actividad es obligatorio.", "Error");
      return;
    }
    const body = {
      nombre,
      descripcion: descripcion || undefined,
      modulo,
      campania,
      fecha_limite: fechaLimite ? new Date(fechaLimite).toISOString() : undefined,
      permite_entrega_tardia: permiteTardia,
      calificacion_maxima: calMax,
    };
    try {
      if (isEditing && actividad) {
        await updateActividad({ id: actividad.id, ...body }).unwrap();
        sweetAlert("success", "Actividad actualizada.", "Listo");
      } else {
        await createActividad({ ...body, programa: programaId }).unwrap();
        sweetAlert("success", "Actividad creada.", "Listo");
        reset();
      }
      onClose();
    } catch (err) {
      const detail = (err as { data?: { detail?: string } })?.data?.detail;
      sweetAlert(
        "error",
        detail ??
          (isEditing
            ? "No se pudo actualizar la actividad."
            : "No se pudo crear la actividad."),
        "Error",
      );
    }
  };

  const handleClose = () => {
    if (isLoading) return;
    reset();
    onClose();
  };

  return (
    <Modal show={show} onClose={handleClose} closeable={!isLoading} maxWidth="md">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-900">
            {isEditing ? "Editar actividad" : "Nueva actividad"}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Nombre *
          </label>
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: Ensayo final"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium text-gray-700">
              Descripción
            </label>
            {descripcion.trim() && (
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="flex items-center gap-1 text-xs text-[#0056D2] hover:text-[#004BB5]"
              >
                <Eye className="w-3 h-3" />
                {showPreview ? "Ocultar vista previa" : "Vista previa"}
              </button>
            )}
          </div>
          {showPreview ? (
            <DescripcionActividad descripcion={descripcion} />
          ) : (
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Instrucciones para el alumno..."
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Módulo
            </label>
            <select
              value={modulo ?? ""}
              onChange={(e) =>
                setModulo(e.target.value ? Number(e.target.value) : undefined)
              }
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Sin módulo</option>
              {modulos.map((m) => (
                <option key={m.modulo_id} value={m.modulo_id}>
                  {m.modulo_nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Campaña
            </label>
            <select
              value={campania ?? ""}
              onChange={(e) =>
                setCampania(e.target.value ? Number(e.target.value) : undefined)
              }
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Sin campaña</option>
              {campanias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Fecha límite
            </label>
            <input
              type="datetime-local"
              value={fechaLimite}
              onChange={(e) => setFechaLimite(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Calificación máxima
            </label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={calMax}
              onChange={(e) => setCalMax(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={permiteTardia}
            onChange={(e) => setPermiteTardia(e.target.checked)}
            className="rounded border-gray-300"
          />
          Permitir entregas tardías
        </label>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-[#0056D2] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#004BB5] disabled:opacity-50 transition-colors"
        >
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {isEditing ? "Guardar cambios" : "Crear actividad"}
        </button>
      </div>
    </Modal>
  );
}

interface Props {
  programaId: string;
}

export default function ProgramActividadesTab({ programaId }: Props) {
  const [selectedCampania, setSelectedCampania] = useState<number | undefined>();
  const [openStates, setOpenStates] = useState<Record<string, boolean>>({});
  const [showCrear, setShowCrear] = useState(false);
  const [editingActividad, setEditingActividad] = useState<Actividad | null>(null);
  const [verEntregas, setVerEntregas] = useState<Actividad | null>(null);
  const [deleteActividad] = useDeleteActividadMutation();

  const handleDeleteActividad = async (id: number) => {
    try {
      await deleteActividad(id).unwrap();
    } catch (err) {
      const detail = (err as { data?: { detail?: string } })?.data?.detail;
      sweetAlert("error", detail ?? "No se pudo eliminar la actividad.", "Error");
    }
  };

  const { data: campaniasData } = useRetrieveCampaniasQuery({
    pagination: false,
    programa: programaId,
  });
  const campaniasList: Campania[] = campaniasData ?? [];

  const { data: modulos } = useModulosProgramaQuery({
    ref: programaId,
    campania: selectedCampania,
  });

  const { data: actividadesData, isLoading } = useGetActividadesQuery({
    programa: programaId,
    campania: selectedCampania,
  });

  const grupos = useMemo(() => {
    const map = new Map<string, { key: string; label: string; items: Actividad[] }>();
    for (const a of actividadesData ?? []) {
      const key = a.modulo ? String(a.modulo) : "sin-modulo";
      const label = a.modulo_nombre ?? "Sin módulo";
      if (!map.has(key)) map.set(key, { key, label, items: [] });
      map.get(key)!.items.push(a);
    }
    return Array.from(map.values());
  }, [actividadesData]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {campaniasList.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500 font-medium shrink-0">
              Campaña:
            </span>
            <button
              type="button"
              onClick={() => setSelectedCampania(undefined)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors border ${
                selectedCampania === undefined
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-gray-600 border-gray-200 hover:border-indigo-400 hover:text-indigo-600"
              }`}
            >
              Todas
            </button>
            {campaniasList.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCampania(c.id)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors border ${
                  selectedCampania === c.id
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-indigo-400 hover:text-indigo-600"
                }`}
              >
                {c.nombre}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => setShowCrear(true)}
          className="flex items-center gap-1.5 text-xs font-medium text-white bg-[#0056D2] px-3 py-2 rounded-lg hover:bg-[#004BB5] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Nueva actividad
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 text-sm text-gray-400 py-10">
          <Loader2 className="w-4 h-4 animate-spin" />
          Cargando actividades…
        </div>
      ) : grupos.length === 0 ? (
        <div className="text-center py-10 text-sm text-gray-400">
          Sin actividades registradas.
        </div>
      ) : (
        grupos.map((grupo, i) => {
          const isOpen = openStates[grupo.key] ?? i === 0;
          return (
            <div key={grupo.key} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setOpenStates((p) => ({ ...p, [grupo.key]: !isOpen }))
                }
                className="w-full bg-gray-50 px-4 py-2.5 flex items-center gap-2"
              >
                {isOpen ? (
                  <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                )}
                <FolderOpen className="w-4 h-4 text-blue-500 shrink-0" />
                <span className="text-sm font-semibold text-gray-700">
                  {grupo.label}
                </span>
                <span className="text-xs text-gray-400 bg-white border border-gray-200 rounded-full px-2 py-0.5 ml-1">
                  {grupo.items.length}
                </span>
              </button>
              {isOpen && (
                <div className="divide-y divide-gray-100">
                  {grupo.items.map((a) => (
                    <ActividadRow
                      key={a.id}
                      actividad={a}
                      onVerEntregas={() => setVerEntregas(a)}
                      onEdit={() => setEditingActividad(a)}
                      onDelete={() => handleDeleteActividad(a.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}

      <CrearActividadModal
        key={editingActividad?.id ?? "new"}
        show={showCrear || !!editingActividad}
        onClose={() => {
          setShowCrear(false);
          setEditingActividad(null);
        }}
        programaId={programaId}
        modulos={(modulos ?? []).map((m) => ({
          modulo_id: m.modulo_id,
          modulo_nombre: m.modulo_nombre,
        }))}
        campanias={campaniasList}
        defaultCampania={selectedCampania}
        actividad={editingActividad}
      />

      {verEntregas && (
        <EntregasModal
          actividad={verEntregas}
          onClose={() => setVerEntregas(null)}
        />
      )}
    </div>
  );
}
