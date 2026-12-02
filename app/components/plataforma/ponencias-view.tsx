"use client";

import { useState, useMemo } from "react";
import { useGetPonenciasQuery } from "@/redux/features/control-escolar/ponenciasApiSlice";
import { Ponencia } from "@/redux/features/types/control-escolar/type";
import {
  Film,
  FileText,
  ImageIcon,
  Music,
  File,
  Download,
  Loader2,
  PlayCircle,
  X,
  Search,
  Clock,
} from "lucide-react";

const UPLOAD_HOST = process.env.NEXT_PUBLIC_UPLOAD_HOST;
const API_HOST = process.env.NEXT_PUBLIC_HOST;

// ── Helpers ────────────────────────────────────────────────────────────────

function isPdf(p: Ponencia) {
  return (
    p.file_type === "pdf" ||
    p.file_extension === "pdf" ||
    p.mime_type === "application/pdf"
  );
}

function typeIcon(p: Ponencia, cls = "w-5 h-5 shrink-0") {
  if (p.file_type === "video")
    return <Film className={`${cls} text-blue-500`} />;
  if (isPdf(p)) return <FileText className={`${cls} text-red-500`} />;
  if (p.file_type === "image")
    return <ImageIcon className={`${cls} text-green-500`} />;
  if (p.file_type === "audio")
    return <Music className={`${cls} text-purple-500`} />;
  return <File className={`${cls} text-gray-400`} />;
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

// ── Viewer ─────────────────────────────────────────────────────────────────

function PonenciaViewer({
  ponencia,
  onClose,
}: {
  ponencia: Ponencia;
  onClose: () => void;
}) {
  const hlsUrl = `${UPLOAD_HOST}/api/control-escolar/ponencias/${ponencia.id}/hls/`;
  const streamUrl = `${UPLOAD_HOST}/api/control-escolar/ponencias/${ponencia.id}/stream/`;
  const previewUrl = ponencia.preview_url
    ? `${API_HOST}${ponencia.preview_url}`
    : null;
  const downloadUrl = ponencia.download_url
    ? `${API_HOST}${ponencia.download_url}`
    : `${UPLOAD_HOST}/api/control-escolar/ponencias/${ponencia.id}/download/`;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden mb-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2 min-w-0">
          {typeIcon(ponencia)}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">
              {ponencia.titulo}
            </p>
            <p className="text-xs text-gray-400 capitalize">{ponencia.tipo}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* <a href={downloadUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
            <Download className="w-3.5 h-3.5" />
            Descargar
          </a> */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {ponencia.file_type === "video" &&
        (ponencia.hls_status === "ready" ? (
          <video
            controls
            autoPlay
            className="w-full bg-black"
            style={{ maxHeight: "65vh" }}
            src={hlsUrl}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-16 bg-gray-950 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm">
              {ponencia.hls_status === "processing"
                ? "Preparando video…"
                : "En cola…"}
            </p>
          </div>
        ))}

      {isPdf(ponencia) && previewUrl && (
        <iframe
          src={previewUrl}
          className="w-full"
          style={{ height: "70vh" }}
          title={ponencia.titulo}
        />
      )}

      {isPdf(ponencia) && !previewUrl && (
        <div className="flex flex-col items-center gap-4 py-12">
          <FileText className="w-10 h-10 text-gray-300" />
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0056D2] text-white text-sm font-medium rounded-lg hover:bg-[#004BB5]"
          >
            <Download className="w-4 h-4" /> Descargar PDF
          </a>
        </div>
      )}

      {ponencia.file_type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={streamUrl}
          alt={ponencia.titulo}
          className="w-full object-contain max-h-[70vh] bg-gray-100"
        />
      )}

      {ponencia.file_type === "audio" && (
        <div className="flex flex-col items-center gap-4 p-8 bg-gray-50">
          <Music className="w-10 h-10 text-purple-400" />
          <p className="text-sm font-medium text-gray-700">{ponencia.titulo}</p>
          <audio controls src={streamUrl} className="w-full max-w-lg" />
        </div>
      )}
    </div>
  );
}

