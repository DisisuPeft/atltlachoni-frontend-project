// ─── Postventa ────────────────────────────────────────────────────────────────
//
// Contratos del módulo de postventa (seguimiento de alumnos ya inscritos).
// Los nombres de campo salen del flujo acordado con backend; los que no venían
// explícitos están marcados como opcionales para que la UI degrade sin romperse.
// Si el serializer real difiere, este es el único archivo de tipos a ajustar.

export interface EtapaPostventa {
  id: number;
  nombre: string;
  orden?: number;
  color?: string | null;
  es_final?: boolean;
}

export interface CuentaPostventa {
  id: number;
  inscripcion: number;
  etapa: number;
  etapa_nombre?: string;
  tutor: number | null;
  tutor_nombre?: string | null;
  estudiante_nombre?: string;
  /** uuid del estudiante: enlaza a /dashboard/control-escolar/alumnos/{ref} */
  estudiante_ref?: string;
  programa_nombre?: string | null;
  campania_nombre?: string | null;
  instituto_nombre?: string | null;
  dias_sin_contacto: number | null;
  ultima_interaccion: string | null;
  tareas_pendientes?: number;
  fecha_ingreso_etapa?: string | null;
  created_at?: string;
}

export interface TableroColumna {
  etapa: EtapaPostventa;
  cuentas: CuentaPostventa[];
  total?: number;
}

/** Filtros compartidos por tablero y reportes (viajan como query params). */
export interface PostventaFiltros {
  etapa?: number;
  instituto?: number;
  campania?: number;
}

export interface TipoInteraccion {
  id: number;
  nombre: string;
  requiere_duracion: boolean;
  requiere_telefono: boolean;
}

export interface EstadoInteraccion {
  id: number;
  nombre: string;
}

export interface InteraccionPostventa {
  id: number;
  cuenta: number;
  tipo: number;
  tipo_nombre?: string;
  estado: number;
  estado_nombre?: string;
  descripcion?: string | null;
  duracion_minutos?: number | null;
  numero_telefono?: string | null;
  fecha?: string;
  usuario_nombre?: string | null;
  created_at?: string;
}

export interface InteraccionPostventaForm {
  tipo: number;
  estado: number;
  descripcion: string;
  duracion_minutos?: number;
  numero_telefono?: string;
}

export type EstadoTarea = "pendiente" | "completada" | "descartada";
export type OrigenTarea = "manual" | "regla";

export interface TareaPostventa {
  id: number;
  cuenta: number;
  titulo: string;
  descripcion?: string | null;
  /** read-only: cambia solo con /completar/ o /descartar/ */
  estado: EstadoTarea;
  origen: OrigenTarea;
  fecha_vencimiento?: string | null;
  asignado_a?: number | null;
  asignado_nombre?: string | null;
  estudiante_nombre?: string;
  estudiante_ref?: string;
  etapa_nombre?: string;
  created_at?: string;
}

export interface TareaPostventaForm {
  cuenta: number;
  titulo: string;
  descripcion?: string;
  fecha_vencimiento?: string;
}

export interface HistorialEtapaPostventa {
  id: number;
  etapa_anterior: number | null;
  etapa_anterior_nombre?: string | null;
  etapa_nueva: number;
  etapa_nueva_nombre?: string;
  usuario_nombre?: string | null;
  fecha: string;
  comentario?: string | null;
}

/** Sección "Postventa" de la ficha: una cuenta por inscripción. */
export interface CuentaEstudiantePostventa extends CuentaPostventa {
  inscripcion_id?: number;
}

export interface ReglaPostventa {
  id: number;
  nombre: string;
  descripcion?: string | null;
  etapa: number | null;
  etapa_nombre?: string | null;
  dias_sin_contacto: number | null;
  titulo_tarea: string;
  activa: boolean;
}

export type ReglaPostventaForm = Omit<ReglaPostventa, "id" | "etapa_nombre">;

export interface ReporteTiempoEtapa {
  etapa: number;
  etapa_nombre: string;
  cuentas: number;
  promedio_dias: number | null;
  mediana_dias?: number | null;
  max_dias?: number | null;
}

export interface ReporteConversion {
  etapa: number;
  etapa_nombre: string;
  entraron: number;
  avanzaron: number;
  tasa_conversion: number | null;
}

export interface TutorOption {
  id: number;
  nombre: string;
}
