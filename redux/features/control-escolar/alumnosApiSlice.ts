import { apiSlice } from "@/redux/services/apiSlice";
import {
  ComprobantePago,
  ConstanciaEstudio,
  EstudiantePerfil,
  EstudiantePerfilForm,
  InscripcionBody,
  InscripcionEstudianteDetail,
  Material,
  MaterialesProgramaResponse,
  MiInscripcionPagos,
  ModuloConMateriales,
  ProgramaEducativoDetail,
  TipoRecurso,
} from "../types/control-escolar/type";
import { PaginatedResponse } from "../types/paginated";
import { MessageResponse } from "../types/reponse";
import {
  InscriptionDetail,
  ModulosInterface,
} from "../types/alumnos/inscription";

export interface InscripcionCreatedResponse {
  id: number;
  message: string;
}

export interface AplicarPagoResultado {
  id: number;
  resultado: "aplicado" | "aplicado_con_residuo";
  monto_recibido: number;
  monto_pendiente: number;
  diferencia?: number;
  tipo_diferencia?: "excedente" | "parcial";
}

export interface AplicarPagoResponse {
  success: boolean;
  message: string;
  resultados: AplicarPagoResultado[];
}

export interface InscripcionEstudiante {
  id: number;
  ref: string;
  programa_nombre: string;
  campania_nombre: string;
  fecha_ingreso: string | null;
  modulo_actual: number;
  total_modulos: number;
  status: number;
}

const alumnoApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    addEstudiantes: builder.mutation({
      query: (formData) => ({
        url: "/control-escolar/estudiantes/",
        method: "POST",
        body: formData,
      }),
    }),
    getEstudiantes: builder.query<
      PaginatedResponse<EstudiantePerfil>,
      {
        page?: number;
        search?: string;
        status?: string;
        instituto?: number;
        campania?: number;
      } | void
    >({
      query: (params = {}) => {
        const {
          page = 1,
          search,
          status,
          instituto,
          campania,
        } = params as {
          page?: number;
          search?: string;
          status?: string;
          instituto?: number;
          campania?: number;
        };
        const qs = new URLSearchParams();
        qs.set("page", String(page));
        if (search) qs.set("search", search);
        if (status && status !== "all") qs.set("status", status);
        if (instituto) qs.set("instituto", String(instituto));
        if (campania) qs.set("campania", String(campania));
        return `/control-escolar/estudiantes/?${qs.toString()}`;
      },
    }),
    retrieveEstudiante: builder.query<EstudiantePerfilForm, string>({
      query: (uuid) => `/control-escolar/estudiantes/${uuid}/`,
      providesTags: (_result, _error, uuid) => [
        { type: "Estudiantes" as const, id: uuid },
      ],
    }),
    updateEstudiante: builder.mutation<
      MessageResponse,
      { uuid: string; formData: EstudiantePerfilForm }
    >({
      query: ({ uuid, formData }) => ({
        url: `/control-escolar/estudiantes/${uuid}/`,
        method: "PATCH",
        body: formData,
      }),
    }),
    makeInscription: builder.mutation<
      InscripcionCreatedResponse,
      {
        campania: string | undefined;
        estudianteId: string | undefined;
        formData: InscripcionBody;
      }
    >({
      query: ({ campania, estudianteId, formData }) => ({
        url: `/control-escolar/inscripciones/?campania=${campania}&estudiante=${estudianteId}`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { estudianteId }) =>
        estudianteId
          ? [{ type: "Inscripciones" as const, id: estudianteId }]
          : [],
    }),
    subirComprobanteInscripcion: builder.mutation<
      ComprobantePago,
      { inscripcionId: number; formData: FormData }
    >({
      query: ({ inscripcionId, formData }) => ({
        url: `/control-escolar/inscripciones/${inscripcionId}/comprobantes/`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { inscripcionId }) => [
        { type: "Comprobantes" as const, id: inscripcionId },
      ],
    }),
    getComprobantesInscripcion: builder.query<ComprobantePago[], number>({
      query: (inscripcionId) =>
        `/control-escolar/inscripciones/${inscripcionId}/comprobantes/lista/`,
      providesTags: (_result, _error, inscripcionId) => [
        { type: "Comprobantes" as const, id: inscripcionId },
      ],
    }),
    inscriptionAlumnoDetail: builder.query<InscriptionDetail, void>({
      query: () => `/control-escolar/inscripciones/inscription_details_alumno/`,
    }),
    programaEstudiante: builder.query<ProgramaEducativoDetail, string>({
      query: (id) =>
        `/control-escolar/programas-educativos/${id}/programa_estudiante`,
    }),
    ModuloPrograma: builder.query<
      ModulosInterface,
      { id: string; moduloId: number }
    >({
      query: ({ id, moduloId }) =>
        `/control-escolar/programas-educativos/${id}/modulos?modulo=${moduloId}`,
    }),
    getMaterialesModulo: builder.query<PaginatedResponse<Material>, number>({
      query: (moduloId) => ({
        url: `/control-escolar/materiales/?modulo=${moduloId}`,
        cache: "no-store",
      }),
      providesTags: [{ type: "Materiales" as const, id: "LIST" }],
    }),
    getMaterialesPrograma: builder.query<MaterialesProgramaResponse, string>({
      query: (programaId) => ({
        url: `/control-escolar/materiales/?programa=${programaId}`,
        cache: "no-store",
      }),
      // Alumno sigue recibiendo el arreglo plano de siempre; Administrador/
      // Tutor/Docente ahora reciben el objeto con `modulos` + campaña
      // resuelta. Normalizamos ambas formas a MaterialesProgramaResponse
      // para que los consumidores no tengan que distinguir por rol.
      transformResponse: (
        response: ModuloConMateriales[] | MaterialesProgramaResponse,
      ): MaterialesProgramaResponse =>
        Array.isArray(response)
          ? {
              programa_id: null,
              programa_nombre: null,
              campania_id: null,
              campania_nombre: null,
              requiere_seleccion_campania: false,
              campanias_disponibles: [],
              modulos: response,
            }
          : response,
      providesTags: [{ type: "Materiales" as const, id: "LIST" }],
    }),
    deleteMaterial: builder.mutation<void, number>({
      query: (id) => ({
        url: `/control-escolar/materiales/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Materiales" as const, id: "LIST" }],
    }),
    updateMaterial: builder.mutation<
      Material,
      {
        id: number;
        titulo?: string;
        tipo_recurso?: TipoRecurso;
        obligatorio?: boolean;
        publicado?: boolean;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/control-escolar/materiales/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Materiales" as const, id: "LIST" }],
    }),
    getInscripcionesEstudiante: builder.query<
      InscripcionEstudianteDetail[],
      string
    >({
      query: (uuid) => `/control-escolar/estudiantes/${uuid}/inscripciones/`,
      providesTags: (_result, _error, uuid) => [
        { type: "Inscripciones" as const, id: uuid },
      ],
    }),
    getMisPagos: builder.query<MiInscripcionPagos[], void>({
      query: () => `/control-escolar/inscripciones/mis_pagos/`,
    }),
    activarEstudiante: builder.mutation<{ detail: string }, string>({
      query: (uuid) => ({
        url: `/control-escolar/estudiantes/${uuid}/activar/`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, uuid) => [
        { type: "Estudiantes" as const, id: uuid },
      ],
    }),
    desactivarEstudiante: builder.mutation<{ detail: string }, string>({
      query: (uuid) => ({
        url: `/control-escolar/estudiantes/${uuid}/desactivar/`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, uuid) => [
        { type: "Estudiantes" as const, id: uuid },
      ],
    }),
    reenviarInvitacionEstudiante: builder.mutation<{ detail: string }, string>({
      query: (uuid) => ({
        url: `/control-escolar/estudiantes/${uuid}/reenviar-invitacion/`,
        method: "POST",
      }),
    }),
    aplicarPago: builder.mutation<
      AplicarPagoResponse,
      {
        inscripcionId: number;
        estudianteId: string;
        pagos: { id: number; monto: number }[];
      }
    >({
      query: ({ inscripcionId, pagos }) => ({
        url: `/control-escolar/inscripciones/${inscripcionId}/aplicar-pago/`,
        method: "POST",
        body: { pagos },
      }),
      invalidatesTags: (_result, _error, { estudianteId }) => [
        { type: "Inscripciones" as const, id: estudianteId },
        "CarteraVencida",
      ],
    }),
    descargarReciboPago: builder.mutation<
      Blob,
      { inscripcionId: number; pagoId: number }
    >({
      query: ({ inscripcionId, pagoId }) => ({
        url: `/control-escolar/inscripciones/${inscripcionId}/pagos/${pagoId}/recibo/`,
        responseHandler: async (response) => {
          if (!response.ok) {
            const error = await response
              .json()
              .catch(() => ({ detail: "Error al descargar el recibo" }));
            return Promise.reject({ status: response.status, data: error });
          }
          return response.blob();
        },
      }),
    }),
    regenerarReciboPago: builder.mutation<
      Blob,
      { inscripcionId: number; pagoId: number }
    >({
      query: ({ inscripcionId, pagoId }) => ({
        url: `/control-escolar/inscripciones/${inscripcionId}/pagos/${pagoId}/recibo/regenerar/`,
        method: "POST",
        responseHandler: async (response) => {
          if (!response.ok) {
            const error = await response
              .json()
              .catch(() => ({ detail: "Error al regenerar el recibo" }));
            return Promise.reject({ status: response.status, data: error });
          }
          return response.blob();
        },
      }),
    }),
    descargarReciboConsolidado: builder.mutation<
      Blob,
      { inscripcionId: number }
    >({
      query: ({ inscripcionId }) => ({
        url: `/control-escolar/inscripciones/${inscripcionId}/recibo-consolidado/`,
        responseHandler: async (response) => {
          if (!response.ok) {
            const error = await response
              .json()
              .catch(() => ({
                detail: "Error al descargar el estado de cuenta",
              }));
            return Promise.reject({ status: response.status, data: error });
          }
          return response.blob();
        },
      }),
    }),
    getConstanciasEstudio: builder.query<
      PaginatedResponse<ConstanciaEstudio>,
      { inscripcion: number }
    >({
      query: ({ inscripcion }) =>
        `/control-escolar/constancias-estudio/?inscripcion=${inscripcion}`,
    }),
    generarConstanciaEstudios: builder.mutation<Blob, { inscripcionId: number }>({
      query: ({ inscripcionId }) => ({
        url: "/control-escolar/constancias-estudio/generar/",
        method: "POST",
        body: { inscripcion: inscripcionId },
        responseHandler: async (response) => {
          if (!response.ok) {
            const error = await response
              .json()
              .catch(() => ({
                detail: "Error al generar la constancia de estudios",
              }));
            return Promise.reject({ status: response.status, data: error });
          }
          return response.blob();
        },
      }),
    }),
    regenerarConstanciaEstudios: builder.mutation<Blob, { constanciaId: number }>({
      query: ({ constanciaId }) => ({
        url: `/control-escolar/constancias-estudio/${constanciaId}/regenerar/`,
        method: "POST",
        responseHandler: async (response) => {
          if (!response.ok) {
            const error = await response
              .json()
              .catch(() => ({
                detail: "Error al regenerar la constancia de estudios",
              }));
            return Promise.reject({ status: response.status, data: error });
          }
          return response.blob();
        },
      }),
    }),
    descargarConstanciaEstudios: builder.mutation<Blob, { constanciaId: number }>({
      query: ({ constanciaId }) => ({
        url: `/control-escolar/constancias-estudio/${constanciaId}/descargar/`,
        responseHandler: async (response) => {
          if (!response.ok) {
            const error = await response
              .json()
              .catch(() => ({
                detail: "Error al descargar la constancia de estudios",
              }));
            return Promise.reject({ status: response.status, data: error });
          }
          return response.blob();
        },
      }),
    }),
  }),
});

export const {
  useAddEstudiantesMutation,
  useGetEstudiantesQuery,
  useRetrieveEstudianteQuery,
  useUpdateEstudianteMutation,
  useMakeInscriptionMutation,
  useInscriptionAlumnoDetailQuery,
  useProgramaEstudianteQuery,
  useModuloProgramaQuery,
  useGetMaterialesModuloQuery,
  useGetMaterialesProgramaQuery,
  useDeleteMaterialMutation,
  useUpdateMaterialMutation,
  useGetInscripcionesEstudianteQuery,
  useSubirComprobanteInscripcionMutation,
  useGetComprobantesInscripcionQuery,
  useGetMisPagosQuery,
  useActivarEstudianteMutation,
  useDesactivarEstudianteMutation,
  useReenviarInvitacionEstudianteMutation,
  useAplicarPagoMutation,
  useDescargarReciboPagoMutation,
  useRegenerarReciboPagoMutation,
  useDescargarReciboConsolidadoMutation,
  useGetConstanciasEstudioQuery,
  useGenerarConstanciaEstudiosMutation,
  useRegenerarConstanciaEstudiosMutation,
  useDescargarConstanciaEstudiosMutation,
} = alumnoApiSlice;
