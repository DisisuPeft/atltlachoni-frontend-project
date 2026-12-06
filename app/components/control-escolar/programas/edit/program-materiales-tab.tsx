"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import {
  useDeleteMaterialMutation,
  useUpdateMaterialMutation,
} from "@/redux/features/control-escolar/alumnosApiSlice";
import { useMaterialUpload } from "@/hooks";
import {
  type Material,
  type Campania,
  type TipoRecurso,
} from "@/redux/features/types/control-escolar/type";
import {
  Film,
  FileText,
  ImageIcon,
  Music,
  File,
  Trash2,
  ChevronDown,
  ChevronRight,
  Upload,
  AlertCircle,
  Check,
  X,
  Eye,
  Pencil,
} from "lucide-react";
import { sweetAlert } from "@/sweetalert/sweetalerts";
import { Modal } from "@/app/components/common/modal";
import { useRetrieveCampaniasQuery } from "@/redux/features/control-escolar/campaniasApiSlice";
import {
  useModulosProgramaQuery,
  useRetrieveProgramaQuery,
} from "@/redux/features/control-escolar/programasApiSlice";
import MaterialPreviewModal from "@/app/components/control-escolar/materiales/material-preview-modal";
import { isMaterialVisible } from "@/app/utils/plataforma/materiales";

// ── Helpers ────────────────────────────────────────────────────────────────

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

const TYPE_META: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  video: {
    label: "Video",
    color: "bg-blue-100 text-blue-700",
    icon: <Film className="w-4 h-4 text-blue-500" />,
  },
  image: {
    label: "Imagen",
    color: "bg-green-100 text-green-700",
    icon: <ImageIcon className="w-4 h-4 text-green-500" />,
  },
  document: {
    label: "Documento",
    color: "bg-gray-100 text-gray-600",
    icon: <FileText className="w-4 h-4 text-gray-500" />,
  },
  pdf: {
    label: "PDF",
    color: "bg-red-100 text-red-700",
    icon: <FileText className="w-4 h-4 text-red-500" />,
  },
  audio: {
    label: "Audio",
    color: "bg-purple-100 text-purple-700",
    icon: <Music className="w-4 h-4 text-purple-500" />,
  },
};

const TIPO_RECURSO_LABELS: Record<TipoRecurso, string> = {
  video: "Grabación",
  lectura: "Lectura",
  documento: "Documento",
  audio: "Audio",
  link: "Enlace",
  otro: "Otro",
};

const TIPO_RECURSO_OPTIONS: { value: TipoRecurso; label: string }[] = [
  { value: "video", label: "Grabación" },
  { value: "lectura", label: "Lectura" },
  { value: "documento", label: "Documento" },
  { value: "audio", label: "Audio" },
  { value: "link", label: "Enlace" },
  { value: "otro", label: "Otro" },
];

function fileIcon(fileType: string) {
  return (
    TYPE_META[fileType]?.icon ?? <File className="w-4 h-4 text-gray-400" />
  );
}

// Para el tipo que ve el admin en la tabla: si el recurso ya trae un
// `tipo_recurso` elegido a mano, lo mostramos (ej. "Grabación"); si no,
// caemos al tipo de archivo detectado automáticamente (ej. "PDF").
function tipoLabel(material: Material) {
  if (material.tipo_recurso) return TIPO_RECURSO_LABELS[material.tipo_recurso];
  return TYPE_META[material.file_type]?.label ?? material.file_type;
}

// `publicado`/`obligatorio` son campos nuevos — los materiales subidos antes
// de que existieran no traen el campo. Los tratamos como ya publicados y
// obligatorios (el estado real que tenían antes de esta función) en vez de
// asumir "borrador", que los ocultaría de golpe sin que nadie lo decidiera.
function estaPublicado(material: Material) {
  return material.publicado ?? true;
}
function esObligatorio(material: Material) {
  return material.obligatorio ?? true;
}

// ── Subida de material ──────────────────────────────────────────────────────

