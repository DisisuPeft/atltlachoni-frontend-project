"use client";

import { useState } from "react";
import {
  useGetExamenesQuery,
  useGetExamenDetalleQuery,
  useGetTiposExamenQuery,
  useGetTiposPreguntasQuery,
  useCreateExamenMutation,
  useUpdateExamenMutation,
  useDeleteExamenMutation,
  useCreatePreguntaMutation,
  useUpdatePreguntaMutation,
  useDeletePreguntaMutation,
  useCreateOpcionMutation,
  useUpdateOpcionMutation,
  useDeleteOpcionMutation,
  useGetRespuestasPendientesQuery,
  useCalificarRespuestaAbiertaMutation,
  useGetResultadosExamenQuery,
} from "@/redux/features/control-escolar/evaluacionesApiSlice";
import { useDescargarExamenPdfMutation } from "@/redux/features/control-escolar/examenesEstudianteApiSlice";
import type {
  Examen,
  // ExamenDetalle,
  Pregunta,
  OpcionAdmin,
  TipoExamen,
  TipoPregunta,
  RespuestaPendiente,
} from "@/redux/features/types/control-escolar/type";
import { useAppDispatch } from "@/redux/hooks";
import { setAlert } from "@/redux/features/alert/alertSlice";
import { openOrDownloadBlob } from "@/lib/download-blob";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  FileDown,
  FileQuestion,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface Props {
  programaNumericId: number;
  campaniaId?: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const LETRAS = ["A", "B", "C", "D", "E"];

// Tipo de pregunta "respuesta abierta": no lleva opciones y siempre se califica a mano.
const TIPO_ABIERTA_ID = 2;

/**
 * Normaliza la respuesta del API. Algunas respuestas antiguas pueden usar
 * 0/1 o exponer el campo con un nombre alternativo.
 */
function opcionEsCorrecta(opcion: OpcionAdmin): boolean {
  const raw: unknown = (opcion as OpcionAdmin & {
    correcta?: unknown;
    es_correcta?: unknown;
    correct?: unknown;
  }).is_correct ?? (opcion as OpcionAdmin & { correcta?: unknown }).correcta
    ?? (opcion as OpcionAdmin & { es_correcta?: unknown }).es_correcta
    ?? (opcion as OpcionAdmin & { correct?: unknown }).correct;

  if (typeof raw === "string") return ["true", "1", "si", "sí", "yes"].includes(raw.trim().toLowerCase());
  return raw === true || raw === 1;
}

// ── Validación de captura (opción múltiple) ──────────────────────────────────
// El alumno elige una sola opción (radio), así que una pregunta de opción
// múltiple bien capturada tiene al menos 2 opciones y exactamente 1 correcta.

type EstadoCaptura = { nivel: "ok" | "warn" | "error"; texto: string };

function estadoCaptura(pregunta: Pregunta): EstadoCaptura | null {
  if (pregunta.tipo_obj?.id === TIPO_ABIERTA_ID) return null;
  const correctas = pregunta.opciones.filter(opcionEsCorrecta);
  if (pregunta.opciones.length < 2)
    return {
      nivel: "error",
      texto:
        pregunta.opciones.length === 0
          ? "Sin opciones capturadas"
          : "Agrega al menos 2 opciones",
    };
  if (correctas.length === 0)
    return pregunta.calificacion_manual
      ? { nivel: "warn", texto: "Sin respuesta correcta marcada" }
      : { nivel: "error", texto: "Marca la respuesta correcta" };
  if (correctas.length > 1)
    return {
      nivel: "warn",
      texto: `${correctas.length} opciones marcadas como correctas`,
    };
  const c = correctas[0];
  return {
    nivel: "ok",
    texto: `Correcta: ${c.letra ? `${c.letra}. ` : ""}${c.text}`,
  };
}

const ESTADO_STYLES: Record<EstadoCaptura["nivel"], string> = {
  ok: "bg-green-50 text-green-700 ring-green-200",
  warn: "bg-amber-50 text-amber-700 ring-amber-200",
  error: "bg-red-50 text-red-700 ring-red-200",
};

function EstadoCapturaBadge({ estado }: { estado: EstadoCaptura }) {
  const Icon = estado.nivel === "ok" ? CheckCircle2 : AlertTriangle;
  return (
    <span
      className={`inline-flex max-w-[220px] items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${ESTADO_STYLES[estado.nivel]}`}
      title={estado.texto}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span className="truncate">{estado.texto}</span>
    </span>
  );
}

function CalificacionManualCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      className="flex items-center gap-1 text-xs text-gray-600 shrink-0 cursor-pointer"
      title="Aunque tenga opciones, no se autocalifica: queda pendiente hasta que un docente la califique."
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-amber-600"
      />
      Calificación manual
    </label>
  );
}

function LetraBadge({ letra }: { letra: string | null }) {
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-bold text-gray-600 shrink-0">
      {letra ?? "–"}
    </span>
  );
}

// ── Inline confirm-delete button ───────────────────────────────────────────────

function DeleteButton({
  onConfirm,
  size = "sm",
}: {
  onConfirm: () => void;
  size?: "sm" | "xs";
}) {
  const [confirming, setConfirming] = useState(false);
  const cls = size === "xs" ? "text-xs px-1.5 py-0.5" : "text-xs px-2 py-1";
  if (confirming)
    return (
      <span className="flex items-center gap-1">
        <span className="text-xs text-red-600">¿Eliminar?</span>
        <button
          type="button"
          onClick={onConfirm}
          className={`${cls} bg-red-600 text-white rounded hover:bg-red-700`}
        >
          Sí
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className={`${cls} border border-gray-300 text-gray-500 rounded hover:bg-gray-50`}
        >
          No
        </button>
      </span>
    );
  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="text-gray-400 hover:text-red-500 transition-colors"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}

