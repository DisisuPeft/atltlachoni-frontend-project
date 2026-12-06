import { BaseModel } from "../base-interface";
import { ModulosInterface } from "../alumnos/inscription";

export interface SubmoduloEducativoForm extends BaseModel {
  titulo: string;
  descripcion?: string | null;
  orden?: number;
  path_class?: string | null;
}

export interface ModuloEducativoForm extends BaseModel {
  nombre: string;
  horas_teoricas: number;
  horas_practicas: number;
  horas_totales: number;
  creditos: number;

  submodulos: SubmoduloEducativoForm[];
}

export interface ProgramaEducativo extends BaseModel {
  nombre: string;
  descripcion?: string | null;
  ref: string | null;
  status: number; // 1 = activo, 0 = inactivo
  tipo_nombre: string | null;
  institucion_nombre?: string | null;
  modalidad?: string | null;
  modalidad_nombre: string | null;

  duracion_horas?: number | null;
  duracion_meses?: number | null;

  fecha_inicio?: string | null;
  fecha_fin?: string | null;

  horario?: string | null;

  costo_inscripcion?: number | null;
  costo_mensualidad?: number | null;
  costo_documentacion?: number | null;

  instructor?: number[];

  imagen_url?: string | null;
  banner_url?: string | null;

  modulos_obj: ModuloEducativoForm[];
  id: number;
}

export interface ProgramaEducativoForm extends BaseModel {
  nombre: string;
  descripcion?: string | null;

  tipo?: number | null;
  institucion?: number | null;
  modalidad?: number | null;

  duracion_horas?: number | null;
  duracion_meses?: number | null;

  fecha_inicio?: string | null;
  fecha_fin?: string | null;

  horario?: string | null;

  costo_inscripcion?: number | null;
  costo_mensualidad?: number | null;
  costo_documentacion?: number | null;

  instructor?: number[];

  imagen_url?: string | null;
  banner_url?: string | null;

  modulos: ModuloEducativoForm[];
  modulos_obj?: ModuloEducativoForm[];
}

export const programaInicial: ProgramaEducativoForm = {
  nombre: "",
  descripcion: "",
  tipo: null,
  institucion: null,
  modalidad: null,

  duracion_horas: null,
  duracion_meses: null,

  fecha_inicio: null,
  fecha_fin: null,

  horario: "",
  costo_inscripcion: null,
  costo_mensualidad: null,
  costo_documentacion: null,

  instructor: [],

  imagen_url: "",
  banner_url: "",

  modulos: [
    {
      nombre: "",
      horas_teoricas: 0,
      horas_practicas: 0,
      horas_totales: 0,
      creditos: 0,
      submodulos: [
        {
          titulo: "",
          descripcion: "",
          orden: 1,
        },
      ],
    },
  ],
};

export interface ProgramaSimple extends BaseModel {
  nombre: string;
}

export interface TipoProgramaGenerico extends BaseModel {
  nombre: string;
}

export interface ModalidadesGenerico extends BaseModel {
  name: string;
}

export interface UserStudentData {
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  genero: number;
  edad: number;
  fecha_nacimiento: string;
  telefono: string;
  email: string;
  status: number;
}

export interface EstudiantePerfilForm extends BaseModel {
  user: UserStudentData;
  user_obj?: UserStudentData;
  nivel_educativo: number | null;
  institucion: number | null;
  estado_pais: string | null;
  ciudad: string | null;
  status: number;
  especialidad: string;
  matricula: string;
  fecha_ingreso: string | null;
}

export const InitalUserValues: UserStudentData = {
  nombre: "",
  apellido_paterno: "",
  apellido_materno: "",
  genero: 0,
  edad: 0,
  fecha_nacimiento: "",
  telefono: "",
  email: "",
  status: 0,
  // roles: [],
};