const TIPOS_ACEPTADOS = [
  "video/*",
  "application/pdf",
  "image/*",
  "audio/*",
  ".doc,.docx,.ppt,.pptx,.xls,.xlsx",
].join(",");
const MAX_MB = 1000;

interface SectionUploaderProps {
  programaId: string;
  campaniaId?: number | string;
  moduloId?: number;
  submoduloId?: number;
  onSuccess: () => void;
}

function SectionUploader({
  programaId,
  campaniaId,
  moduloId,
  submoduloId,
  onSuccess,
}: SectionUploaderProps) {
  const { upload, isUploading, progress, isSuccess, error, reset } =
    useMaterialUpload();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (f: File) => {
      if (f.size > MAX_MB * 1024 * 1024) {
        setLocalError(`El archivo supera el límite de ${MAX_MB}MB`);
        return;
      }
      setLocalError(null);
      reset();
      setFile(f);
    },
    [reset],
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    await upload(file, {
      programa: programaId,
      campania: campaniaId,
      modulo: moduloId,
      submodulo: submoduloId,
    });
    setFile(null);
    onSuccess();
    setTimeout(reset, 2000);
  };

  if (isSuccess)
    return (
      <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
        <Check className="w-4 h-4" />
        Archivo subido correctamente
      </div>
    );

  return (
    <div className="space-y-3">
      {!file && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-5 flex flex-col items-center gap-2 cursor-pointer transition-colors text-center ${
            dragOver
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-400 hover:bg-blue-50"
          }`}
        >
          <Upload className="w-5 h-5 text-gray-400" />
          <p className="text-xs text-gray-500">
            Arrastra aquí o{" "}
            <span className="text-blue-600 font-medium">selecciona</span> · Máx.{" "}
            {MAX_MB}MB
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={TIPOS_ACEPTADOS}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </div>
      )}

      {file && (
        <div className="border border-gray-200 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-800 truncate max-w-[60%]">
              {file.name}
            </span>
            <span className="text-xs text-gray-400">
              {formatBytes(file.size)}
            </span>
          </div>
          {isUploading && (
            <div>
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div
                  className="bg-blue-600 h-1.5 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-blue-600 mt-1">{progress}%</p>
            </div>
          )}
          {!isUploading && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 bg-blue-600 text-white text-xs font-medium py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Subir
              </button>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  reset();
                }}
                className="px-3 py-1.5 border border-gray-200 text-gray-500 text-xs rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}

      {(localError || error) && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {localError || error}
        </div>
      )}
    </div>
  );
}

// ── Árbol de módulos y clases (columna izquierda) ───────────────────────────

interface SubmoduloOpt {
  id: number;
  titulo: string;
}

interface ModuloTreeEntry {
  modulo_id: number;
  modulo_nombre: string;
  submodulos: SubmoduloOpt[];
  total: number;
}

function ModuloTreeItem({
  entry,
  index,
  selected,
  onSelect,
}: {
  entry: ModuloTreeEntry;
  index: number;
  selected: { moduloId: number; submoduloId: number | null } | null;
  onSelect: (moduloId: number, submoduloId: number | null) => void;
}) {
  const [open, setOpen] = useState(true);
  const hasClases = entry.submodulos.length > 0;
  const moduloActivo = selected?.moduloId === entry.modulo_id;

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (hasClases) setOpen((o) => !o);
          onSelect(entry.modulo_id, null);
        }}
        className={`w-full flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
          moduloActivo && selected?.submoduloId === null
            ? "bg-blue-50 text-[#0056D2]"
            : "text-gray-700 hover:bg-gray-50"
        }`}
      >
        {hasClases ? (
          open ? (
            <ChevronDown className="w-3.5 h-3.5 shrink-0 text-gray-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" />
          )
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        <span className="text-sm font-medium truncate">
          {index + 1}. {entry.modulo_nombre}
        </span>
        <span className="ml-auto text-[11px] text-gray-400 shrink-0">
          {entry.total}
        </span>
      </button>

      {hasClases && open && (
        <div className="ml-5 mt-0.5 space-y-0.5 border-l border-gray-100 pl-2.5">
          {entry.submodulos.map((s, i) => {
            const active = moduloActivo && selected?.submoduloId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelect(entry.modulo_id, s.id)}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-xs transition-colors ${
                  active
                    ? "bg-blue-50 text-[#0056D2] font-medium"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                }`}
              >
                <span className="shrink-0 text-gray-400">Clase {i + 1}</span>
                <span className="truncate">{s.titulo}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Panel de edición (columna derecha / modal en pantallas chicas) ──────────