// ── Opcion row ────────────────────────────────────────────────────────────────

function OpcionRow({
  opcion,
  onDeleted,
  onMoveUp,
  onMoveDown,
  moving = false,
}: {
  opcion: OpcionAdmin;
  onDeleted: () => void;
  /** `undefined` cuando ya es la primera opción. */
  onMoveUp?: () => void;
  /** `undefined` cuando ya es la última opción. */
  onMoveDown?: () => void;
  moving?: boolean;
}) {
  const dispatch = useAppDispatch();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(opcion.text);
  // Normalizar el valor evita que el checkbox pase de no controlado a controlado
  // si el backend omite temporalmente `is_correct`.
  const [isCorrect, setIsCorrect] = useState(opcionEsCorrecta(opcion));

  const [updateOpcion, { isLoading: saving }] = useUpdateOpcionMutation();
  const [deleteOpcion] = useDeleteOpcionMutation();

  const startEditing = () => {
    // Partir siempre de lo que hay guardado, no de una edición anterior.
    setText(opcion.text);
    setIsCorrect(opcionEsCorrecta(opcion));
    setEditing(true);
  };

  const handleSave = async () => {
    try {
      const guardada = await updateOpcion({
        id: opcion.id,
        text,
        is_correct: isCorrect,
      }).unwrap();
      setEditing(false);
      // Confirmar contra lo que devolvió el backend, no contra lo enviado.
      if (opcionEsCorrecta(guardada) !== isCorrect) {
        dispatch(
          setAlert({
            type: "error",
            message: "La opción se guardó, pero el servidor no registró el cambio de \"Correcta\".",
          }),
        );
      } else {
        dispatch(
          setAlert({
            type: "success",
            message: isCorrect
              ? "Opción guardada como respuesta correcta."
              : "Opción guardada.",
          }),
        );
      }
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al guardar la opción" }),
      );
    }
  };

  const handleDelete = async () => {
    try {
      await deleteOpcion(opcion.id).unwrap();
      onDeleted();
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al eliminar la opción" }),
      );
    }
  };

  if (editing)
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border-b border-gray-100">
        <LetraBadge letra={opcion.letra} />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 text-sm px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
          autoFocus
        />
        <label className="flex items-center gap-1 text-xs text-gray-600 shrink-0 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(isCorrect)}
            onChange={(e) => setIsCorrect(e.target.checked)}
            aria-label={isCorrect ? "Esta opción ya está marcada como correcta" : "Marcar opción como correcta"}
            className="accent-green-600"
          />
          {isCorrect ? "Correcta ✓" : "Marcar como correcta"}
        </label>
        {isCorrect && (
          <span className="text-[11px] font-medium text-green-700 whitespace-nowrap">
            Ya está marcada
          </span>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="text-blue-600 hover:text-blue-700"
        >
          {saving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 border-b last:border-b-0 border-gray-100 group ${opcionEsCorrecta(opcion) ? "bg-green-50" : ""}`}
    >
      <span className="flex flex-col shrink-0 -my-1">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={!onMoveUp || moving}
          aria-label="Subir opción"
          title="Subir"
          className="text-gray-400 hover:text-blue-600 disabled:opacity-25 disabled:hover:text-gray-400"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={!onMoveDown || moving}
          aria-label="Bajar opción"
          title="Bajar"
          className="text-gray-400 hover:text-blue-600 disabled:opacity-25 disabled:hover:text-gray-400"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </span>
      <LetraBadge letra={opcion.letra} />
      <span
        className={`flex-1 text-sm ${opcionEsCorrecta(opcion) ? "text-green-700 font-medium" : "text-gray-700"}`}
      >
        {opcion.text}
      </span>
      {opcionEsCorrecta(opcion) && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 shrink-0">
          <Check className="w-3.5 h-3.5" />
          Correcta
        </span>
      )}
      <span className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          type="button"
          onClick={startEditing}
          className="text-gray-400 hover:text-blue-500 transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <DeleteButton onConfirm={handleDelete} size="xs" />
      </span>
    </div>
  );
}

// ── Add opcion form ────────────────────────────────────────────────────────────

function AddOpcionForm({
  preguntaId,
  orden,
  posicion,
  onDone,
}: {
  preguntaId: number;
  /** Valor de `orden` a guardar: siempre después de la última opción. */
  orden: number;
  /** Lugar visual (0-based) de la nueva opción, para sugerir la letra. */
  posicion: number;
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  const [text, setText] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [letra, setLetra] = useState(LETRAS[posicion] ?? "");
  const [createOpcion, { isLoading }] = useCreateOpcionMutation();

  const handleSubmit = async () => {
    if (!text.trim()) return;
    try {
      await createOpcion({
        pregunta: preguntaId,
        text: text.trim(),
        is_correct: isCorrect,
        letra: letra || null,
        orden,
      }).unwrap();
      dispatch(
        setAlert({
          type: "success",
          message: isCorrect
            ? "Opción agregada como respuesta correcta."
            : "Opción agregada.",
        }),
      );
      onDone();
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al crear la opción" }),
      );
    }
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border-t border-gray-200">
      <select
        value={letra}
        onChange={(e) => setLetra(e.target.value)}
        className="w-14 text-xs px-1.5 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="">–</option>
        {LETRAS.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Texto de la opción"
        className="flex-1 text-sm px-2 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
        autoFocus
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />
      <label className="flex items-center gap-1 text-xs text-gray-600 shrink-0 cursor-pointer">
        <input
          type="checkbox"
          checked={isCorrect}
          onChange={(e) => setIsCorrect(e.target.checked)}
          className="accent-green-600"
        />
        Correcta
      </label>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isLoading || !text.trim()}
        className="text-blue-600 hover:text-blue-700 disabled:opacity-40"
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Check className="w-3.5 h-3.5" />
        )}
      </button>
      <button
        type="button"
        onClick={onDone}
        className="text-gray-400 hover:text-gray-600"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// ── Pregunta card ─────────────────────────────────────────────────────────────

function PreguntaCard({
  pregunta,
  index,
  tiposPreguntas,
}: {
  pregunta: Pregunta;
  index: number;
  tiposPreguntas: TipoPregunta[];
}) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [editingEnunciado, setEditingEnunciado] = useState(false);
  const [enunciado, setEnunciado] = useState(pregunta.enunciado);
  const [tipo, setTipo] = useState<number | "">(pregunta.tipo_obj?.id ?? "");
  const [puntajeMaximo, setPuntajeMaximo] = useState(pregunta.puntaje_maximo ?? "1");
  const [calificacionManual, setCalificacionManual] = useState(
    pregunta.calificacion_manual ?? false,
  );
  const [addingOpcion, setAddingOpcion] = useState(false);

  const [updatePregunta, { isLoading: saving }] = useUpdatePreguntaMutation();
  const [deletePregunta] = useDeletePreguntaMutation();
  const [updateOpcion] = useUpdateOpcionMutation();
  const [moviendo, setMoviendo] = useState(false);
  const estado = estadoCaptura(pregunta);

  // Mostrar según `orden` (desempate por id para que sea estable).
  const opciones = [...pregunta.opciones].sort(
    (a, b) => a.orden - b.orden || a.id - b.id,
  );
  const siguienteOrden =
    opciones.length > 0 ? Math.max(...opciones.map((o) => o.orden)) + 1 : 0;

  const moverOpcion = async (index: number, delta: -1 | 1) => {
    const destino = index + delta;
    if (destino < 0 || destino >= opciones.length) return;
    const nuevas = [...opciones];
    [nuevas[index], nuevas[destino]] = [nuevas[destino], nuevas[index]];

    // Renumerar 0..n-1 (corrige `orden` repetidos) y, si las opciones usan
    // letras, que la letra siga a la posición (A = primera).
    const usaLetras = opciones.every((o) => !!o.letra);
    const cambios = nuevas
      .map((o, i) => ({
        id: o.id,
        orden: i,
        letra: usaLetras ? (LETRAS[i] ?? o.letra) : o.letra,
        antes: o,
      }))
      .filter(({ orden, letra, antes }) => antes.orden !== orden || antes.letra !== letra);

    if (cambios.length === 0) return;
    setMoviendo(true);
    try {
      await Promise.all(
        cambios.map(({ id, orden, letra }) =>
          updateOpcion({ id, orden, ...(usaLetras ? { letra } : {}) }).unwrap(),
        ),
      );
    } catch {
      dispatch(
        setAlert({
          type: "error",
          message: "No se pudo guardar el nuevo orden de las opciones.",
        }),
      );
    } finally {
      setMoviendo(false);
    }
  };

  const handleSave = async () => {
    try {
      await updatePregunta({
        id: pregunta.id,
        enunciado,
        ...(tipo !== "" ? { tipo: Number(tipo) } : {}),
        puntaje_maximo: Number(puntajeMaximo),
        calificacion_manual: tipo !== TIPO_ABIERTA_ID && calificacionManual,
      }).unwrap();
      setEditingEnunciado(false);
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al guardar la pregunta" }),
      );
    }
  };

  const handleDelete = async () => {
    try {
      await deletePregunta(pregunta.id).unwrap();
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al eliminar la pregunta" }),
      );
    }
  };

  const toggleOpen = () => setOpen((v) => !v);
  const handleHeaderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleOpen();
    }
  };
  // Los controles internos (editar, eliminar, el propio chevron) ya tienen su
  // propia acción; evitan que el click también alterne la tarjeta completa.
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Header: toda la fila es clicable para abrir/cerrar, no solo la flecha. */}
      <div
        className={`flex items-start gap-2 px-4 py-3 bg-white group transition-colors ${
          editingEnunciado ? "" : "cursor-pointer hover:bg-gray-50"
        }`}
        onClick={editingEnunciado ? undefined : toggleOpen}
        onKeyDown={editingEnunciado ? undefined : handleHeaderKeyDown}
        role={editingEnunciado ? undefined : "button"}
        tabIndex={editingEnunciado ? undefined : 0}
        aria-expanded={editingEnunciado ? undefined : open}
      >
        <span className="text-xs font-bold text-gray-400 mt-0.5 shrink-0 w-5">
          {index + 1}.
        </span>

        {editingEnunciado ? (
          <div className="flex-1 flex flex-col gap-2">
            <textarea
              value={enunciado}
              onChange={(e) => setEnunciado(e.target.value)}
              rows={2}
              className="text-sm w-full px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
              autoFocus
            />
            <div className="flex items-center gap-2">
              <select
                value={tipo}
                onChange={(e) =>
                  setTipo(e.target.value === "" ? "" : Number(e.target.value))
                }
                className="text-xs px-2 py-1 border border-gray-300 rounded"
              >
                <option value="">Tipo de pregunta</option>
                {tiposPreguntas.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                step="0.1"
                value={puntajeMaximo}
                onChange={(e) => setPuntajeMaximo(e.target.value)}
                aria-label="Puntaje máximo"
                className="w-24 text-xs px-2 py-1 border border-gray-300 rounded"
              />
              {tipo !== TIPO_ABIERTA_ID && (
                <CalificacionManualCheckbox
                  checked={calificacionManual}
                  onChange={setCalificacionManual}
                />
              )}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Check className="w-3 h-3" />
                )}
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setEditingEnunciado(false)}
                className="text-xs px-2 py-1 border border-gray-300 rounded text-gray-500 hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <span
            className={`flex-1 text-sm text-gray-800 leading-snug ${
              open ? "" : "line-clamp-2"
            }`}
          >
            {pregunta.enunciado}
          </span>
        )}

        <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
          {pregunta.tipo_obj && (
            <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full font-medium">
              {pregunta.tipo_obj.name}
            </span>
          )}
          {pregunta.calificacion_manual && (
            <span
              className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium"
              title="No se autocalifica: requiere revisión de un docente."
            >
              Manual
            </span>
          )}
          {estado && <EstadoCapturaBadge estado={estado} />}
          <span className="text-xs text-gray-400">
            {pregunta.puntaje_maximo} pts.
          </span>
          {!editingEnunciado && (
            <span className="flex items-center gap-1.5" onClick={stop}>
              <button
                type="button"
                onClick={() => setEditingEnunciado(true)}
                className="text-gray-400 hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <DeleteButton onConfirm={handleDelete} size="xs" />
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleOpen();
            }}
            className="text-gray-400 hover:text-gray-600 ml-0.5"
          >
            {open ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Las preguntas abiertas no deben tener opciones. */}
      {open && (
        <div className="border-t border-gray-100">
          {pregunta.tipo_obj?.id === TIPO_ABIERTA_ID ? (
            <p className="px-4 py-3 text-xs text-gray-400">Respuesta abierta: el alumno responderá con texto libre.</p>
          ) : (
            <>
          {pregunta.opciones.length === 0 && !addingOpcion && (
            <p className="text-xs text-gray-400 px-4 py-3">Sin opciones aún.</p>
          )}
          {estado && estado.nivel !== "ok" && pregunta.opciones.length > 0 && (
            <p
              className={`flex items-start gap-1.5 px-4 py-2 text-xs ${estado.nivel === "error" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {estado.texto}.{" "}
              {pregunta.opciones.length < 2
                ? "Una pregunta de opción múltiple necesita varias opciones para elegir."
                : estado.nivel === "error"
                  ? "Edita la opción correcta (ícono de lápiz) y activa la casilla \"Correcta\"; sin ella, la pregunta se calificará como incorrecta."
                : pregunta.opciones.filter(opcionEsCorrecta).length > 1
                    ? "El alumno solo puede elegir una opción; deja marcada solo la correcta."
                    : "Como se califica manualmente no es obligatorio, pero ayuda al revisar."}
            </p>
          )}
          {opciones.map((op, i) => (
            <OpcionRow
              key={op.id}
              opcion={op}
              onDeleted={() => {}}
              onMoveUp={i > 0 ? () => moverOpcion(i, -1) : undefined}
              onMoveDown={
                i < opciones.length - 1 ? () => moverOpcion(i, 1) : undefined
              }
              moving={moviendo}
            />
          ))}
          {addingOpcion ? (
            <AddOpcionForm
              preguntaId={pregunta.id}
              orden={siguienteOrden}
              posicion={opciones.length}
              onDone={() => setAddingOpcion(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingOpcion(true)}
              className="flex items-center gap-1.5 w-full px-4 py-2 text-xs text-blue-600 hover:bg-blue-50 transition-colors border-t border-gray-100"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar opción
            </button>
          )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Add pregunta form ──────────────────────────────────────────────────────────

function AddPreguntaForm({
  examenId,
  tiposPreguntas,
  onDone,
}: {
  examenId: number;
  tiposPreguntas: TipoPregunta[];
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  const [enunciado, setEnunciado] = useState("");
  const [tipo, setTipo] = useState<number | "">("");
  const [puntajeMaximo, setPuntajeMaximo] = useState("1");
  const [calificacionManual, setCalificacionManual] = useState(false);
  const [createPregunta, { isLoading }] = useCreatePreguntaMutation();

  const handleSubmit = async () => {
    if (!enunciado.trim() || tipo === "") return;
    try {
      await createPregunta({
        examen: examenId,
        enunciado: enunciado.trim(),
        tipo: Number(tipo),
        puntaje_maximo: Number(puntajeMaximo),
        calificacion_manual: tipo !== TIPO_ABIERTA_ID && calificacionManual,
      }).unwrap();
      setEnunciado("");
      setTipo("");
      setCalificacionManual(false);
      onDone();
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al crear la pregunta" }),
      );
    }
  };

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
      <p className="text-xs font-semibold text-blue-700">Nueva pregunta</p>
      <textarea
        value={enunciado}
        onChange={(e) => setEnunciado(e.target.value)}
        rows={2}
        placeholder="Escribe el enunciado de la pregunta…"
        className="w-full text-sm px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"
        autoFocus
      />
      <div className="flex items-center gap-2">
        <select
          value={tipo}
          onChange={(e) =>
            setTipo(e.target.value === "" ? "" : Number(e.target.value))
          }
          className="flex-1 text-sm px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Tipo de pregunta *</option>
          {tiposPreguntas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          step="0.1"
          value={puntajeMaximo}
          onChange={(e) => setPuntajeMaximo(e.target.value)}
          aria-label="Puntaje máximo"
          placeholder="Puntos"
          className="w-24 text-sm px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        {tipo !== "" && tipo !== TIPO_ABIERTA_ID && (
          <CalificacionManualCheckbox
            checked={calificacionManual}
            onChange={setCalificacionManual}
          />
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading || !enunciado.trim() || tipo === ""}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Agregar"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="px-3 py-2 border border-gray-300 text-gray-500 text-sm rounded-lg hover:bg-gray-50"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function RespuestaPendienteRow({
  respuesta,
  examenId,
  maximo,
  opcionesPorId,
}: {
  respuesta: RespuestaPendiente;
  examenId: number;
  maximo: number | null;
  opcionesPorId: Map<number, OpcionAdmin>;
}) {
  const opcionElegida =
    respuesta.opcion_elegida != null
      ? opcionesPorId.get(respuesta.opcion_elegida)
      : undefined;

  const dispatch = useAppDispatch();
  const [calificacion, setCalificacion] = useState("");
  const [calificar, { isLoading }] = useCalificarRespuestaAbiertaMutation();

  const handleCalificar = async () => {
    const value = Number(calificacion);
    if (Number.isNaN(value) || value < 0 || (maximo != null && value > maximo)) {
      dispatch(setAlert({ type: "error", message: maximo != null ? `La calificación debe estar entre 0 y ${maximo}.` : "Ingresa una calificación válida." }));
      return;
    }
    try {
      await calificar({ id: respuesta.id, examen: examenId, calificacion: value }).unwrap();
      dispatch(setAlert({ type: "success", message: "Respuesta calificada." }));
    } catch (err) {
      const detail = (err as { data?: { detail?: string } })?.data?.detail;
      dispatch(setAlert({ type: "error", message: detail ?? "No se pudo guardar la calificación." }));
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      {maximo != null && (
        <div className="mb-2 flex justify-end text-xs text-gray-500">
          <span>Máximo: {maximo} pts.</span>
        </div>
      )}
      <p className="text-sm font-medium text-gray-800">{respuesta.pregunta_enunciado}</p>
      {respuesta.opcion_elegida != null ? (
        <div className="mt-2 flex items-center gap-2 rounded-md bg-gray-50 p-3 text-sm text-gray-700">
          <span className="text-xs text-gray-500 shrink-0">Opción elegida:</span>
          {opcionElegida ? (
            <>
              <LetraBadge letra={opcionElegida.letra} />
              <span className="flex-1">{opcionElegida.text}</span>
              <span
                className={`text-xs font-medium ${opcionElegida.is_correct ? "text-green-700" : "text-red-600"}`}
              >
                {opcionElegida.is_correct ? "Marcada como correcta" : "No marcada como correcta"}
              </span>
            </>
          ) : (
            <span className="text-gray-500">#{respuesta.opcion_elegida}</span>
          )}
        </div>
      ) : (
        <p className="mt-2 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm text-gray-700">{respuesta.respuesta_texto}</p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <input
          type="number"
          min="0"
          max={maximo ?? undefined}
          step="0.1"
          value={calificacion}
          onChange={(e) => setCalificacion(e.target.value)}
          placeholder={maximo != null ? `0 - ${maximo}` : "Calificación"}
          className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={handleCalificar}
          disabled={isLoading || calificacion === ""}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40"
        >
          {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Guardar calificación
        </button>
      </div>
    </div>
  );
}

function AlumnoPendienteCard({
  estudianteNombre,
  respuestas,
  examenId,
  maximoPorEnunciado,
  opcionesPorId,
}: {
  estudianteNombre: string;
  respuestas: RespuestaPendiente[];
  examenId: number;
  maximoPorEnunciado: Map<string, number | null>;
  opcionesPorId: Map<number, OpcionAdmin>;
}) {
  const [open, setOpen] = useState(false);
  const pendientes = respuestas.filter((r) => !r.esta_calificada).length;

  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-gray-50"
      >
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
        )}
        <span className="text-sm font-semibold text-gray-800">{estudianteNombre}</span>
        <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
          {pendientes} por calificar
        </span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-gray-100 bg-gray-50/50 p-3">
          {respuestas.map((respuesta) => (
            <RespuestaPendienteRow
              key={respuesta.id}
              respuesta={respuesta}
              examenId={examenId}
              maximo={maximoPorEnunciado.get(respuesta.pregunta_enunciado) ?? null}
              opcionesPorId={opcionesPorId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function RespuestasPendientesPanel({ examenId, preguntas }: { examenId: number; preguntas: Pregunta[] }) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetRespuestasPendientesQuery({ examen: examenId, pendientes: 1, page });
  // RespuestaPendiente solo trae el enunciado de la pregunta, no su id, así que
  // si dos preguntas comparten el mismo texto no podemos saber a cuál corresponde
  // una respuesta. En ese caso dejamos el máximo como null (sin validación de
  // límite superior en el cliente) en vez de usar el de la última pregunta que
  // coincida, que podría ser el incorrecto.
  const maximosPorEnunciado = new Map<string, number[]>();
  for (const p of preguntas) {
    const lista = maximosPorEnunciado.get(p.enunciado) ?? [];
    lista.push(Number(p.puntaje_maximo));
    maximosPorEnunciado.set(p.enunciado, lista);
  }
  const maximoPorEnunciado = new Map<string, number | null>(
    Array.from(maximosPorEnunciado.entries()).map(([enunciado, valores]) => {
      const unicos = new Set(valores);
      return [enunciado, unicos.size === 1 ? valores[0] : null];
    }),
  );
  const opcionesPorId = new Map(preguntas.flatMap((p) => p.opciones.map((o) => [o.id, o] as const)));

  const grupos: { estudiante: string; respuestas: RespuestaPendiente[] }[] = [];
  for (const respuesta of data?.results ?? []) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.estudiante === respuesta.estudiante_nombre) {
      ultimo.respuestas.push(respuesta);
    } else {
      grupos.push({ estudiante: respuesta.estudiante_nombre, respuestas: [respuesta] });
    }
  }

  return (
    <div className="border-t border-gray-100 bg-amber-50/40 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Clock className="h-4 w-4 text-amber-600" />
        <span className="text-sm font-semibold text-gray-800">Respuestas pendientes de revisión</span>
        {!isLoading && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">{data?.count ?? 0}</span>}
      </div>
      {isLoading ? (
        <div className="flex items-center gap-2 py-3 text-xs text-gray-400"><Loader2 className="h-4 w-4 animate-spin" />Cargando respuestas…</div>
      ) : grupos.length ? (
        <div className="space-y-2">
          {grupos.map((grupo) => (
            <AlumnoPendienteCard
              key={grupo.estudiante}
              estudianteNombre={grupo.estudiante}
              respuestas={grupo.respuestas}
              examenId={examenId}
              maximoPorEnunciado={maximoPorEnunciado}
              opcionesPorId={opcionesPorId}
            />
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">No hay respuestas pendientes de revisión.</p>
      )}
      {!isLoading && (data?.previous || data?.next) && (
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" disabled={!data.previous} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 disabled:opacity-40">Anterior</button>
          <button type="button" disabled={!data.next} onClick={() => setPage((current) => current + 1)} className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 disabled:opacity-40">Siguiente</button>
        </div>
      )}
    </div>
  );
}

// ── Resultados del examen (por alumno) ──────────────────────────────────────

function DescargarResultadoPdfButton({
  examenId,
  estudianteId,
  intento,
  pendiente,
}: {
  examenId: number;
  estudianteId: number;
  intento: number;
  pendiente: boolean;
}) {
  const [descargar, { isLoading }] = useDescargarExamenPdfMutation();
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setError(null);
    try {
      const blob = await descargar({
        id: examenId,
        estudiante: estudianteId,
        intento,
      }).unwrap();
      openOrDownloadBlob(
        blob,
        `examen_${examenId}_alumno_${estudianteId}_intento_${intento}.pdf`,
      );
    } catch (err) {
      const detail = (err as { data?: { detail?: string } })?.data?.detail;
      setError(detail ?? "No se pudo descargar el PDF.");
    }
  };

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        title={
          pendiente
            ? "El PDF mostrará las preguntas aún pendientes de revisión."
            : "Descargar examen calificado en PDF"
        }
        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        {isLoading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <FileDown className="h-3.5 w-3.5" />
        )}
        PDF
      </button>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </span>
  );
}

export function ResultadosExamenPanel({ examenId }: { examenId: number }) {
  const { data: resultados, isLoading } = useGetResultadosExamenQuery(examenId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-4 text-xs text-gray-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Cargando resultados…
      </div>
    );
  }

  if (!resultados?.length) {
    return (
      <div className="border-t border-gray-100 py-4 text-xs text-gray-400">
        Nadie ha entregado este examen todavía.
      </div>
    );
  }

  return (
    <div className="border-t border-gray-100 pt-3">
      <p className="mb-2 text-xs font-semibold text-gray-600">Resultados</p>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-[11px] text-gray-500 uppercase tracking-wider bg-gray-50/70 border-b border-gray-200">
              <th className="py-2.5 px-3 font-semibold">Alumno</th>
              <th className="py-2.5 px-3 font-semibold">Calificación</th>
              <th className="py-2.5 px-3 font-semibold">Estado</th>
              <th className="py-2.5 px-3 font-semibold" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {resultados.map((resultado) => {
              const aprobado = Number(resultado.calificacion) >= 60;
              return (
                <tr
                  key={resultado.id}
                  className="hover:bg-[#0056D2]/[0.03] transition-colors"
                >
                  <td className="py-2.5 px-3 text-gray-800">
                    {resultado.estudiante_nombre}
                    {resultado.intento > 1 && (
                      <span className="ml-1.5 text-xs text-gray-400">
                        (intento {resultado.intento})
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {resultado.pendiente_revision ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                        En revisión
                      </span>
                    ) : (
                      <span
                        className={`font-semibold ${aprobado ? "text-green-600" : "text-red-500"}`}
                      >
                        {Number(resultado.calificacion).toFixed(1)}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {resultado.pendiente_revision ? (
                      <span className="text-xs text-amber-700">Pendiente</span>
                    ) : (
                      <span
                        className={`text-xs font-medium ${aprobado ? "text-green-700" : "text-red-600"}`}
                      >
                        {aprobado ? "Aprobado" : "Reprobado"}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <DescargarResultadoPdfButton
                      examenId={examenId}
                      estudianteId={resultado.estudiante}
                      intento={resultado.intento}
                      pendiente={resultado.pendiente_revision}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Examen detail panel (fetches detail on demand) ─────────────────────────────

function ExamenDetailPanel({
  examen,
  tiposPreguntas,
}: {
  examen: Examen;
  tiposPreguntas: TipoPregunta[];
}) {
  const [addingPregunta, setAddingPregunta] = useState(false);
  // La tarjeta de preguntas siempre inicia cerrada: solo un resumen hasta
  // que el docente decida abrirla.
  const [preguntasOpen, setPreguntasOpen] = useState(false);
  const { data: detalle, isLoading } = useGetExamenDetalleQuery(examen.id);

  if (isLoading)
    return (
      <div className="flex items-center gap-2 py-6 px-4 text-sm text-gray-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        Cargando preguntas…
      </div>
    );

  const preguntas = detalle?.preguntas ?? [];
  const conProblemas = preguntas.filter(
    (p) => estadoCaptura(p)?.nivel === "error",
  ).length;
  const conAvisos = preguntas.filter(
    (p) => estadoCaptura(p)?.nivel === "warn",
  ).length;
  const todoCapturado =
    preguntas.length > 0 &&
    conProblemas === 0 &&
    conAvisos === 0 &&
    preguntas.some((p) => estadoCaptura(p) !== null);

  const togglePreguntas = () => setPreguntasOpen((v) => !v);
  const handlePreguntasKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePreguntas();
    }
  };

  return (
    <div className="p-4 space-y-3">
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        {/* Toda la fila abre/cierra la tarjeta; "Agregar pregunta" abre y
            muestra el formulario en un solo click. */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={togglePreguntas}
          onKeyDown={handlePreguntasKeyDown}
          role="button"
          tabIndex={0}
          aria-expanded={preguntasOpen}
        >
          <div className="flex flex-wrap items-center gap-2">
            <FileQuestion className="h-4 w-4 text-gray-400 shrink-0" />
            <span className="text-sm font-semibold text-gray-800">
              {preguntas.length} pregunta{preguntas.length !== 1 ? "s" : ""}
            </span>
            {conProblemas > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                <AlertTriangle className="h-3 w-3" />
                {conProblemas} con problemas
              </span>
            )}
            {conAvisos > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                <AlertTriangle className="h-3 w-3" />
                {conAvisos} con avisos
              </span>
            )}
            {todoCapturado && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                <CheckCircle2 className="h-3 w-3" />
                Todo capturado
              </span>
            )}
          </div>
          <div
            className="flex items-center gap-2 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setPreguntasOpen(true);
                setAddingPregunta(true);
              }}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar pregunta
            </button>
            {preguntasOpen ? (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>

        {preguntasOpen && (
          <div className="border-t border-gray-100 p-4 space-y-3">
            {(conProblemas > 0 || conAvisos > 0) && (
              <div
                className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${conProblemas > 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {conProblemas > 0 &&
                    `${conProblemas} pregunta${conProblemas !== 1 ? "s" : ""} de opción múltiple sin capturar correctamente (falta respuesta correcta u opciones). `}
                  {conAvisos > 0 &&
                    `${conAvisos} pregunta${conAvisos !== 1 ? "s" : ""} con avisos. `}
                  Revisa las marcadas en rojo o ámbar antes de que los alumnos presenten el examen.
                </span>
              </div>
            )}
            {todoCapturado && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Todas las preguntas de opción múltiple tienen su respuesta correcta capturada.
              </div>
            )}

            {addingPregunta && (
              <AddPreguntaForm
                examenId={examen.id}
                tiposPreguntas={tiposPreguntas}
                onDone={() => setAddingPregunta(false)}
              />
            )}

            {preguntas.length === 0 && !addingPregunta ? (
              <div className="flex flex-col items-center gap-2 py-8 text-gray-400">
                <FileQuestion className="w-8 h-8" />
                <p className="text-sm">Este examen no tiene preguntas aún.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {preguntas.map((p, i) => (
                  <PreguntaCard
                    key={p.id}
                    pregunta={p}
                    index={i}
                    tiposPreguntas={tiposPreguntas}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <RespuestasPendientesPanel examenId={examen.id} preguntas={preguntas} />
      <ResultadosExamenPanel examenId={examen.id} />
    </div>
  );
}

// ── Examen card ────────────────────────────────────────────────────────────────

function ExamenCard({
  examen,
  tiposExamen,
  tiposPreguntas,
  programaNumericId,
  campaniaId,
}: {
  examen: Examen;
  tiposExamen: TipoExamen[];
  tiposPreguntas: TipoPregunta[];
  programaNumericId?: number;
  campaniaId?: number;
}) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState(examen.name);
  const [fecha, setFecha] = useState(examen.fecha);
  const [duracion, setDuracion] = useState<number | "">(
    examen.duracion_minutos ?? "",
  );
  const [maxIntentos, setMaxIntentos] = useState<number>(
    examen.max_intentos ?? 1,
  );
  const [tipoExamen, setTipoExamen] = useState<number | "">(
    examen.tipo_examen_obj?.id ?? "",
  );

  const [updateExamen, { isLoading: saving }] = useUpdateExamenMutation();
  const [deleteExamen] = useDeleteExamenMutation();

  const startEditing = () => {
    setName(examen.name);
    setFecha(examen.fecha);
    setDuracion(examen.duracion_minutos ?? "");
    setMaxIntentos(Math.max(1, examen.max_intentos ?? 1));
    setTipoExamen(examen.tipo_examen_obj?.id ?? "");
    setEditing(true);
  };

  const handleSave = async () => {
    const duracionNumerica = duracion === "" ? null : Number(duracion);
    if (!name.trim() || !fecha || tipoExamen === "") {
      dispatch(setAlert({ type: "error", message: "Completa los campos obligatorios." }));
      return;
    }
    if (duracionNumerica !== null && (!Number.isFinite(duracionNumerica) || duracionNumerica <= 0)) {
      dispatch(setAlert({ type: "error", message: "La duración debe ser mayor a 0 minutos." }));
      return;
    }
    if (!Number.isInteger(maxIntentos) || maxIntentos < 1) {
      dispatch(setAlert({ type: "error", message: "Los intentos permitidos deben ser al menos 1." }));
      return;
    }
    try {
      await updateExamen({
        id: examen.id,
        name: name.trim(),
        fecha,
        tipo_examen: Number(tipoExamen),
        duracion_minutos: duracionNumerica,
        max_intentos: maxIntentos,
      }).unwrap();
      setEditing(false);
      dispatch(setAlert({ type: "success", message: "Evaluación actualizada correctamente." }));
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al guardar el examen" }),
      );
    }
  };

  const handleDelete = async () => {
    try {
      await deleteExamen(examen.id).unwrap();
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al eliminar el examen" }),
      );
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4">
        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
          <ClipboardList className="w-5 h-5 text-blue-600" />
        </div>

        {editing ? (
          <div className="flex-1 grid grid-cols-2 gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del examen"
              className="col-span-2 text-sm px-3 py-1.5 border border-blue-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <input
              type="number"
              value={duracion}
              onChange={(e) =>
                setDuracion(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="Duración (min)"
              className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <input
              type="number"
              min={1}
              value={maxIntentos}
              onChange={(e) =>
                setMaxIntentos(Math.max(1, Number(e.target.value)))
              }
              placeholder="Intentos"
              className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <select
              value={tipoExamen}
              onChange={(e) =>
                setTipoExamen(
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              className="col-span-2 text-sm px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Tipo de examen</option>
              {tiposExamen.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {examen.name}
            </p>
            <div className="flex items-center gap-3 mt-0.5 flex-wrap">
              {examen.tipo_examen_obj && (
                <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-medium">
                  {examen.tipo_examen_obj.name}
                </span>
              )}
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <CalendarDays className="w-3 h-3" />
                {examen.fecha}
              </span>
              {examen.duracion_minutos && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  {examen.duracion_minutos} min
                </span>
              )}
              {examen.max_intentos > 1 && (
                <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full font-medium">
                  {examen.max_intentos} intentos
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {editing ? (
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1 text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Check className="w-3 h-3" />
                )}
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs px-2 py-1.5 border border-gray-300 text-gray-500 rounded-lg hover:bg-gray-50"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={startEditing}
                aria-label={`Editar ${examen.name}`}
                title="Editar evaluación"
                className="text-gray-400 hover:text-blue-500 transition-colors p-1"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <DeleteButton onConfirm={handleDelete} />
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? `Ocultar detalles de ${examen.name}` : `Mostrar detalles de ${examen.name}`}
                title={open ? "Ocultar detalles" : "Mostrar detalles"}
                className="text-gray-400 hover:text-gray-600 p-1 ml-1"
              >
                {open ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Detail */}
      {open && !editing && (
        <div className="border-t border-gray-100">
          <ExamenDetailPanel examen={examen} tiposPreguntas={tiposPreguntas} />
        </div>
      )}
    </div>
  );
}

// ── Create examen form ─────────────────────────────────────────────────────────

function CreateExamenForm({
  programaNumericId,
  campaniaId,
  tiposExamen,
  onDone,
}: {
  programaNumericId: number;
  campaniaId?: number;
  tiposExamen: TipoExamen[];
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState("");
  const [fecha, setFecha] = useState("");
  const [tipoExamen, setTipoExamen] = useState<number | "">("");
  const [duracion, setDuracion] = useState<number | "">("");
  const [maxIntentos, setMaxIntentos] = useState<number>(1);
  const [createExamen, { isLoading }] = useCreateExamenMutation();

  const handleSubmit = async () => {
    if (!name.trim() || !fecha || tipoExamen === "") return;
    const duracionNumerica = duracion === "" ? null : Number(duracion);
    if (duracionNumerica !== null && (!Number.isFinite(duracionNumerica) || duracionNumerica <= 0)) {
      dispatch(setAlert({ type: "error", message: "La duración debe ser mayor a 0 minutos." }));
      return;
    }
    if (!Number.isInteger(maxIntentos) || maxIntentos < 1) {
      dispatch(setAlert({ type: "error", message: "Los intentos permitidos deben ser al menos 1." }));
      return;
    }
    try {
      await createExamen({
        name: name.trim(),
        programa_educativo: programaNumericId,
        campania: campaniaId,
        tipo_examen: Number(tipoExamen),
        fecha,
        duracion_minutos: duracionNumerica,
        max_intentos: maxIntentos,
      }).unwrap();
      onDone();
      dispatch(setAlert({ type: "success", message: "Examen creado" }));
    } catch {
      dispatch(
        setAlert({ type: "error", message: "Error al crear el examen" }),
      );
    }
  };

  return (
    <div className="border border-blue-200 rounded-xl bg-blue-50 p-5 space-y-4">
      <p className="text-sm font-semibold text-blue-800">Nuevo examen</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Nombre *
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Examen Final Módulo 1"
            className="w-full text-sm px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Tipo de examen *
          </label>
          <select
            value={tipoExamen}
            onChange={(e) =>
              setTipoExamen(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="w-full text-sm px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Seleccionar…</option>
            {tiposExamen.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Fecha *
          </label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full text-sm px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Duración (minutos)
          </label>
          <input
            type="number"
            value={duracion}
            onChange={(e) =>
              setDuracion(e.target.value === "" ? "" : Number(e.target.value))
            }
            placeholder="90"
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Intentos permitidos
          </label>
          <input
            type="number"
            min={1}
            value={maxIntentos}
            onChange={(e) =>
              setMaxIntentos(Math.max(1, Number(e.target.value)))
            }
            placeholder="1"
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onDone}
          className="px-4 py-2 border border-gray-300 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading || !name.trim() || !fecha || tipoExamen === ""}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Crear examen"
          )}
        </button>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function ProgramEvaluacionesTab({
  programaNumericId,
  campaniaId,
}: Props) {
  const [showCreate, setShowCreate] = useState(false);

  const { data: tiposExamen } = useGetTiposExamenQuery();
  const { data: tiposPreguntas } = useGetTiposPreguntasQuery();
  const { data: examenes, isLoading } = useGetExamenesQuery(
    { programa: programaNumericId, campania: campaniaId },
    { skip: !programaNumericId },
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Evaluaciones</h2>
          {!isLoading && (
            <p className="text-xs text-gray-400 mt-0.5">
              {examenes?.count} examen{examenes?.count !== 1 ? "es" : ""}
            </p>
          )}
        </div>
        {!showCreate && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nuevo examen
          </button>
        )}
      </div>

      {/* Create form */}
      {showCreate && (
        <CreateExamenForm
          programaNumericId={programaNumericId}
          campaniaId={campaniaId}
          tiposExamen={tiposExamen?.results ?? []}
          onDone={() => setShowCreate(false)}
        />
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center gap-2 py-10 justify-center text-gray-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Cargando exámenes…</span>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && examenes?.count === 0 && !showCreate && (
        <div className="flex flex-col items-center gap-3 py-14 text-gray-400">
          <AlertCircle className="w-10 h-10" />
          <p className="text-sm">No hay exámenes para este programa.</p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="text-sm text-blue-600 hover:underline font-medium"
          >
            Crear el primero
          </button>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {examenes?.results?.map((examen) => (
          <ExamenCard
            key={examen.id}
            examen={examen}
            tiposExamen={tiposExamen?.results ?? []}
            tiposPreguntas={tiposPreguntas?.results ?? []}
            programaNumericId={programaNumericId}
            campaniaId={campaniaId}
          />
        ))}
      </div>
    </div>
  );
}
