import { apiSlice } from "@/redux/services/apiSlice";
import { PaginatedResponse } from "../types/paginated";
import {
  CuentaEstudiantePostventa,
  CuentaPostventa,
  EstadoInteraccion,
  EtapaPostventa,
  HistorialEtapaPostventa,
  InteraccionPostventa,
  InteraccionPostventaForm,
  PostventaFiltros,
  ReglaPostventa,
  ReglaPostventaForm,
  ReporteConversion,
  ReporteTiempoEtapa,
  TableroColumna,
  TareaPostventa,
  TareaPostventaForm,
  TipoInteraccion,
  TutorOption,
} from "../types/postventa/types";

/** Prefijo único del módulo: si el router de backend cambia, se ajusta aquí. */
export const POSTVENTA_API = "/control-escolar/postventa";
const ESTUDIANTES_API = "/control-escolar/estudiantes";

// ── Helpers ──────────────────────────────────────────────────────────

function filtrosQs(filtros?: PostventaFiltros | void) {
  const qs = new URLSearchParams();
  if (filtros?.etapa) qs.set("etapa", String(filtros.etapa));
  if (filtros?.instituto) qs.set("instituto", String(filtros.instituto));
  if (filtros?.campania) qs.set("campania", String(filtros.campania));
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/** Acepta lista plana o paginada (DRF) y devuelve siempre un arreglo. */
function asList<T>(response: T[] | PaginatedResponse<T> | null | undefined): T[] {
  if (!response) return [];
  return Array.isArray(response) ? response : (response.results ?? []);
}

type TableroRaw =
  | TableroColumna[]
  | { etapas?: TableroColumna[]; columnas?: TableroColumna[] }
  | { etapas: EtapaPostventa[]; cuentas: CuentaPostventa[] };

/** Normaliza las formas razonables del tablero a columnas por etapa. */
function normalizeTablero(raw: TableroRaw): TableroColumna[] {
  const cols: TableroColumna[] = Array.isArray(raw)
    ? raw
    : "cuentas" in raw && Array.isArray(raw.cuentas)
      ? (raw.etapas as EtapaPostventa[]).map((etapa) => ({
          etapa,
          cuentas: raw.cuentas.filter((c) => c.etapa === etapa.id),
        }))
      : ((raw as { etapas?: TableroColumna[]; columnas?: TableroColumna[] })
          .columnas ??
        (raw as { etapas?: TableroColumna[] }).etapas ??
        []);
  return [...cols].sort(
    (a, b) => (a.etapa.orden ?? 0) - (b.etapa.orden ?? 0),
  );
}

// Tags: la cuenta cambia al mover, asignar o registrar interacción, y eso
// debe refrescar tanto el tablero como la ficha del alumno.
const cuentaTags = (id: number) => [
  { type: "CuentasPostventa" as const, id },
  { type: "CuentasPostventa" as const, id: "LIST" },
];

const postventaApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ─── Tablero / cuentas ──────────────────────────────────────────

    getTableroPostventa: builder.query<TableroColumna[], PostventaFiltros | void>({
      query: (filtros) => `${POSTVENTA_API}/cuentas/tablero/${filtrosQs(filtros)}`,
      transformResponse: normalizeTablero,
      providesTags: (result) => [
        ...(result ?? []).flatMap((col) =>
          col.cuentas.map(({ id }) => ({ type: "CuentasPostventa" as const, id })),
        ),
        { type: "CuentasPostventa" as const, id: "LIST" },
      ],
    }),

    getEtapasPostventa: builder.query<EtapaPostventa[], void>({
      query: () => `${POSTVENTA_API}/etapas/`,
      transformResponse: (r: EtapaPostventa[] | PaginatedResponse<EtapaPostventa>) =>
        asList(r).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
      keepUnusedDataFor: 3600,
    }),

    getCuentaPostventa: builder.query<CuentaPostventa, number>({
      query: (id) => `${POSTVENTA_API}/cuentas/${id}/`,
      providesTags: (_r, _e, id) => [{ type: "CuentasPostventa", id }],
    }),

    createCuentaPostventa: builder.mutation<CuentaPostventa, { inscripcion: number }>({
      query: (body) => ({ url: `${POSTVENTA_API}/cuentas/`, method: "POST", body }),
      invalidatesTags: [
        { type: "CuentasPostventa", id: "LIST" },
        { type: "CuentasPostventa", id: "ESTUDIANTE" },
      ],
    }),

    moverEtapaCuenta: builder.mutation<
      CuentaPostventa,
      { id: number; etapa: number; comentario?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `${POSTVENTA_API}/cuentas/${id}/mover-etapa/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        ...cuentaTags(id),
        { type: "HistorialPostventa", id },
        { type: "CuentasPostventa", id: "ESTUDIANTE" },
      ],
    }),

    bulkMoverEtapa: builder.mutation<unknown, { cuentas: number[]; etapa: number }>({
      query: (body) => ({
        url: `${POSTVENTA_API}/cuentas/bulk-mover-etapa/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { cuentas }) => [
        ...cuentas.flatMap(cuentaTags),
        ...cuentas.map((id) => ({ type: "HistorialPostventa" as const, id })),
        { type: "CuentasPostventa", id: "ESTUDIANTE" },
      ],
    }),

    /** Se usa también para una sola cuenta (array de 1). `tutor: null` desasigna. */
    bulkAsignarTutor: builder.mutation<
      unknown,
      { cuentas: number[]; tutor: number | null }
    >({
      query: (body) => ({
        url: `${POSTVENTA_API}/cuentas/bulk-asignar-tutor/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { cuentas }) => [
        ...cuentas.flatMap(cuentaTags),
        { type: "CuentasPostventa", id: "ESTUDIANTE" },
      ],
    }),

    getTutoresPostventa: builder.query<TutorOption[], void>({
      query: () => `${POSTVENTA_API}/cuentas/tutores/`,
      transformResponse: (r: TutorOption[] | PaginatedResponse<TutorOption>) =>
        asList(r),
      keepUnusedDataFor: 600,
    }),

    getHistorialCuenta: builder.query<HistorialEtapaPostventa[], number>({
      query: (id) => `${POSTVENTA_API}/cuentas/${id}/historial/`,
      transformResponse: (
        r: HistorialEtapaPostventa[] | PaginatedResponse<HistorialEtapaPostventa>,
      ) => asList(r),
      providesTags: (_r, _e, id) => [{ type: "HistorialPostventa", id }],
    }),

    // ─── Ficha del alumno ───────────────────────────────────────────

    getPostventaEstudiante: builder.query<CuentaEstudiantePostventa[], string>({
      query: (ref) => `${ESTUDIANTES_API}/${ref}/postventa/`,
      transformResponse: (
        r: CuentaEstudiantePostventa[] | PaginatedResponse<CuentaEstudiantePostventa>,
      ) => asList(r),
      providesTags: (result) => [
        ...(result ?? []).map(({ id }) => ({ type: "CuentasPostventa" as const, id })),
        { type: "CuentasPostventa" as const, id: "ESTUDIANTE" },
      ],
    }),

    // ─── Interacciones ──────────────────────────────────────────────

    // Catálogos estáticos: se cachean una hora; el formulario no los refetchea.
    getTiposInteraccionPostventa: builder.query<TipoInteraccion[], void>({
      query: () => `${POSTVENTA_API}/tipos-interaccion/`,
      transformResponse: (r: TipoInteraccion[] | PaginatedResponse<TipoInteraccion>) =>
        asList(r),
      keepUnusedDataFor: 3600,
    }),

    getEstadosInteraccionPostventa: builder.query<EstadoInteraccion[], void>({
      query: () => `${POSTVENTA_API}/estados-interaccion/`,
      transformResponse: (
        r: EstadoInteraccion[] | PaginatedResponse<EstadoInteraccion>,
      ) => asList(r),
      keepUnusedDataFor: 3600,
    }),

    getInteraccionesCuenta: builder.query<InteraccionPostventa[], number>({
      query: (id) => `${POSTVENTA_API}/cuentas/${id}/interacciones/`,
      transformResponse: (
        r: InteraccionPostventa[] | PaginatedResponse<InteraccionPostventa>,
      ) => asList(r),
      providesTags: (_r, _e, id) => [{ type: "InteraccionesPostventa", id }],
    }),

    createInteraccionPostventa: builder.mutation<
      InteraccionPostventa,
      { cuenta: number; data: InteraccionPostventaForm }
    >({
      query: ({ cuenta, data }) => ({
        url: `${POSTVENTA_API}/cuentas/${cuenta}/interacciones/`,
        method: "POST",
        body: data,
      }),
      // dias_sin_contacto y ultima_interaccion cambian: refrescar la card también.
      invalidatesTags: (_r, _e, { cuenta }) => [
        { type: "InteraccionesPostventa", id: cuenta },
        ...cuentaTags(cuenta),
        { type: "CuentasPostventa", id: "ESTUDIANTE" },
      ],
    }),

    // ─── Tareas ─────────────────────────────────────────────────────

    getMisTareasPostventa: builder.query<TareaPostventa[], { estado?: string } | void>({
      query: (params) => {
        const estado = params?.estado;
        return `${POSTVENTA_API}/tareas/mis-tareas/${estado ? `?estado=${estado}` : ""}`;
      },
      transformResponse: (r: TareaPostventa[] | PaginatedResponse<TareaPostventa>) =>
        asList(r),
      providesTags: [{ type: "TareasPostventa", id: "MIS" }],
    }),

    getTareasCuenta: builder.query<TareaPostventa[], number>({
      query: (cuenta) => `${POSTVENTA_API}/tareas/?cuenta=${cuenta}`,
      transformResponse: (r: TareaPostventa[] | PaginatedResponse<TareaPostventa>) =>
        asList(r),
      providesTags: (_r, _e, cuenta) => [{ type: "TareasPostventa", id: `cuenta-${cuenta}` }],
    }),

    createTareaPostventa: builder.mutation<TareaPostventa, TareaPostventaForm>({
      query: (body) => ({ url: `${POSTVENTA_API}/tareas/`, method: "POST", body }),
      invalidatesTags: (_r, _e, { cuenta }) => [
        { type: "TareasPostventa", id: `cuenta-${cuenta}` },
        { type: "TareasPostventa", id: "MIS" },
        ...cuentaTags(cuenta),
      ],
    }),

    completarTareaPostventa: builder.mutation<TareaPostventa, { id: number; cuenta: number }>({
      query: ({ id }) => ({
        url: `${POSTVENTA_API}/tareas/${id}/completar/`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, { cuenta }) => [
        { type: "TareasPostventa", id: `cuenta-${cuenta}` },
        { type: "TareasPostventa", id: "MIS" },
        ...cuentaTags(cuenta),
      ],
    }),

    descartarTareaPostventa: builder.mutation<TareaPostventa, { id: number; cuenta: number }>({
      query: ({ id }) => ({
        url: `${POSTVENTA_API}/tareas/${id}/descartar/`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, { cuenta }) => [
        { type: "TareasPostventa", id: `cuenta-${cuenta}` },
        { type: "TareasPostventa", id: "MIS" },
        ...cuentaTags(cuenta),
      ],
    }),

    // ─── Reglas (Administrador) ─────────────────────────────────────

    getReglasPostventa: builder.query<ReglaPostventa[], void>({
      query: () => `${POSTVENTA_API}/reglas/`,
      transformResponse: (r: ReglaPostventa[] | PaginatedResponse<ReglaPostventa>) =>
        asList(r),
      providesTags: [{ type: "ReglasPostventa", id: "LIST" }],
    }),

    createReglaPostventa: builder.mutation<ReglaPostventa, ReglaPostventaForm>({
      query: (body) => ({ url: `${POSTVENTA_API}/reglas/`, method: "POST", body }),
      invalidatesTags: [{ type: "ReglasPostventa", id: "LIST" }],
    }),

    updateReglaPostventa: builder.mutation<
      ReglaPostventa,
      { id: number; data: Partial<ReglaPostventaForm> }
    >({
      query: ({ id, data }) => ({
        url: `${POSTVENTA_API}/reglas/${id}/`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: [{ type: "ReglasPostventa", id: "LIST" }],
    }),

    deleteReglaPostventa: builder.mutation<void, number>({
      query: (id) => ({ url: `${POSTVENTA_API}/reglas/${id}/`, method: "DELETE" }),
      invalidatesTags: [{ type: "ReglasPostventa", id: "LIST" }],
    }),

    // ─── Reportes ───────────────────────────────────────────────────
    // Sin tags a propósito: no se recalculan con cada movimiento de card,
    // solo al entrar a la vista o con "Actualizar" (refetch).

    getReporteTiemposEtapa: builder.query<ReporteTiempoEtapa[], PostventaFiltros | void>({
      query: (filtros) => `${POSTVENTA_API}/reporte-tiempos-etapa/${filtrosQs(filtros)}`,
      transformResponse: (
        r: ReporteTiempoEtapa[] | PaginatedResponse<ReporteTiempoEtapa> | { etapas: ReporteTiempoEtapa[] },
      ) => ("etapas" in (r as object) ? (r as { etapas: ReporteTiempoEtapa[] }).etapas : asList(r as ReporteTiempoEtapa[])),
    }),

    getReporteConversion: builder.query<ReporteConversion[], PostventaFiltros | void>({
      query: (filtros) => `${POSTVENTA_API}/reporte-conversion/${filtrosQs(filtros)}`,
      transformResponse: (
        r: ReporteConversion[] | PaginatedResponse<ReporteConversion> | { etapas: ReporteConversion[] },
      ) => ("etapas" in (r as object) ? (r as { etapas: ReporteConversion[] }).etapas : asList(r as ReporteConversion[])),
    }),
  }),
});

export const {
  useGetTableroPostventaQuery,
  useGetEtapasPostventaQuery,
  useGetCuentaPostventaQuery,
  useCreateCuentaPostventaMutation,
  useMoverEtapaCuentaMutation,
  useBulkMoverEtapaMutation,
  useBulkAsignarTutorMutation,
  useGetTutoresPostventaQuery,
  useGetHistorialCuentaQuery,
  useGetPostventaEstudianteQuery,
  useLazyGetPostventaEstudianteQuery,
  useGetTiposInteraccionPostventaQuery,
  useGetEstadosInteraccionPostventaQuery,
  useGetInteraccionesCuentaQuery,
  useCreateInteraccionPostventaMutation,
  useGetMisTareasPostventaQuery,
  useGetTareasCuentaQuery,
  useCreateTareaPostventaMutation,
  useCompletarTareaPostventaMutation,
  useDescartarTareaPostventaMutation,
  useGetReglasPostventaQuery,
  useCreateReglaPostventaMutation,
  useUpdateReglaPostventaMutation,
  useDeleteReglaPostventaMutation,
  useGetReporteTiemposEtapaQuery,
  useGetReporteConversionQuery,
} = postventaApiSlice;