function EditPanel({
  material,
  onClose,
  onPreview,
}: {
  material: Material;
  onClose: () => void;
  onPreview: (m: Material) => void;
}) {
  const [titulo, setTitulo] = useState(material.titulo ?? material.original_name);
  const [tipoRecurso, setTipoRecurso] = useState<TipoRecurso>(
    material.tipo_recurso ?? "otro",
  );
  const [obligatorio, setObligatorio] = useState(esObligatorio(material));
  const [publicado, setPublicado] = useState(estaPublicado(material));
  const [updateMaterial, { isLoading: saving }] = useUpdateMaterialMutation();

  const handleGuardar = async () => {
    try {
      await updateMaterial({
        id: material.id,
        titulo,
        tipo_recurso: tipoRecurso,
        obligatorio,
        publicado,
      }).unwrap();
      sweetAlert("success", "Recurso actualizado.", "Listo");
    } catch (err) {
      const detail = (err as { data?: { detail?: string } })?.data?.detail;
      sweetAlert("error", detail ?? "No se pudo actualizar el recurso.", "Error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Editar recurso</h3>
        <button
          type="button"
          onClick={onClose}
          className="xl:hidden text-gray-400 hover:text-gray-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Título visible para el alumno
        </label>
        <input
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-[11px] text-gray-400 mt-1">
          El alumno verá este título en su clase.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="font-medium text-gray-500 mb-1">Módulo</p>
          <p className="text-gray-800 truncate">{material.modulo_nombre ?? "—"}</p>
        </div>
        <div>
          <p className="font-medium text-gray-500 mb-1">Clase</p>
          <p className="text-gray-800 truncate">{material.submodulo_nombre ?? "—"}</p>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Tipo de recurso
        </label>
        <select
          value={tipoRecurso}
          onChange={(e) => setTipoRecurso(e.target.value as TipoRecurso)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {TIPO_RECURSO_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Obligatorio o complementario
        </label>
        <select
          value={obligatorio ? "obligatorio" : "complementario"}
          onChange={(e) => setObligatorio(e.target.value === "obligatorio")}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="obligatorio">Obligatorio</option>
          <option value="complementario">Complementario</option>
        </select>
      </div>

      <div>
        <p className="block text-xs font-medium text-gray-700 mb-2">Visibilidad</p>
        <div className="space-y-2">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              checked={!publicado}
              onChange={() => setPublicado(false)}
              className="mt-0.5"
            />
            <span className="text-sm text-gray-800">
              Borrador
              <span className="block text-[11px] text-gray-400">
                Solo visible para administradores
              </span>
            </span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              checked={publicado}
              onChange={() => setPublicado(true)}
              className="mt-0.5"
            />
            <span className="text-sm text-gray-800">
              Publicado
              <span className="block text-[11px] text-gray-400">
                Visible para los alumnos de esta clase
              </span>
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <button
          type="button"
          onClick={() => onPreview(material)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50"
        >
          <Eye className="w-3.5 h-3.5" />
          Vista previa como alumno
        </button>
        <button
          type="button"
          onClick={handleGuardar}
          disabled={saving}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

interface Props {
  programaId: string;
}

export default function ProgramMaterialesTab({ programaId }: Props) {
  const [selectedCampania, setSelectedCampania] = useState<
    number | undefined
  >();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<{
    moduloId: number;
    submoduloId: number | null;
  } | null>(null);
  const [editing, setEditing] = useState<Material | null>(null);
  const [previewing, setPreviewing] = useState<Material | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadSubmodulo, setUploadSubmodulo] = useState<number | undefined>();

  const { data: campaniasData } = useRetrieveCampaniasQuery({
    pagination: false,
    programa: programaId,
  });
  const campaniasList: Campania[] = campaniasData ?? [];

  const { data: programa } = useRetrieveProgramaQuery(programaId);
  const { data: modulosMateriales, refetch: refetchModulos } =
    useModulosProgramaQuery({ ref: programaId, campania: selectedCampania });
  const [deleteMaterial] = useDeleteMaterialMutation();

  // Árbol para la columna izquierda: combinamos los módulos con materiales
  // (`modulosMateriales`) con la lista real de módulos/clases del programa
  // (`programa.modulos_obj`) para saber qué clases (submódulos) existen,
  // aunque todavía no tengan materiales.
  const tree: ModuloTreeEntry[] = useMemo(() => {
    const porModulo = programa?.modulos_obj ?? [];
    return (modulosMateriales ?? []).map((m) => {
      const def = porModulo.find((d) => d.id === m.modulo_id);
      return {
        modulo_id: m.modulo_id,
        modulo_nombre: m.modulo_nombre,
        submodulos: (def?.submodulos ?? [])
          .filter((s): s is typeof s & { id: number } => s.id !== undefined)
          .map((s) => ({ id: s.id as number, titulo: s.titulo })),
        total: m.materiales.filter(isMaterialVisible).length,
      };
    });
  }, [modulosMateriales, programa]);

  useEffect(() => {
    if (!selected && tree.length > 0) {
      setSelected({ moduloId: tree[0].modulo_id, submoduloId: null });
    }
  }, [tree, selected]);

  const moduloSeleccionado = modulosMateriales?.find(
    (m) => m.modulo_id === selected?.moduloId,
  );
  const claseSeleccionada = tree
    .find((t) => t.modulo_id === selected?.moduloId)
    ?.submodulos.find((s) => s.id === selected?.submoduloId);

  const materiales = useMemo(() => {
    const base = (moduloSeleccionado?.materiales ?? []).filter(
      isMaterialVisible,
    );
    if (!selected || selected.submoduloId === null) return base;
    return base.filter((m) => m.submodulo === selected.submoduloId);
  }, [moduloSeleccionado, selected]);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await deleteMaterial(id).unwrap();
      refetchModulos();
      if (editing?.id === id) setEditing(null);
      sweetAlert("success", "Material eliminado.", "Listo");
    } catch (err) {
      const detail = (err as { data?: { detail?: string } })?.data?.detail;
      sweetAlert("error", detail ?? "Error al eliminar el material.", "Error");
    } finally {
      setDeletingId(null);
    }
  };

  const submodulosDelModulo =
    tree.find((t) => t.modulo_id === selected?.moduloId)?.submodulos ?? [];

  return (
    <div className="flex flex-col gap-5">
      {/* Campaña filter */}
      {campaniasList.length > 0 && (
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
      )}

      <div
        className={`grid gap-5 lg:grid-cols-[260px_1fr] lg:items-start ${
          editing ? "xl:grid-cols-[260px_1fr_320px]" : ""
        }`}
      >
        {/* ── Columna izquierda: módulos y clases ─────────────────── */}
        <aside className="rounded-xl border border-gray-200 bg-white shadow-sm p-3 space-y-1 lg:sticky lg:top-4">
          <h2 className="px-2 py-1.5 text-sm font-semibold text-gray-900">
            Módulos y clases
          </h2>
          {tree.length === 0 ? (
            <p className="px-2 py-4 text-xs text-gray-400">
              Este programa no tiene módulos con materiales.
            </p>
          ) : (
            tree.map((entry, i) => (
              <ModuloTreeItem
                key={entry.modulo_id}
                entry={entry}
                index={i}
                selected={selected}
                onSelect={(moduloId, submoduloId) =>
                  setSelected({ moduloId, submoduloId })
                }
              />
            ))
          )}
        </aside>

        {/* ── Columna central: materiales de la clase/módulo ──────── */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-gray-900">
                Materiales {claseSeleccionada ? "de la clase" : "del módulo"}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5 truncate">
                {moduloSeleccionado
                  ? `Módulo ${
                      tree.findIndex((t) => t.modulo_id === selected?.moduloId) + 1
                    } · ${
                      claseSeleccionada
                        ? `Clase · ${claseSeleccionada.titulo}`
                        : moduloSeleccionado.modulo_nombre
                    }`
                  : "Selecciona un módulo"}
              </p>
            </div>
            <button
              type="button"
              disabled={!selected}
              onClick={() => {
                setUploadSubmodulo(selected?.submoduloId ?? undefined);
                setUploadOpen(true);
              }}
              className="flex items-center gap-1.5 bg-blue-600 text-white text-xs font-semibold px-3.5 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              Subir material
            </button>
          </div>

          {materiales.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-gray-400">
              Sin materiales en esta sección
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[560px] border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/70 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Título para el alumno</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Archivo original</th>
                    <th className="px-5 py-3">Visibilidad</th>
                    <th className="px-5 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {materiales.map((m) => (
                    <tr
                      key={m.id}
                      className={`border-b border-gray-100 last:border-0 hover:bg-[#0056D2]/[0.03] transition-colors cursor-pointer ${
                        editing?.id === m.id ? "bg-blue-50/60" : ""
                      }`}
                      onClick={() => setEditing(m)}
                    >
                      <td className="px-5 py-3 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          {fileIcon(m.file_type)}
                          <span className="truncate font-medium text-gray-800">
                            {m.titulo ?? m.original_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{tipoLabel(m)}</td>
                      <td className="px-5 py-3 text-gray-500 truncate max-w-[180px]">
                        {m.original_name}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            estaPublicado(m) ? "text-emerald-700" : "text-gray-500"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              estaPublicado(m) ? "bg-emerald-500" : "bg-gray-400"
                            }`}
                          />
                          {estaPublicado(m) ? "Publicado" : "Borrador"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewing(m);
                            }}
                            title="Vista previa"
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditing(m);
                            }}
                            title="Editar"
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === m.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(m.id);
                            }}
                            title="Eliminar"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Columna derecha: editar recurso (solo xl) ────────────── */}
        {editing && (
          <div className="hidden xl:block rounded-xl border border-gray-200 bg-white p-5 lg:sticky lg:top-4">
            <EditPanel
              key={editing.id}
              material={editing}
              onClose={() => setEditing(null)}
              onPreview={setPreviewing}
            />
          </div>
        )}
      </div>

      {/* Editar recurso en modal para pantallas < xl */}
      <div className="xl:hidden">
        <Modal show={editing !== null} onClose={() => setEditing(null)} maxWidth="md">
          {editing && (
            <div className="p-6">
              <EditPanel
                key={editing.id}
                material={editing}
                onClose={() => setEditing(null)}
                onPreview={setPreviewing}
              />
            </div>
          )}
        </Modal>
      </div>

      {/* Subir material */}
      <Modal show={uploadOpen} onClose={() => setUploadOpen(false)} maxWidth="md">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900">
                Subir material
              </h3>
              {moduloSeleccionado && (
                <p className="text-xs text-gray-500 mt-0.5">
                  Módulo: {moduloSeleccionado.modulo_nombre}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {submodulosDelModulo.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Clase
              </label>
              <select
                value={uploadSubmodulo ?? ""}
                onChange={(e) =>
                  setUploadSubmodulo(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sin clase específica</option>
                {submodulosDelModulo.map((s, i) => (
                  <option key={s.id} value={s.id}>
                    Clase {i + 1} · {s.titulo}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selected && (
            <SectionUploader
              programaId={programaId}
              campaniaId={selectedCampania}
              moduloId={selected.moduloId}
              submoduloId={uploadSubmodulo}
              onSuccess={() => refetchModulos()}
            />
          )}
        </div>
      </Modal>

      {previewing && (
        <MaterialPreviewModal
          material={previewing}
          programaId={programaId}
          onClose={() => setPreviewing(null)}
        />
      )}
    </div>
  );
}