export const estudiantePerfilInitialValues: EstudiantePerfilForm = {
  user: InitalUserValues,
  nivel_educativo: null,
  institucion: null,
  estado_pais: null,
  ciudad: null,
  status: 0,
  especialidad: "",
  matricula: "",
  fecha_ingreso: null,
};

export interface User {
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  genero: number;
  edad: number;
  fecha_nacimiento: string;
  telefono: string;
  email: string;
  status: number | null;
}

export interface EstudiantePerfil extends BaseModel {
  status: number;

  user: User;
  nivel_educativo_nombre: number | null;
  institucion_nombre: number | null;
  estado_pais_nombre: number | null;
  ciudad_nombre: number | null;
  user_nombre: string;
  user_genero: string;
  ref: string;
  especialidad: string;
  matricula: string;
  fecha_ingreso: string | null;
}

export interface EstudianteExistente {
  ref: string;
  nombre_completo: string;
  email: string;
  status: number;
  institucion: number | null;
}
/**Campanias */
export type CampaniaFormFields = {
  nombre: string;
  descripcion: string;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  programa: string | null;
  costo_asignado: number | null;
  // empresa: string | null;
  instituto: string | null;
  status: number;
};

export const initialCampaniaFormValues: CampaniaFormFields = {
  nombre: "",
  descripcion: "",
  fecha_inicio: null,
  fecha_fin: null,
  programa: null,
  costo_asignado: null,
  instituto: null,
  status: 1,
};

export interface Campania {
  id: number;
  nombre: string;
  descripcion?: string | null;
  fecha_inicio: string;
  fecha_fin: string;
  costo_asignado: string;
  institucion_nombre: string;
  programa_nombre: string;
  status: number;
  /** Solo lectura: configuraciones de Meta Ads vinculadas a esta campaña.
   * Para crear/editar/quitar usar el endpoint /campanias-anuncios-meta/. */
  anuncios_meta?: CampaniaAnuncioMeta[];
}

export interface CampaniaUpdateBody {
  nombre?: string;
  descripcion?: string | null;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  costo_asignado?: number | string | null;
  programa?: number;
  instituto?: number;
  status?: number;
}

export interface CampaniaPrograma {
  id: number;
  nombre: string;
}

/** Vincula un anuncio/conjunto/campaña de Meta Ads a una Campania del
 * sistema, para resolver programa/campaña de leads que llegan por
 * WhatsApp desde ese anuncio. */
export type NivelAnuncioMeta = "campaign" | "adset" | "ad";
export type PresupuestoTipoAnuncioMeta = "total" | "diario";

export interface CampaniaAnuncioMeta {
  id: number;
  campania: number;
  identificador: string;
  nivel: NivelAnuncioMeta;
  presupuesto_monto: string | null;
  presupuesto_tipo: PresupuestoTipoAnuncioMeta | null;
  status: number;
  created_at: string;
}

/** Segmento real del endpoint público — depende del tipo del programa
 * educativo de la campaña (Diplomado o Curso), nunca se adivina en el
 * frontend: se obtiene de `url_publica`. */
export type TipoProgramaRegistroGratis = "diplomado" | "curso";

/** Token para que un prospecto se autoregistre gratis a un programa
 * educativo (diplomado o curso) de una campaña, sin necesidad de login.
 * Se genera desde el detalle de la campaña y se comparte como
 * /{diplomado|curso}/{token}, según `url_publica`. */
export interface TokenRegistroGratis {
  id: number;
  token: string;
  campania: number;
  expira_en: string;
  limite_usos: number | null;
  revocado_en: string | null;
  created_at: string;
  usos_actuales: number;
  vigente: boolean;
  /** Ruta del endpoint público en el backend, ej. "/api/public/diplomado/{token}/".
   * De aquí se deriva el tipo (diplomado|curso); no se adivina. */
  url_publica: string;
  /** Diplomado de pago sugerido como venta cruzada en la landing pública.
   * null si el token no tiene uno configurado. */
  programa_cross_sell: number | null;
  programa_cross_sell_nombre: string | null;
}

