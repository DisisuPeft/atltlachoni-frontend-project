"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  useCreateInteraccionPostventaMutation,
  useGetEstadosInteraccionPostventaQuery,
  useGetTiposInteraccionPostventaQuery,
} from "@/redux/features/postventa/postventaApiSlice";
import { InteraccionPostventaForm } from "@/redux/features/types/postventa/types";
import { btnPrimary, btnSecondary, inputClass } from "./shared";

const empty = { tipo: "", estado: "", descripcion: "", duracion: "", telefono: "" };

/**
 * "Registrar interacción". Los catálogos se piden al abrir y quedan en caché
 * (keepUnusedDataFor: 1h). Los campos condicionales se exigen aquí mismo para
 * no depender del 400 del backend.
 */
export default function InteraccionForm({
  cuentaId,
  onDone,
}: {
  cuentaId: number;
  onDone?: () => void;
}) {
  const { data: tipos = [], isLoading: loadingTipos } = useGetTiposInteraccionPostventaQuery();
  const { data: estados = [], isLoading: loadingEstados } =
    useGetEstadosInteraccionPostventaQuery();
  const [crear, { isLoading }] = useCreateInteraccionPostventaMutation();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const tipo = tipos.find((t) => t.id === Number(form.tipo));
  const set = (k: keyof typeof empty) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.tipo) errs.tipo = "Elige el tipo de interacción.";
    if (!form.estado) errs.estado = "Elige el resultado.";
    if (!form.descripcion.trim()) errs.descripcion = "Describe brevemente el contacto.";
    if (tipo?.requiere_duracion && !(Number(form.duracion) > 0))
      errs.duracion = "Este tipo requiere la duración en minutos.";
    if (tipo?.requiere_telefono && !form.telefono.trim())
      errs.telefono = "Este tipo requiere el número marcado.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data: InteraccionPostventaForm = {
      tipo: Number(form.tipo),
      estado: Number(form.estado),
      descripcion: form.descripcion.trim(),
      ...(tipo?.requiere_duracion ? { duracion_minutos: Number(form.duracion) } : {}),
      ...(tipo?.requiere_telefono ? { numero_telefono: form.telefono.trim() } : {}),
    };
    try {
      await crear({ cuenta: cuentaId, data }).unwrap();
      setForm(empty);
      setErrors({});
      onDone?.();
    } catch (err) {
      sweetAlert("error", getApiErrorMessage(err, "No se pudo registrar la interacción."), "Error");
    }
  };

  const loading = loadingTipos || loadingEstados;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tipo" error={errors.tipo}>
          <select className={inputClass} value={form.tipo} onChange={set("tipo")} disabled={loading}>
            <option value="">{loading ? "Cargando…" : "Selecciona…"}</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Resultado" error={errors.estado}>
          <select className={inputClass} value={form.estado} onChange={set("estado")} disabled={loading}>
            <option value="">{loading ? "Cargando…" : "Selecciona…"}</option>
            {estados.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </Field>
        {tipo?.requiere_duracion && (
          <Field label="Duración (minutos)" error={errors.duracion}>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              className={inputClass}
              value={form.duracion}
              onChange={set("duracion")}
            />
          </Field>
        )}
        {tipo?.requiere_telefono && (
          <Field label="Número de teléfono" error={errors.telefono}>
            <input
              type="tel"
              className={inputClass}
              value={form.telefono}
              onChange={set("telefono")}
              placeholder="10 dígitos"
            />
          </Field>
        )}
      </div>
      <Field label="Descripción" error={errors.descripcion}>
        <textarea
          rows={3}
          className={inputClass}
          value={form.descripcion}
          onChange={set("descripcion")}
          placeholder="¿Qué se habló? ¿Qué sigue?"
        />
      </Field>
      <div className="flex justify-end gap-2">
        {onDone && (
          <button type="button" className={btnSecondary} onClick={onDone}>
            Cancelar
          </button>
        )}
        <button type="submit" className={btnPrimary} disabled={isLoading || loading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Registrar
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium uppercase tracking-wide text-slate-600">{label}</span>
      {children}
      {error && <span className="block text-xs text-red-600">{error}</span>}
    </label>
  );
}
