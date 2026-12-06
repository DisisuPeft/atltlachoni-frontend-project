"use client";

import { useState } from "react";
import {
  useGetTokensRegistroGratisQuery,
  useGenerarTokenRegistroGratisMutation,
  useRevocarTokenRegistroGratisMutation,
  useActualizarCrossSellTokenMutation,
} from "@/redux/features/control-escolar/campaniasApiSlice";
import { useGetProgramasGenericoQuery } from "@/redux/features/control-escolar/genericosApiSlice";
import {
  tipoDeUrlPublica,
  type TokenRegistroGratis,
} from "@/redux/features/types/control-escolar/type";
import { useAppDispatch } from "@/redux/hooks";
import { setAlert } from "@/redux/features/alert/alertSlice";
import { getApiErrorMessage } from "@/redux/utils/api-error";
import {
  Link2,
  Plus,
  Copy,
  Check,
  Ban,
  Pencil,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";

const inputClass =
  "px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0056D2] bg-white";

function formatFecha(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function estadoToken(t: TokenRegistroGratis): {
  label: string;
  color: string;
} {
  if (t.revocado_en) return { label: "Revocado", color: "bg-gray-100 text-gray-500" };
  if (!t.vigente) return { label: "Expirado", color: "bg-gray-100 text-gray-500" };
  return { label: "Vigente", color: "bg-emerald-50 text-emerald-700" };
}

// El segmento (diplomado|curso) viene de `url_publica`, nunca se adivina:
// un mismo token puede apuntar a cualquiera de los dos según el tipo real
// del programa educativo de la campaña.
function publicUrl(t: TokenRegistroGratis) {
  const tipo = tipoDeUrlPublica(t.url_publica);
  const path = tipo ? `/${tipo}/${t.token}` : null;
  if (typeof window === "undefined") return path ?? "";
  return path ? `${window.location.origin}${path}` : "";
}

// ── Formulario para generar un nuevo link ───────────────────────────

interface GenerarFormProps {
  campaniaId: number;
  onSuccess: (token: TokenRegistroGratis) => void;
  onCancel: () => void;
}

function GenerarForm({ campaniaId, onSuccess, onCancel }: GenerarFormProps) {
  const dispatch = useAppDispatch();
  const [generar, { isLoading }] = useGenerarTokenRegistroGratisMutation();
  const { data: programas = [] } = useGetProgramasGenericoQuery();
  const [dias, setDias] = useState("30");
  const [limiteUsos, setLimiteUsos] = useState("");
  const [crossSell, setCrossSell] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const token = await generar({
        campaniaId,
        dias: dias ? Number(dias) : undefined,
        limite_usos: limiteUsos ? Number(limiteUsos) : null,
        programa_cross_sell: crossSell ? Number(crossSell) : null,
      }).unwrap();
      dispatch(setAlert({ type: "success", message: "Link generado" }));
      onSuccess(token);
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudo generar el link."));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#0056D2]/20 rounded-lg p-4 bg-[#F0F6FF] space-y-3"
    >
      <p className="text-sm font-semibold text-[#0056D2]">
        Generar link de acceso gratis
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">
            Vigencia (días)
          </label>
          <input
            type="number"
            min="1"
            value={dias}
            onChange={(e) => setDias(e.target.value)}
            placeholder="30"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">
            Límite de usos (opcional)
          </label>
          <input
            type="number"
            min="1"
            value={limiteUsos}
            onChange={(e) => setLimiteUsos(e.target.value)}
            placeholder="Sin límite"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-xs font-medium text-gray-600">
            Diplomado a sugerir como siguiente paso (opcional)
          </label>
          <select
            value={crossSell}
            onChange={(e) => setCrossSell(e.target.value)}
            className={`${inputClass} bg-white`}
          >
            <option value="">Sin venta cruzada</option>
            {programas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-gray-400">
            Se mostrará en la landing como el siguiente paso una vez que el
            prospecto se registre gratis.
          </p>
        </div>
      </div>

      {error && (
        <p className="flex items-start gap-1.5 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex gap-2 justify-end pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-[#0056D2] text-white rounded-lg hover:bg-[#004BB5] disabled:opacity-60 transition-colors"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
          Generar
        </button>
      </div>
    </form>
  );
}

// ── Botón de copiar ──────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {}
      }}
      title="Copiar link"
      className="p-1.5 rounded text-gray-400 hover:text-[#0056D2] hover:bg-[#F0F6FF] transition-colors shrink-0"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </button>
  );
}

// ── Editor inline del diplomado sugerido (venta cruzada) ────────────