/** Extrae "diplomado" o "curso" de `url_publica` (ej. "/api/public/diplomado/xxx/").
 * Regresa null si el formato no es el esperado, para no asumir un tipo incorrecto. */
export function tipoDeUrlPublica(
  urlPublica: string,
): TipoProgramaRegistroGratis | null {
  if (urlPublica.includes("/public/diplomado/")) return "diplomado";
  if (urlPublica.includes("/public/curso/")) return "curso";
  return null;
}

export interface GenerarTokenRegistroGratisBody {
  campaniaId: number;
  dias?: number;
  limite_usos?: number | null;
  /** id de un ProgramaEducativo de pago a sugerir como venta cruzada. */
  programa_cross_sell?: number | null;
}

/** Diplomado de pago sugerido en la landing pública como siguiente paso. */
export interface DiplomadoSugerido {
  ref: string;
  nombre: string;
  /** Ya viene truncada a 200 caracteres por el backend. */
  descripcion_corta: string;
}

export interface CursoGratisLanding {
  campania_nombre: string;
  programa_nombre: string;
  programa_descripcion: string | null;
  expira_en: string;
  imagen_url: string | null;
  banner_url: string | null;
  duracion_horas: number | null;
  duracion_meses: number | null;
  modalidad_nombre: string | null;
  institucion_nombre: string | null;
  /** Solo nombres de módulo, en orden; arreglo vacío si el programa no tiene. */
  temario: string[];
  diplomado_sugerido: DiplomadoSugerido | null;
}

export interface CursoGratisRegistroBody {
  token: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno?: string;
  email: string;
  telefono?: string;
}

export interface CursoGratisRegistroResponse {
  estudiante_ref: string;
  inscripcion_id: number;
  es_usuario_nuevo: boolean;
  email: string;
}

export interface CampaniaAnuncioMetaBody {
  campania: number;
  identificador: string;
  nivel?: NivelAnuncioMeta;
  presupuesto_monto?: number | null;
  presupuesto_tipo?: PresupuestoTipoAnuncioMeta | null;
  status?: number;
}

/**Campanias */
export type Pago = {
  id: string;
  estudiante: string;
  inscripcion: number;
  monto: string | null;
  referencia: string | null;
  periodo: string | null;
  notas: string | null;
  tipo_pago: number | null;
  tipo_pago_r: string | null;
  fecha_pago: string | null;
  fecha_vencimiento: string | null;
  metodo_pago: "efectivo" | "tarjeta" | "transferencia";
  estado: "pendiente" | "completado" | "parcial" | "vencido" | "cancelado";
  numero_pago: string | null;
  concepto: string | null;
};

export interface PagoFormData {
  tipo_pago: string[];
  monto: number;
  fecha_vencimiento?: string | null;
  metodo_pago?: string;
  notas?: string;
  concepto: string;
  num_mensualidades: number;
  fecha_primera_mensualidad: string;
  tiene_precio_custom: boolean;
  precios_custom: {
    costo_inscripcion: number | undefined;
    costo_mensualidad: number | undefined;
    costo_documentacion: number | undefined;
  };
  razon_precio_custom: string;
  campania: string | null;
}

export interface TipoPago {
  id: number;
  nombre: string;
}

export const InitalPagoForm = {
  tipo_pago: [],
  monto: 0,
  fecha_vencimiento: "",
  metodo_pago: "",
  notas: "",
  concepto: "",
  tiene_precio_custom: false,
  precios_custom: {
    costo_inscripcion: 0,
    costo_mensualidad: 0,
    costo_documentacion: 0,
  },
  razon_precio_custom: "",
  campania: null,
};

