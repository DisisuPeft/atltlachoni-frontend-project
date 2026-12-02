import { apiSlice } from "@/redux/services/apiSlice";
import {
  CredencialEstudiantil,
  CredencialPublica,
} from "../types/control-escolar/type";
import { PaginatedResponse } from "../types/paginated";

function blobResponseHandler(fallbackDetail: string) {
  return async (response: Response) => {
    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ detail: fallbackDetail }));
      return Promise.reject({ status: response.status, data: error });
    }
    return response.blob();
  };
}

const credencialesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCredenciales: builder.query<
      PaginatedResponse<CredencialEstudiantil>,
      { inscripcion?: number } | void
    >({
      query: (params = {}) => {
        const { inscripcion } = (params ?? {}) as { inscripcion?: number };
        const qs = new URLSearchParams();
        if (inscripcion) qs.set("inscripcion", String(inscripcion));
        return `/control-escolar/credenciales/?${qs.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.results.map((c) => ({
                type: "Credenciales" as const,
                id: c.id,
              })),
              { type: "Credenciales" as const, id: "LIST" },
            ]
          : [{ type: "Credenciales" as const, id: "LIST" }],
    }),
    getCredencialDetalle: builder.query<CredencialEstudiantil, number>({
      query: (id) => `/control-escolar/credenciales/${id}/`,
      providesTags: (_r, _e, id) => [{ type: "Credenciales" as const, id }],
    }),
    descargarCredencial: builder.mutation<Blob, { id: number }>({
      query: ({ id }) => ({
        url: `/control-escolar/credenciales/${id}/descargar/`,
        responseHandler: blobResponseHandler(
          "Error al descargar la credencial",
        ),
      }),
    }),
    generarCredencial: builder.mutation<Blob, { inscripcionId: number }>({
      query: ({ inscripcionId }) => ({
        url: "/control-escolar/credenciales/generar/",
        method: "POST",
        body: { inscripcion: inscripcionId },
        responseHandler: blobResponseHandler(
          "Error al generar la credencial",
        ),
      }),
      invalidatesTags: [{ type: "Credenciales" as const, id: "LIST" }],
    }),
    regenerarCredencial: builder.mutation<Blob, { id: number }>({
      query: ({ id }) => ({
        url: `/control-escolar/credenciales/${id}/regenerar/`,
        method: "POST",
        responseHandler: blobResponseHandler(
          "Error al regenerar la credencial",
        ),
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Credenciales" as const, id },
        { type: "Credenciales" as const, id: "LIST" },
      ],
    }),
    revocarCredencial: builder.mutation<{ detail: string }, { id: number }>({
      query: ({ id }) => ({
        url: `/control-escolar/credenciales/${id}/revocar/`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Credenciales" as const, id },
        { type: "Credenciales" as const, id: "LIST" },
      ],
    }),
    subirFotoEstudiante: builder.mutation<
      { detail: string },
      { estudianteId: string; foto: File }
    >({
      query: ({ estudianteId, foto }) => {
        const formData = new FormData();
        formData.append("foto", foto);
        return {
          url: `/control-escolar/estudiantes/${estudianteId}/foto/`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: (_r, _e, { estudianteId }) => [
        { type: "Estudiantes" as const, id: estudianteId },
        { type: "Users" as const, id: "ME" },
      ],
    }),

    // ── Verificación pública ──────────────────────────────────────────
    getCredencialPublica: builder.query<CredencialPublica, string>({
      query: (token) => `/public/credenciales/${token}/`,
    }),
  }),
});

export const {
  useGetCredencialesQuery,
  useGetCredencialDetalleQuery,
  useDescargarCredencialMutation,
  useGenerarCredencialMutation,
  useRegenerarCredencialMutation,
  useRevocarCredencialMutation,
  useSubirFotoEstudianteMutation,
  useGetCredencialPublicaQuery,
} = credencialesApiSlice;
