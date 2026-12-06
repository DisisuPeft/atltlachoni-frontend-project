"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  useGetCursoGratisLandingQuery,
  useRegistrarCursoGratisMutation,
} from "@/redux/features/control-escolar/campaniasApiSlice";
import { useSolicitudInformacionMutation } from "@/redux/features/control-escolar/programasApiSlice";
import type {
  TipoProgramaRegistroGratis,
  DiplomadoSugerido,
} from "@/redux/features/types/control-escolar/type";
import Footer from "@/app/ui/landing-cinfa/footer";
import {
  Loader2,
  AlertCircle,
  CheckCircle,
  Mail,
  User,
  Phone,
  GraduationCap,
  Clock,
  Monitor,
  BookOpenCheck,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

const TIPO_LABEL: Record<TipoProgramaRegistroGratis, string> = {
  diplomado: "Diplomado",
  curso: "Curso",
};

const inputClass =
  "w-full h-11 pl-10 pr-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] focus:ring-2 focus:ring-[#0F4C75]/15 bg-white transition-colors";

function formatFecha(iso: string | null) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatDuracion(horas: number | null, meses: number | null) {
  const partes: string[] = [];
  if (horas) partes.push(`${horas} horas`);
  if (meses) partes.push(`${meses} ${meses === 1 ? "mes" : "meses"}`);
  return partes.join(" · ") || null;
}

// Recurso visual institucional para cuando el programa no tiene
// imagen/banner cargado (mismo patrón que usa diplomados-section.tsx,
// con un resplandor dorado más marcado y un sello decorativo para que
// no se sienta "vacío" sin foto real).
function HeroFallbackPattern() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(315deg, rgba(255,255,255,0.06) 25%, transparent 25%)",
          backgroundPosition: "0 0, 24px 24px",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(215,162,42,0.28), transparent 42%), radial-gradient(circle at 85% 75%, rgba(47,127,177,0.35), transparent 50%)",
        }}
      />
      <GraduationCap
        className="hidden lg:block absolute -right-16 -bottom-16 w-[28rem] h-[28rem] text-white/[0.06]"
        strokeWidth={0.8}
      />
    </div>
  );
}

// ── Mini-formulario de "quiero información del diplomado" ──────────────
// Reusa el endpoint público ya existente (/public/solicitar-informacion/,
// el mismo que usa la landing principal de CINFA), fijando el programa al
// diplomado sugerido por el token. Si el prospecto ya se registró gratis,
// se precargan sus datos para no pedírselos dos veces.

interface PrefillContacto {
  nombre: string;
  apellido_paterno: string;
  apellido_materno?: string;
  correo: string;
  telefono?: string;
}

