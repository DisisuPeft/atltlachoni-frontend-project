"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useCreateReglaPostventaMutation,
  useDeleteReglaPostventaMutation,
  useGetEtapasPostventaQuery,
  useGetReglasPostventaQuery,
  useUpdateReglaPostventaMutation,
} from "@/redux/features/postventa/postventaApiSlice";
import {
  ReglaPostventa,
  ReglaPostventaForm,
} from "@/redux/features/types/postventa/types";
import { Modal } from "../common/modal";
import { EmptyState, PageHeader, btnPrimary, btnSecondary, inputClass } from "./shared";

const emptyForm: ReglaPostventaForm = {
  nombre: "",
  descripcion: "",
  etapa: null,
  dias_sin_contacto: null,
  titulo_tarea: "",
  activa: true,
};

/**
 * Catálogo de reglas de automatización (solo Administrador). La UI no
 * ejecuta nada: el batch nocturno genera las tareas con origen=regla.
 */
export default function ReglasView() {
  const { data: reglas = [], isLoading } = useGetReglasPostventaQuery();
  const { data: etapas = [] } = useGetEtapasPostventaQuery();
  const [update] = useUpdateReglaPostventaMutation();
  const [remove] = useDeleteReglaPostventaMutation();
  const [editing, setEditing] = useState<ReglaPostventa | "new" | null>(null);

  const toggleActiva = async (r: ReglaPostventa) => {
    try {
      await update({ id: r.id, data: { activa: !r.activa } }).unwrap();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err), "Error");
    }
  };

  const handleDelete = async (r: ReglaPostventa) => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "¿Eliminar regla?",
      text: `"${r.nombre}" dejará de generar tareas. Las tareas ya creadas se conservan.`,
      showCancelButton: true,
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
    });
    if (!isConfirmed) return;
    try {
      await remove(r.id).unwrap();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err), "Error");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reglas de automatización"
        description="Define cuándo se crea una tarea automáticamente. Se evalúan cada noche; no hace falta ejecutarlas desde aquí."
        extra={
          <button type="button" className={btnPrimary} onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nueva regla
          </button>
        }
      />

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
      ) : !reglas.length ? (
        <EmptyState title="No hay reglas configuradas" hint="Crea una para generar tareas de seguimiento automáticamente." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Regla</th>
                <th className="px-4 py-3 font-semibold">Etapa</th>
                <th className="px-4 py-3 font-semibold">Días sin contacto</th>
                <th className="px-4 py-3 font-semibold">Tarea que crea</th>
                <th className="px-4 py-3 font-semibold">Activa</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reglas.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{r.nombre}</p>
                    {r.descripcion && <p className="text-xs text-slate-500">{r.descripcion}</p>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {r.etapa_nombre ?? etapas.find((e) => e.id === r.etapa)?.nombre ?? "Cualquiera"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.dias_sin_contacto ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{r.titulo_tarea}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.activa}
                      aria-label={`Activar ${r.nombre}`}
                      onClick={() => toggleActiva(r)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        r.activa ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          r.activa ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(r)}
                        aria-label={`Editar ${r.nombre}`}
                        className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        aria-label={`Eliminar ${r.nombre}`}
                        className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal show={editing !== null} onClose={() => setEditing(null)} maxWidth="lg">
        {editing !== null && (
          <ReglaForm
            key={editing === "new" ? "new" : editing.id}
            regla={editing === "new" ? null : editing}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}

function ReglaForm({ regla, onClose }: { regla: ReglaPostventa | null; onClose: () => void }) {
  const { data: etapas = [] } = useGetEtapasPostventaQuery();
  const [create, { isLoading: creating }] = useCreateReglaPostventaMutation();
  const [update, { isLoading: updating }] = useUpdateReglaPostventaMutation();
  const [form, setForm] = useState<ReglaPostventaForm>(
    regla
      ? {
          nombre: regla.nombre,
          descripcion: regla.descripcion ?? "",
          etapa: regla.etapa,
          dias_sin_contacto: regla.dias_sin_contacto,
          titulo_tarea: regla.titulo_tarea,
          activa: regla.activa,
        }
      : emptyForm,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (regla) await update({ id: regla.id, data: form }).unwrap();
      else await create(form).unwrap();
      onClose();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, "No se pudo guardar la regla."), "Error");
    }
  };

  const saving = creating || updating;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6">
      <h2 className="text-lg font-semibold text-slate-900">{regla ? "Editar regla" : "Nueva regla"}</h2>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-600">Nombre *</span>
        <input
          required
          className={inputClass}
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-600">Descripción</span>
        <textarea
          rows={2}
          className={inputClass}
          value={form.descripcion ?? ""}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-600">Etapa</span>
          <select
            className={inputClass}
            value={form.etapa ?? ""}
            onChange={(e) => setForm({ ...form, etapa: Number(e.target.value) || null })}
          >
            <option value="">Cualquier etapa</option>
            {etapas.map((et) => (
              <option key={et.id} value={et.id}>
                {et.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
            Días sin contacto
          </span>
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.dias_sin_contacto ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                dias_sin_contacto: e.target.value === "" ? null : Number(e.target.value),
              })
            }
          />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
          Título de la tarea que se crea *
        </span>
        <input
          required
          className={inputClass}
          value={form.titulo_tarea}
          onChange={(e) => setForm({ ...form, titulo_tarea: e.target.value })}
          placeholder="Ej. Llamar: alumno sin contacto"
        />
      </label>
      <label className="inline-flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.activa}
          onChange={(e) => setForm({ ...form, activa: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300"
        />
        Activa
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={btnSecondary} onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className={btnPrimary} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Guardar
        </button>
      </div>
    </form>
  );
}