export interface ProgramaEducativoDetail {
  ref: string;
  nombre: string;
  descripcion: string;
  tipo: number;
  tipo_nombre: string;
  institucion: number;
  institucion_nombre: string;
  duracion_horas: number;
  duracion_meses: number;
  fecha_inicio: string; // o Date si prefieres convertirlo
  fecha_fin: string; // o Date
  horario: string;
  costo_inscripcion: string; // o number si conviertes decimal
  costo_mensualidad: string; // o number
  costo_documentacion: string; // o number
  instructor: number[]; // array de IDs
  modalidad: number;
  modalidad_nombre: string;
  imagen_url: string;
  banner_url: string;
  modulos: number[]; // array de IDs
  modulos_obj: ModulosInterface[];
}

export interface PlataformaImparticion {
  id: number;
  nombre: string;
}

export interface EnlaceClase {
  id: number;
  programa: number;
  link: string;
  fecha_imparticion: string;
  titulo: string;
  descripcion: string | null;
  plataforma: number | null;
  plataforma_detail: PlataformaImparticion | null;
  password_platform: string | null;
  created_at: string;
}

export interface EnlaceClaseBody {
  programa: string;
  titulo: string;
  link: string;
  fecha_imparticion: string;
  descripcion?: string | null;
  password_platform?: string | null;
}