function DiplomadoCrossSellCard({
  diplomado,
  prefill,
  destacado,
}: {
  diplomado: DiplomadoSugerido;
  prefill?: PrefillContacto;
  destacado?: boolean;
}) {
  const [solicitar, { isLoading }] = useSolicitudInformacionMutation();
  const [form, setForm] = useState({
    nombre: prefill?.nombre ?? "",
    apellido_paterno: prefill?.apellido_paterno ?? "",
    correo: prefill?.correo ?? "",
    telefono: prefill?.telefono ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.apellido_paterno.trim() || !form.correo.trim()) {
      setError("Nombre, apellido paterno y correo son obligatorios.");
      return;
    }
    setError(null);
    try {
      await solicitar({
        nombre: form.nombre.trim(),
        apellido_paterno: form.apellido_paterno.trim(),
        correo: form.correo.trim(),
        telefono: form.telefono.trim() || "",
        programa_ref: diplomado.ref,
        mensaje: "Solicitud generada desde landing de acceso gratis.",
      }).unwrap();
      setEnviado(true);
    } catch {
      setError("No se pudo enviar tu solicitud. Intenta de nuevo.");
    }
  };

  return (
    <div
      className={`rounded-2xl border p-6 lg:p-8 ${
        destacado
          ? "border-[#2F7FB1]/30 bg-gradient-to-br from-[#0F4C75]/5 to-[#2F7FB1]/5"
          : "border-gray-100 bg-white"
      }`}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-600">
        <GraduationCap className="w-3.5 h-3.5" />
        Tu siguiente paso
      </span>
      <h3 className="mt-2 text-xl font-semibold text-gray-900 leading-snug">
        {diplomado.nombre}
      </h3>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">
        {diplomado.descripcion_corta}
      </p>

      {enviado ? (
        <div className="mt-5 flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <p className="text-sm text-green-800">
            ¡Listo! Un asesor académico te contactará para contarte más del
            diplomado.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Nombre"
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="h-10 px-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] bg-white"
            />
            <input
              type="text"
              placeholder="Apellido paterno"
              value={form.apellido_paterno}
              onChange={(e) =>
                setForm((f) => ({ ...f, apellido_paterno: e.target.value }))
              }
              className="h-10 px-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] bg-white"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              type="email"
              placeholder="Correo electrónico"
              value={form.correo}
              onChange={(e) => setForm((f) => ({ ...f, correo: e.target.value }))}
              className="h-10 px-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] bg-white"
            />
            <input
              type="tel"
              placeholder="Teléfono"
              value={form.telefono}
              onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))}
              className="h-10 px-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] bg-white"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 flex items-center justify-center gap-2 bg-[#0F4C75] hover:bg-[#2F7FB1] text-white text-sm font-semibold rounded-lg disabled:opacity-60 transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
            Quiero información del diplomado
          </button>
        </form>
      )}
    </div>
  );
}

// ── Vista principal ─────────────────────────────────────────────────────

interface Props {
  tipo: TipoProgramaRegistroGratis;
  token: string;
}