function CrossSellEditor({
  token,
  campaniaId,
  onDone,
}: {
  token: TokenRegistroGratis;
  campaniaId: number;
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  const { data: programas = [] } = useGetProgramasGenericoQuery();
  const [actualizar, { isLoading }] = useActualizarCrossSellTokenMutation();
  const [value, setValue] = useState(
    token.programa_cross_sell ? String(token.programa_cross_sell) : "",
  );

  const handleSave = async () => {
    try {
      await actualizar({
        token: token.token,
        campaniaId,
        programa_cross_sell: value ? Number(value) : null,
      }).unwrap();
      dispatch(setAlert({ type: "success", message: "Diplomado sugerido actualizado" }));
      onDone();
    } catch (err) {
      dispatch(
        setAlert({
          type: "error",
          message: getApiErrorMessage(err, "No se pudo actualizar el diplomado sugerido."),
        }),
      );
    }
  };

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-2">
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="px-2 py-1 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0056D2] bg-white"
      >
        <option value="">Sin venta cruzada</option>
        {programas.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nombre}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={handleSave}
        disabled={isLoading}
        className="text-xs px-2 py-1 bg-[#0056D2] text-white rounded hover:bg-[#004BB5] disabled:opacity-60"
      >
        {isLoading ? "Guardando…" : "Guardar"}
      </button>
      <button
        type="button"
        onClick={onDone}
        className="text-xs px-2 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-50"
      >
        Cancelar
      </button>
    </div>
  );
}

// ── Row ──────────────────────────────────────────────────────────────

function TokenRow({
  token,
  campaniaId,
}: {
  token: TokenRegistroGratis;
  campaniaId: number;
}) {
  const dispatch = useAppDispatch();
  const [revocar, { isLoading: revocando }] =
    useRevocarTokenRegistroGratisMutation();
  const [confirming, setConfirming] = useState(false);
  const [editingCrossSell, setEditingCrossSell] = useState(false);
  const estado = estadoToken(token);
  const url = publicUrl(token);

  const handleRevocar = async () => {
    try {
      await revocar({ token: token.token, campaniaId }).unwrap();
      dispatch(setAlert({ type: "success", message: "Link revocado" }));
    } catch (err) {
      dispatch(
        setAlert({
          type: "error",
          message: getApiErrorMessage(err, "No se pudo revocar el link."),
        }),
      );
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 group">
      <Link2 className="w-4 h-4 mt-0.5 shrink-0 text-[#0056D2]" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          {url ? (
            <>
              <p className="text-sm font-medium text-gray-800 truncate">
                {url}
              </p>
              <CopyButton text={url} />
            </>
          ) : (
            <p className="text-sm text-red-600 truncate">
              Tipo de programa desconocido, no se pudo armar el link.
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap text-xs text-gray-400">
          <span>
            {token.usos_actuales} uso{token.usos_actuales !== 1 ? "s" : ""}
            {token.limite_usos ? ` / ${token.limite_usos}` : ""}
          </span>
          <span>· expira {formatFecha(token.expira_en)}</span>
          <span>· creado {formatFecha(token.created_at)}</span>
        </div>
        {editingCrossSell ? (
          <CrossSellEditor
            token={token}
            campaniaId={campaniaId}
            onDone={() => setEditingCrossSell(false)}
          />
        ) : (
          <div className="mt-1 flex items-center gap-1.5">
            <p className="text-xs text-indigo-600 truncate">
              {token.programa_cross_sell_nombre
                ? `Sugiere: ${token.programa_cross_sell_nombre}`
                : "Sin diplomado sugerido"}
            </p>
            {!token.revocado_en && (
              <button
                type="button"
                onClick={() => setEditingCrossSell(true)}
                title="Editar diplomado sugerido"
                className="p-0.5 rounded text-gray-400 hover:text-[#0056D2] hover:bg-[#F0F6FF] transition-colors shrink-0"
              >
                <Pencil className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>
      <span
        className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${estado.color}`}
      >
        {estado.label}
      </span>
      {!token.revocado_en && token.vigente && (
        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          {confirming ? (
            <div className="flex items-center gap-1">
              <span className="text-xs text-red-600">¿Revocar?</span>
              <button
                type="button"
                onClick={handleRevocar}
                disabled={revocando}
                className="text-xs px-2 py-0.5 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-60"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="text-xs px-2 py-0.5 border border-gray-300 rounded text-gray-600 hover:bg-gray-50"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="p-1.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Ban className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────────

interface Props {
  campaniaId: number;
}

export default function CampaniaCursoGratisTab({ campaniaId }: Props) {
  const [showForm, setShowForm] = useState(false);
  const { data, isLoading } = useGetTokensRegistroGratisQuery(campaniaId);

  const tokens = data ?? [];

  if (isLoading)
    return (
      <div className="py-16 flex flex-col items-center gap-2 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin" />
        <p className="text-sm">Cargando links de acceso gratis...</p>
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">
            {tokens.length} link{tokens.length !== 1 ? "s" : ""} de acceso
            gratis generado{tokens.length !== 1 ? "s" : ""}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            Comparte el link con un prospecto para que se autoregistre sin
            necesidad de cuenta previa y reciba acceso gratuito al programa de
            esta campaña.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#0056D2] text-white rounded-lg hover:bg-[#004BB5] transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            Generar link
          </button>
        )}
      </div>

      {/* Create form */}
      {showForm && (
        <GenerarForm
          campaniaId={campaniaId}
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* List */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {tokens.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Sin links de acceso gratis generados para esta campaña.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {tokens.map((t) => (
              <TokenRow key={t.id} token={t} campaniaId={campaniaId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