// ── Card ───────────────────────────────────────────────────────────────────

function PonenciaCard({
  ponencia,
  isSelected,
  onSelect,
}: {
  ponencia: Ponencia;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const fecha = formatFechaEvento(ponencia.fecha_evento);
  const grabacionDisponible =
    ponencia.file_type === "video" ? ponencia.hls_status === "ready" : true;

  return (
    <div
      className={`rounded-2xl border bg-white overflow-hidden transition-all ${
        isSelected ? "border-[#0056D2] ring-1 ring-[#0056D2]" : "border-gray-200"
      }`}
    >
      {/* Cabecera visual (sin miniatura real: usamos el ícono del tipo de archivo) */}
      <div className="h-32 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        {typeIcon(ponencia, "w-10 h-10")}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${tipoBadgeStyle(ponencia.tipo)}`}
          >
            {ponencia.tipo}
          </span>
        </div>

        <h3 className="font-bold text-gray-900 leading-snug">{ponencia.titulo}</h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
          {fecha && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {fecha}
            </span>
          )}
          {grabacionDisponible && (
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <PlayCircle className="w-3.5 h-3.5" />
              Grabación disponible
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onSelect}
          className={`w-full flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg transition-colors ${
            isSelected
              ? "bg-[#004BB5] text-white"
              : "bg-[#0056D2] text-white hover:bg-[#004BB5]"
          }`}
        >
          <PlayCircle className="w-4 h-4" />
          {isSelected ? "Ocultar ponencia" : "Ver ponencia"}
        </button>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────

export default function PonenciasView() {
  const [filterTipo, setFilterTipo] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Ponencia | null>(null);

  const { data, isLoading } = useGetPonenciasQuery(
    filterTipo ? { tipo: filterTipo } : undefined,
  );
  // Lista sin filtrar por tipo, solo para armar los chips de filtro — si
  // derivábamos los tipos disponibles de `data` (ya filtrado), los demás
  // chips desaparecían en cuanto se elegía uno.
  const { data: allData } = useGetPonenciasQuery(undefined);

  const ponencias = useMemo(() => {
    const results = data?.results ?? [];
    if (!search.trim()) return results;
    const q = search.trim().toLowerCase();
    return results.filter((p) => p.titulo.toLowerCase().includes(q));
  }, [data?.results, search]);

  const tipos = useMemo(
    () => Array.from(new Set((allData?.results ?? []).map((p) => p.tipo))).sort(),
    [allData?.results],
  );

  const handleSelect = (p: Ponencia) => {
    const isDeselect = selected?.id === p.id;
    setSelected(isDeselect ? null : p);
    if (!isDeselect) {
      document.getElementById("plataforma-main")?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ponencias</h1>
        <p className="text-sm text-gray-500 mt-1">
          Masterclass y webinars para complementar tu formación
        </p>
      </div>

      {/* Viewer */}
      {selected && (
        <PonenciaViewer ponencia={selected} onClose={() => setSelected(null)} />
      )}

      {/* Buscador + filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ponencia o tema"
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2]"
          />
        </div>

        {tipos.length > 1 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterTipo("")}
              className={`text-xs px-3.5 py-2 rounded-full font-medium border transition-colors ${
                filterTipo === ""
                  ? "bg-[#0056D2] text-white border-[#0056D2]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"
              }`}
            >
              Todos
            </button>
            {tipos.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterTipo(t === filterTipo ? "" : t)}
                className={`text-xs px-3.5 py-2 rounded-full font-medium border transition-colors capitalize ${
                  filterTipo === t
                    ? "bg-[#0056D2] text-white border-[#0056D2]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* List */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-16 text-gray-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Cargando ponencias…</span>
        </div>
      )}

      {!isLoading && ponencias.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
          <PlayCircle className="w-10 h-10" />
          <p className="text-sm">No hay ponencias disponibles</p>
        </div>
      )}

      {!isLoading && ponencias.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ponencias.map((p) => (
            <PonenciaCard
              key={p.id}
              ponencia={p}
              isSelected={selected?.id === p.id}
              onSelect={() => handleSelect(p)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