export interface ComentarioSimple {
  id: number;
  comentario: string;
  padre: number | null;
  usuario: number;
  usuario_nombre: string | null;
  editado: number;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface Comentario {
  id: number;
  comentario: string;
  diplomado: number | null;
  diplomado_nombre: string | null;
  modulo: number | null;
  modulo_nombre: string | null;
  usuario: number;
  usuario_nombre: string | null;
  padre: number | null;
  editado: number;
  status: number;
  created_at: string;
  updated_at: string;
  respuestas: ComentarioSimple[];
}

export interface PlantillaConstancia {
  id: number;
  nombre: string;
  ponente_nombre: string;
  ponente_cargo: string;
  lugar: string;
  fondo_url: string | null;
  firma_url: string | null;
  created_at: string;
}

export interface Participante {
  id: number;
  ponencia: number;
  ponencia_titulo: string;
  user: number | null;
  nombre_completo: string;
  email: string;
  telefono: string | null;
  token: string | null;
  tiene_constancia: boolean;
  constancia_path: string | null;
  fecha_generacion: string | null;
  /** Id del Lead del CRM si el participante vino del registro público; null en altas manuales. */
  lead: number | null;
  email_enviado_en: string | null;
  created_at: string;
}

export interface PonenciaRegistroPublico {
  ref: string;
  titulo: string;
  tipo: string;
  fecha_evento: string | null;
}

export interface PonenciaRegistroPublicoResponse {
  id: number;
  nombre_completo: string;
  email: string;
  telefono: string | null;
  token: string;
}

export interface ConstanciaPublica {
  nombre_completo: string;
  ponencia_titulo: string;
  tipo_ponencia: string;
  fecha_evento: string;
  lugar_evento: string;
  fecha_generacion: string;
}

export interface Ponencia {
  id: number;
  ref: string;
  titulo: string;
  tipo: string;
  original_name: string;
  file_type: string;
  file_extension: string;
  mime_type: string;
  size: number;
  size_formatted: string;
  hls_status: "pending" | "processing" | "ready" | "failed" | null;
  preview_url: string | null;
  download_url: string | null;
  plantilla_constancia: number | null;
  fecha_evento: string | null;
  created_at: string;
}

export interface ModuloConMateriales {
  modulo_id: number | null;
  modulo_nombre: string | null;
  materiales: Material[];
}

export interface CampaniaOpcion {
  id: number;
  nombre: string;
}

/**
 * Forma que regresa GET /materiales/?programa= para Administrador, Tutor o
 * Docente: incluye TODOS los módulos del programa (aunque no tengan
 * materiales) y resuelve la campaña automáticamente cuando el programa solo
 * tiene una. Para Alumno el backend sigue regresando el arreglo plano de
 * siempre (ModuloConMateriales[]); eso se normaliza a esta misma forma en
 * `transformResponse` para no duplicar el endpoint.
 */
export interface MaterialesProgramaResponse {
  programa_id: number | null;
  programa_nombre: string | null;
  campania_id: number | null;
  campania_nombre: string | null;
  requiere_seleccion_campania: boolean;
  campanias_disponibles: CampaniaOpcion[];
  modulos: ModuloConMateriales[];
}

export interface ProgramaDestacado {
  id: number;
  ref?: string;
  nombre: string;
  descripcion?: string;
  imagen_url?: string | null;
  banner_url?: string | null;
  total_inscritos?: number;
  probabilidad?: number;
  instituto?: number | string | null;
  instituto_nombre?: string | null;
}

export interface ModuloMaterial {
  modulo_id: number;
  modulo_nombre: string;
  horas_teoricas: number;
  horas_practicas: number;
  horas_totales: number;
  creditos: string;
  materiales: Material[];
}

export type TipoRecurso =
  | "video"
  | "lectura"
  | "documento"
  | "audio"
  | "link"
  | "otro";

export interface Material {
  id: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  status: number;
  original_name: string;
  titulo?: string | null;
  tipo_recurso?: TipoRecurso | null;
  obligatorio?: boolean;
  publicado?: boolean;
  storage_name: string;
  mime_type: string;
  size: number;
  size_formatted: string;
  path: string;
  file_type: string;
  file_extension: string;
  hls_status: "pending" | "processing" | "ready" | "failed" | null;
  description: string | null;
  is_public: boolean;
  download_url: string | null;
  preview_url: string | null;
  created_by_id: number | null;
  deleted_by_id: number | null;
  edited_by_id: number | null;
  owner_id: number | null;
  uploaded_by: number | null;
  uploaded_by_id: number | null;
  uploaded_by_nombre: string | null;
  modulo: number | null;
  modulo_nombre: string | null;
  programa_id: string | null;
  submodulo: number | null;
  submodulo_nombre: string | null;
  campania_id: number | null;
  campania_nombre: string | null;
}

export interface Actividad {
  id: number;
  nombre: string;
  descripcion: string | null;
  programa: string | null;
  programa_nombre: string | null;
  modulo: number | null;
  modulo_nombre: string | null;
  submodulo: number | null;
  submodulo_nombre: string | null;
  campania: number | null;
  campania_nombre: string | null;
  fecha_limite: string | null;
  permite_entrega_tardia: boolean;
  // DecimalField del backend — llega como string ("100.00"), no como number.
  calificacion_maxima: string;
  total_entregas: number;
  created_at?: string;
}

export interface ActividadBody {
  nombre: string;
  descripcion?: string;
  programa?: number | string | null;
  modulo?: number | null;
  submodulo?: number | null;
  campania?: number | null;
  fecha_limite?: string | null;
  permite_entrega_tardia?: boolean;
  calificacion_maxima?: number;
}

export interface ArchivoAdicionalEntrega {
  id: number;
  original_name: string;
  mime_type: string;
  size: number;
  size_formatted: string;
  file_type: string;
  download_url: string | null;
  preview_url: string | null;
  created_at: string;
}

export interface EntregaActividad {
  id: number;
  original_name: string;
  mime_type: string;
  size: number;
  size_formatted: string;
  file_type: string;
  // Opcionales: el backend los agregó recientemente y puede que todavía no
  // los regrese en todos los ambientes (p. ej. antes de aplicar la migración).
  file_extension?: string;
  download_url: string | null;
  preview_url: string | null;
  archivos_adicionales?: ArchivoAdicionalEntrega[];
  actividad: number;
  actividad_nombre: string;
  estudiante: number;
  estudiante_nombre?: string | null;
  comentario: string | null;
  entregado_tarde: boolean;
  calificacion: number | null;
  retroalimentacion: string | null;
  calificado_por: number | null;
  calificado_en: string | null;
  esta_calificada: boolean;
  created_at?: string;
}

export interface InscripcionBody {
  monto_inicial?: number;
  fecha_pago_inicial?: string;
  fecha_primera_mensualidad?: string;
  notas?: string;
  numero_parcialidades?: number;
  costo_inscripcion?: number;
  costo_mensualidad?: number;
  costo_documentacion?: number;
  notas_precio_custom?: string;
}

export interface ComprobantePago {
  id: number;
  inscripcion: number;
  pago: number | null;
  archivo_url: string;
  original_name: string;
  mime_type: string;
  size: number;
  monto_visible: string | null;
  banco_origen: string | null;
  referencia: string | null;
  notas: string | null;
  subido_por: number;
  subido_por_nombre: string | null;
  created_at: string;
}

export interface MiPagoItem {
  id: number;
  concepto: string;
  tipo_pago: "Inscripcion" | "Documentacion" | "Mensualidad" | string;
  monto: string;
  estado: "completado" | "pendiente" | string;
  fecha_vencimiento: string | null;
  fecha_pago: string | null;
  numero_pago: number | null;
  periodo: string | null;
}

export interface MiInscripcionPagos {
  inscripcion_id: number;
  programa: string;
  campania: string;
  total: string;
  pagado: string;
  pendiente: string;
  pagos: MiPagoItem[];
}

// ── Inscripciones por estudiante (admin view) ──────────────────────────────

export interface PagoInscripcion {
  id: number;
  inscripcion: number;
  tipo_pago: string;
  tipo_pago_r: string;
  monto: string;
  fecha_pago: string | null;
  fecha_vencimiento: string | null;
  estado: "completado" | "pendiente" | string;
  metodo_pago: number | null;
  metodo_pago_r: string | null;
  referencia: string | null;
  comprobante: number | null;
  periodo: string | null;
  numero_pago: number | null;
  notas: string | null;
  concepto: string | null;
}

// ── Estado de cuenta / Cartera vencida ────────────────────────────────────

/** Calculado por el backend; usar tal cual para el badge, no derivarlo de los pagos. */
export type EstadoCobro =
  | "Liquidado"
  | "Al corriente"
  | "Próximo a vencer"
  | "Vencido"
  | "Fecha pendiente"
  | "Sin cobro"
  | "Estatus por actualizar";

export interface EstadoCuentaInscripcion {
  inscripcion_id: number;
  campania: string;
  programa: string;
  estatus: string;
  estado_cobro: EstadoCobro | string;
  /** Agregado de toda la inscripción. */
  total_pagado: string;
  /** Agregado de toda la inscripción. */
  saldo_pendiente: string;
  pagos: PagoInscripcion[];
}

export interface CarteraVencidaParams {
  instituto?: number;
  campania?: number;
  search?: string;
  dias_min?: number;
  /** Default 100, tope 500 en backend. */
  limit?: number;
}

export interface CarteraVencidaPago {
  pago_id: number;
  estudiante_ref: string;
  estudiante_nombre: string;
  /** Informativo: un alumno desactivado sigue apareciendo y contando en `resumen`. */
  estudiante_activo: boolean;
  matricula: string | null;
  campania: string;
  programa: string;
  concepto: string | null;
  periodo: string | null;
  monto: string;
  fecha_vencimiento: string;
  dias_vencido: number;
  saldo_pendiente_inscripcion: string;
}

export interface CarteraVencidaResponse {
  /** Refleja el total filtrado completo, sin aplicar `limit`. */
  resumen: {
    total_pagos_vencidos: number;
    monto_total_vencido: string;
    total_estudiantes_afectados: number;
  };
  pagos: CarteraVencidaPago[];
}

export interface CampaniaObj {
  id: number;
  nombre: string;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  costo_asignado: string | null;
  status: number;
  programa_nombre: string | null;
  institucion_nombre: string | null;
}

export interface InscripcionEstudianteDetail {
  id: number;
  fecha_inscripcion: string;
  pagos: PagoInscripcion[];
  campania_obj: CampaniaObj | null;
  tiene_precio_custom: boolean;
  costo_inscripcion_acordado: string | null;
  costo_mensualidad_acordado: string | null;
  costo_documentacion_acordado: string | null;
  notas_precio_custom: string | null;
}

export interface ConstanciaEstudio {
  id: number;
  alumno_nombre: string;
  programa_nombre: string;
  tiene_constancia: boolean;
  fecha_generacion: string | null;
}

export interface EventoShowInterface {
  nombre: string;
  descripcion: string;
  campania: string;
  empresa: string;
  instituto: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  ubicacion: string;
  tipo: string;
}

// ─── Evaluaciones ─────────────────────────────────────────────────────────────

export interface TipoExamen {
  id: number;
  name: string;
}

export interface TipoPregunta {
  id: number;
  name: string;
}

export interface OpcionAdmin {
  id: number;
  text: string;
  is_correct: boolean;
  letra: string | null;
  orden: number;
}

export interface Pregunta {
  id: number;
  enunciado: string;
  tipo_obj: TipoPregunta | null;
  puntaje_maximo: string;
  /** Si es true, aunque tenga opciones no se autocalifica: queda pendiente de revisión. */
  calificacion_manual: boolean;
  opciones: OpcionAdmin[];
}

export interface Examen {
  id: number;
  name: string;
  fecha: string;
  duracion_minutos: number | null;
  max_intentos: number;
  tipo_examen_obj: TipoExamen | null;
}

export interface ExamenDetalle extends Examen {
  preguntas: Pregunta[];
}

export interface CalificacionExamen {
  id: number;
  calificacion: string;
  estudiante_obj: { id: number; nombre: string } | null;
  examen_obj: Examen | null;
}

export interface ResultadoExamen {
  id: number;
  estudiante: number;
  estudiante_nombre: string;
  calificacion: string;
  pendiente_revision: boolean;
  intento: number;
}

export interface CredencialEstudiantil {
  id: number;
  inscripcion: number;
  token: string;
  tiene_credencial: boolean;
  vigente: boolean;
  alumno_nombre: string;
  programa_nombre: string;
  fecha_generacion: string | null;
  vigente_desde: string | null;
  vigente_hasta: string | null;
  revocada_en: string | null;
  created_at: string;
}

export interface CredencialPublica {
  alumno_nombre: string;
  programa_nombre: string;
  vigente_desde: string;
  vigente_hasta: string;
  vigente: boolean;
  fecha_generacion: string;
}

export interface CreateExamenBody {
  name: string;
  programa_educativo: number;
  campania?: number;
  tipo_examen: number;
  fecha: string;
  duracion_minutos?: number | null;
  max_intentos?: number;
}

export type UpdateExamenBody = Partial<CreateExamenBody>;

export interface CreatePreguntaBody {
  examen: number;
  enunciado: string;
  tipo: number;
  puntaje_maximo?: number;
  calificacion_manual?: boolean;
}

export type UpdatePreguntaBody = Partial<CreatePreguntaBody>;

export interface CreateOpcionBody {
  pregunta: number;
  text: string;
  is_correct: boolean;
  letra?: string | null;
  orden?: number;
}

export type UpdateOpcionBody = Partial<CreateOpcionBody>;

export interface CreateTipoExamenBody {
  name: string;
}

export interface CreateTipoPreguntaBody {
  name: string;
}

// ─── Evaluaciones (Estudiante) ────────────────────────────────────────────────

export interface ExamenItem {
  id: number;
  name: string;
  fecha: string;
  duracion_minutos: number | null;
  max_intentos: number;
  tipo_examen_obj: { id: number; name: string } | null;
}

export interface OpcionItem {
  id: number;
  text: string;
  letra: string | null;
  orden: number;
}

export interface PreguntaItem {
  id: number;
  enunciado: string;
  tipo_obj: { id: number; name: string } | null;
  puntaje_maximo: string;
  opciones: OpcionItem[];
}

export interface ExamenDetalleEstudiante extends ExamenItem {
  intento_actual: number;
  intentos_restantes: number;
  preguntas: PreguntaItem[];
}

export interface EnviarRespuestasRequest {
  respuestas: (
    | { pregunta: number; opcion_elegida: number }
    | { pregunta: number; respuesta_texto: string }
  )[];
}

export interface EnviarRespuestasResponse {
  message: string;
  intento: number;
  total_preguntas: number;
  correctas?: number;
  calificacion?: number;
  pendiente_revision: boolean;
}

export interface RespuestaEstudiante {
  id: number;
  respuesta_texto: string | null;
  calificacion: number | null;
  opcion_elegida?: number | null;
  opcion_elegida_obj: OpcionItem | null;
  calificado_por?: { id: number; nombre: string } | null;
  calificado_en?: string | null;
  esta_calificada: boolean;
  /** true = el sistema la calificó solo; false = requiere (o recibió) revisión de docente/admin. */
  autocalificada: boolean;
  es_correcta: boolean | null;
}

export interface IntentoCalificacion {
  intento: number;
  calificacion: number | null;
  pendiente_revision: boolean;
  respuestas: RespuestaEstudiante[];
}

export interface MiCalificacion {
  examen: string;
  max_intentos: number;
  intentos_usados: number;
  intentos: IntentoCalificacion[];
}

export interface RespuestaPendiente {
  id: number;
  estudiante_nombre: string;
  pregunta_enunciado: string;
  examen_nombre: string;
  respuesta_texto: string | null;
  /** Presente cuando es opción múltiple con calificacion_manual=true. */
  opcion_elegida?: number | null;
  calificacion: number | null;
  calificado_por: string | null;
  calificado_en: string | null;
  esta_calificada: boolean;
  autocalificada?: boolean;
}

// ─── Maestros (Plantilla Docente) ─────────────────────────────────────────────

export interface UserMaestroData {
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  genero: number;
  telefono: string;
  email: string;
}

export interface MaestroPerfil extends BaseModel {
  ref: string;
  status: number;
  user_nombre: string;
  user_genero: string;
  numero_cedula: string | null;
  nivel_educativo_nombre: string | null;
  institucion_nombre: string | null;
  tiene_certificado: boolean;
}

export interface MaestroPerfilForm extends BaseModel {
  ref?: string;
  user: UserMaestroData;
  user_obj?: UserMaestroData;
  tiene_certificado: boolean;
  numero_cedula: string;
  nivel_educativo: number | null;
  institucion: number | null;
  estado_pais: number | null;
  ciudad: number | null;
  status: number;
}

export const maestroPerfilInitialValues: MaestroPerfilForm = {
  user: {
    nombre: "",
    apellido_paterno: "",
    apellido_materno: "",
    genero: 0,
    telefono: "",
    email: "",
  },
  tiene_certificado: false,
  numero_cedula: "",
  nivel_educativo: null,
  institucion: null,
  estado_pais: null,
  ciudad: null,
  status: 1,
};

export interface ProgramaDocenteModulo {
  id: number;
  nombre: string;
}

export interface ProgramaDocente {
  ref: string;
  nombre: string;
  tipo: string;
  banner_url: string;
  imagen_url: string;
  duracion: number;
  modulos: ProgramaDocenteModulo[];
}

export interface MisProgramasDocenteResponse {
  countProgramas: number;
  programas: ProgramaDocente[];
}

export type ProgramasMaestroResponse =
  | ProgramaDocente[]
  | MisProgramasDocenteResponse;

export interface SolicitudInformacionInput {
  nombre: string;
  apellido_paterno: string;
  apellido_materno?: string;
  correo: string;
  telefono: string;
  programa_ref: string;
  mensaje?: string;
}

export interface SolicitudInformacionResponse {
  message: string;
  uuid: string;
}