export default function RegistroGratisView({ tipo, token }: Props) {
  const {
    data: landing,
    isLoading,
    isError,
    error: landingError,
  } = useGetCursoGratisLandingQuery({ tipo, token }, { skip: !token });

  const [registrar, { isLoading: registrando }] =
    useRegistrarCursoGratisMutation();

  const [nombre, setNombre] = useState("");
  const [apellidoPaterno, setApellidoPaterno] = useState("");
  const [apellidoMaterno, setApellidoMaterno] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{
    email: string;
    esUsuarioNuevo: boolean;
  } | null>(null);

  const notFound = (landingError as { status?: number })?.status === 404;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !apellidoPaterno.trim() || !email.trim()) {
      setFormError("Nombre, apellido paterno y correo son obligatorios.");
      return;
    }
    setFormError(null);
    try {
      const result = await registrar({
        tipo,
        token,
        nombre: nombre.trim(),
        apellido_paterno: apellidoPaterno.trim(),
        apellido_materno: apellidoMaterno.trim() || undefined,
        email: email.trim(),
        telefono: telefono.trim() || undefined,
      }).unwrap();
      setResultado({
        email: result.email,
        esUsuarioNuevo: result.es_usuario_nuevo,
      });
    } catch (err) {
      const e = err as {
        status?: number;
        data?: Record<string, unknown> & { detail?: string };
      };
      if (e.status === 429) {
        setFormError(
          "Se alcanzó el límite de registros por ahora. Intenta de nuevo más tarde.",
        );
      } else if (e.status === 404) {
        setFormError("Este link ya no está disponible.");
      } else {
        const body = e.data;
        const fieldError =
          body &&
          Object.values(body).find(
            (v) => Array.isArray(v) && typeof v[0] === "string",
          );
        setFormError(
          (fieldError as string[] | undefined)?.[0] ??
            body?.detail ??
            "No se pudo completar el registro. Intenta de nuevo.",
        );
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm">Cargando…</p>
      </div>
    );
  }

  if (isError || !landing) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white border border-red-100 rounded-2xl shadow-sm p-8 flex flex-col items-center gap-4 text-center max-w-md">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <p className="font-semibold text-gray-800">
              {notFound ? "Link no disponible" : "No se pudo cargar la información"}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {notFound
                ? "Este link ya expiró, fue revocado o llegó a su límite de registros."
                : "Intenta de nuevo más tarde."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const duracion = formatDuracion(landing.duracion_horas, landing.duracion_meses);
  const heroImg = landing.banner_url || landing.imagen_url;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="flex items-center gap-3 px-6 lg:px-8 py-4 border-b border-gray-100 bg-white">
        <Image
          src="/assets/logos/Logo CINFA-01.webp"
          alt="CINFA"
          width={36}
          height={36}
        />
        <span className="text-lg font-bold text-gray-900">CINFA</span>
        <span className="text-gray-300 mx-1">·</span>
        <span className="text-sm text-gray-500">
          {TIPO_LABEL[tipo]} con acceso gratuito
        </span>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#0A3A5A_0%,#0F4C75_55%,#2F7FB1_100%)]">
            {heroImg ? (
              <>
                <Image
                  src={heroImg}
                  alt={landing.programa_nombre}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0A3A5A]/92 via-[#0F4C75]/85 to-[#2F7FB1]/60" />
              </>
            ) : (
              <HeroFallbackPattern />
            )}
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8 pt-16 pb-20 lg:pt-20 lg:pb-24">
            {/* Tipo de programa — lo primero que se debe entender */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex flex-wrap items-center gap-3 mb-6"
            >
              <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-[#0A3A5A] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/20">
                <GraduationCap className="w-3.5 h-3.5" />
                {TIPO_LABEL[tipo]}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 text-white/90 px-4 py-1.5 rounded-full text-xs font-medium border border-white/25 backdrop-blur-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                Acceso gratuito · {landing.institucion_nombre ?? "CINFA"}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight max-w-3xl"
            >
              {landing.programa_nombre}
            </motion.h1>

            {landing.programa_descripcion && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18, ease: "easeOut" }}
                className="mt-5 text-base md:text-lg text-white/85 max-w-2xl leading-relaxed"
              >
                {landing.programa_descripcion}
              </motion.p>
            )}

            {/* Trust badges — solo con datos reales */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.26, ease: "easeOut" }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {duracion && (
                <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/85 text-sm px-3.5 py-1.5 rounded-full backdrop-blur-sm">
                  <Clock className="w-3.5 h-3.5" />
                  {duracion}
                </span>
              )}
              {landing.modalidad_nombre && (
                <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/85 text-sm px-3.5 py-1.5 rounded-full backdrop-blur-sm">
                  <Monitor className="w-3.5 h-3.5" />
                  {landing.modalidad_nombre}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/85 text-sm px-3.5 py-1.5 rounded-full backdrop-blur-sm">
                Sin costo
              </span>
            </motion.div>

            {landing.expira_en && (
              <p className="mt-6 text-white/60 text-xs">
                Disponible hasta {formatFecha(landing.expira_en)}
              </p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: "easeOut" }}
              className="mt-8"
            >
              <a
                href="#registro"
                className="inline-flex items-center gap-2 bg-white text-[#0F4C75] px-7 py-3.5 rounded-lg text-base font-bold hover:bg-white/95 transition-colors shadow-xl"
              >
                Quiero mi acceso gratis
                <ArrowRight className="w-4 h-4" />
              </a>
            </motion.div>
          </div>
        </section>

        {/* Temario — solo si el backend regresó módulos reales */}
        {landing.temario.length > 0 && (
          <section className="py-16 lg:py-20 bg-slate-50">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
              <div className="flex items-center gap-2 mb-6">
                <BookOpenCheck className="w-5 h-5 text-[#0F4C75]" />
                <h2 className="text-2xl font-semibold text-gray-900">
                  Qué vas a aprender
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {landing.temario.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-white rounded-xl border border-gray-100 p-4"
                  >
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#0F4C75]/10 flex items-center justify-center">
                      <CheckCircle className="w-3.5 h-3.5 text-[#0F4C75]" />
                    </span>
                    <p className="text-sm text-gray-700 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Teaser de venta cruzada, antes del registro — construye el relato
            de que este programa gratuito es la puerta a algo más completo.
            Tarjeta con color/ícono propio para que no se pierda como texto
            plano entre dos secciones blancas. */}
        {landing.diplomado_sugerido && !resultado && (
          <section className="py-14 lg:py-20 bg-gradient-to-br from-[#0A3A5A] via-[#0F4C75] to-[#2F7FB1]">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl p-6 lg:p-8">
                <div className="shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg">
                  <GraduationCap className="w-7 h-7 text-[#0A3A5A]" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Tu siguiente paso
                  </span>
                  <p className="mt-1 text-white text-lg font-semibold leading-snug">
                    {landing.diplomado_sugerido.nombre}
                  </p>
                  <p className="mt-1.5 text-sm text-white/70 leading-relaxed">
                    Este {TIPO_LABEL[tipo].toLowerCase()} es tu primer paso hacia
                    este diplomado completo. Regístrate gratis y te contamos
                    cómo continuar.
                  </p>
                </div>
                <a
                  href="#registro"
                  className="shrink-0 inline-flex items-center justify-center gap-2 bg-white text-[#0F4C75] px-5 py-3 rounded-xl text-sm font-bold hover:bg-white/95 transition-colors shadow-lg"
                >
                  Empezar gratis
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Registro */}
        <section id="registro" className="py-16 lg:py-24 bg-white">
          <div className="max-w-md mx-auto px-6">
            {resultado ? (
              <div className="flex flex-col gap-8">
                <div className="bg-green-50 border border-green-100 rounded-2xl p-6 flex flex-col items-center gap-3 text-center">
                  <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <CheckCircle className="w-7 h-7 text-green-500" />
                  </div>
                  <p className="font-semibold text-gray-900">¡Registro exitoso!</p>
                  {resultado.esUsuarioNuevo ? (
                    <p className="text-sm text-gray-600">
                      Revisa tu correo en{" "}
                      <span className="font-medium text-gray-800">
                        {resultado.email}
                      </span>{" "}
                      para activar tu cuenta y entrar a la plataforma.
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600">
                      Ya tenías cuenta con{" "}
                      <span className="font-medium text-gray-800">
                        {resultado.email}
                      </span>
                      , inicia sesión normalmente para ver el contenido.
                    </p>
                  )}
                </div>

                {/* Momento de mayor conversión: ya es un lead cálido. */}
                {landing.diplomado_sugerido && (
                  <DiplomadoCrossSellCard
                    diplomado={landing.diplomado_sugerido}
                    destacado
                    prefill={{
                      nombre,
                      apellido_paterno: apellidoPaterno,
                      correo: email,
                      telefono,
                    }}
                  />
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-100 shadow-xl rounded-2xl p-7 lg:p-8">
                <h2 className="text-lg font-semibold text-gray-900">
                  Regístrate para acceder gratis
                </h2>
                <p className="text-sm text-gray-500 mt-1 mb-5">
                  Solo toma un minuto. Te enviaremos el acceso a tu correo.
                </p>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Nombre(s)"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Apellido paterno"
                      value={apellidoPaterno}
                      onChange={(e) => setApellidoPaterno(e.target.value)}
                      className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] focus:ring-2 focus:ring-[#0F4C75]/15 bg-white transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Apellido materno"
                      value={apellidoMaterno}
                      onChange={(e) => setApellidoMaterno(e.target.value)}
                      className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0F4C75] focus:ring-2 focus:ring-[#0F4C75]/15 bg-white transition-colors"
                    />
                  </div>

                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="Correo electrónico"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      placeholder="Teléfono (opcional)"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-red-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={registrando}
                    className="w-full h-11 flex items-center justify-center gap-2 bg-[#0F4C75] hover:bg-[#2F7FB1] text-white text-sm font-semibold rounded-lg disabled:opacity-50 transition-colors"
                  >
                    {registrando && <Loader2 className="w-4 h-4 animate-spin" />}
                    Registrarme gratis
                  </button>

                  <p className="text-center text-xs text-gray-400">
                    Sin costo, sin tarjeta. Solo necesitamos tu correo para
                    darte acceso.
                  </p>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
