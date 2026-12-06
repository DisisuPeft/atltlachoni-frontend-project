import { apiSlice } from "@/redux/services/apiSlice";
import {
  Campania,
  CampaniaUpdateBody,
  CampaniaAnuncioMeta,
  CampaniaAnuncioMetaBody,
  TokenRegistroGratis,
  TipoProgramaRegistroGratis,
  GenerarTokenRegistroGratisBody,
  CursoGratisLanding,
  CursoGratisRegistroBody,
  CursoGratisRegistroResponse,
} from "../types/control-escolar/type";
import { PaginatedResponse } from "../types/paginated";

export type CampaniasQueryArgs = {
  page?: number;
  search?: string;
  instituto?: number;
  status?: string;
  pagination?: boolean;
  /** uuid/ref del programa educativo; filtra las campañas de ese programa. */
  programa?: string;
};

const campaniasApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createCampanias: builder.mutation({
      query: (formData) => ({
        url: "/control-escolar/campanias/",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Campanias" as const, id: "LIST" }],
    }),
    getCampaniaById: builder.query<Campania, number>({
      query: (id) => `/control-escolar/campanias/${id}/`,
      providesTags: (_result, _error, id) => [
        { type: "Campanias" as const, id },
      ],
    }),
    updateCampania: builder.mutation<
      Campania,
      { id: number } & Partial<CampaniaUpdateBody>
    >({
      query: ({ id, ...body }) => ({
        url: `/control-escolar/campanias/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Campanias" as const, id },
        { type: "Campanias" as const, id: "LIST" },
      ],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data: updatedCampania } = await queryFulfilled;
          dispatch(
            campaniasApiSlice.util.updateQueryData(
              "getCampaniaById",
              id,
              (draft) => {
                Object.assign(draft, updatedCampania);
              },
            ),
          );
        } catch {}
      },
    }),
    retrieveCampanias: builder.query<
      Campania[] | PaginatedResponse<Campania>,
      CampaniasQueryArgs | void
    >({
      query: (params = {}) => {
        const {
          page = 1,
          search,
          instituto,
          status,
          pagination = true,
          programa,
        } = (params ?? {}) as CampaniasQueryArgs;
        const qs = new URLSearchParams();
        qs.set("page", String(page));
        if (search) qs.set("search", search);
        if (instituto) qs.set("instituto", String(instituto));
        if (status && status !== "all") qs.set("status", status);
        if (programa) qs.set("programa", programa);
        qs.set("pagination", pagination ? "true" : "false");
        return `/control-escolar/campanias/?${qs.toString()}`;
      },
      providesTags: (result) => {
        const list = Array.isArray(result) ? result : result?.results;
        return list
          ? [
              ...list.map(({ id }) => ({
                type: "Campanias" as const,
                id,
              })),
              { type: "Campanias" as const, id: "LIST" },
            ]
          : [{ type: "Campanias" as const, id: "LIST" }];
      },
    }),
    retrieveCampania: builder.query<Campania, string>({
      query: (ref) => {
        const qs = new URLSearchParams();
        qs.set("ref", String(ref));
        // if (search) qs.set("search", search);
        return `/control-escolar/campanias/por_programa/?${qs.toString()}`;
      },
      providesTags: (_result, _error, ref) => [
        { type: "Campanias" as const, id: ref },
      ],
    }),
    howManyCampanias: builder.query<number, void>({
      query: () => "/control-escolar/campanias/howmanycampanias/",
      providesTags: [{ type: "Campanias" as const, id: "COUNT" }],
    }),
    activarCampania: builder.mutation<Campania, number>({
      query: (id) => ({
        url: `/control-escolar/campanias/${id}/activar/`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Campanias" as const, id },
        { type: "Campanias" as const, id: "LIST" },
      ],
    }),
    desactivarCampania: builder.mutation<Campania, number>({
      query: (id) => ({
        url: `/control-escolar/campanias/${id}/desactivar/`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Campanias" as const, id },
        { type: "Campanias" as const, id: "LIST" },
      ],
    }),

    // ─── Anuncios de Meta Ads vinculados a una campaña ─────────────────
    getCampaniaAnunciosMeta: builder.query<
      PaginatedResponse<CampaniaAnuncioMeta>,
      { campania?: number }
    >({
      query: ({ campania } = {}) => {
        const qs = new URLSearchParams();
        if (campania) qs.set("campania", String(campania));
        return `/control-escolar/campanias-anuncios-meta/?${qs.toString()}`;
      },
    }),
    createCampaniaAnuncioMeta: builder.mutation<
      CampaniaAnuncioMeta,
      CampaniaAnuncioMetaBody
    >({
      query: (body) => ({
        url: "/control-escolar/campanias-anuncios-meta/",
        method: "POST",
        body,
      }),
    }),
    updateCampaniaAnuncioMeta: builder.mutation<
      CampaniaAnuncioMeta,
      { id: number } & Partial<CampaniaAnuncioMetaBody>
    >({
      query: ({ id, ...body }) => ({
        url: `/control-escolar/campanias-anuncios-meta/${id}/`,
        method: "PATCH",
        body,
      }),
    }),
    deleteCampaniaAnuncioMeta: builder.mutation<void, number>({
      query: (id) => ({
        url: `/control-escolar/campanias-anuncios-meta/${id}/`,
        method: "DELETE",
      }),
    }),

    // ─── Curso gratis: tokens de autoregistro público ──────────────────
    getTokensRegistroGratis: builder.query<TokenRegistroGratis[], number>({
      query: (campaniaId) =>
        `/control-escolar/campanias/${campaniaId}/tokens-registro-gratis/`,
      providesTags: (result, _error, campaniaId) =>
        result
          ? [
              ...result.map((t) => ({
                type: "TokensRegistroGratis" as const,
                id: t.id,
              })),
              { type: "TokensRegistroGratis" as const, id: campaniaId },
            ]
          : [{ type: "TokensRegistroGratis" as const, id: campaniaId }],
    }),
    generarTokenRegistroGratis: builder.mutation<
      TokenRegistroGratis,
      GenerarTokenRegistroGratisBody
    >({
      query: ({ campaniaId, ...body }) => ({
        url: `/control-escolar/campanias/${campaniaId}/generar-token-registro-gratis/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { campaniaId }) => [
        { type: "TokensRegistroGratis" as const, id: campaniaId },
      ],
    }),
    revocarTokenRegistroGratis: builder.mutation<
      { detail: string },
      { token: string; campaniaId: number }
    >({
      query: ({ token }) => ({
        url: `/control-escolar/tokens-registro-gratis/${token}/revocar/`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, { campaniaId }) => [
        { type: "TokensRegistroGratis" as const, id: campaniaId },
      ],
    }),
    actualizarCrossSellToken: builder.mutation<
      TokenRegistroGratis,
      { token: string; campaniaId: number; programa_cross_sell: number | null }
    >({
      query: ({ token, programa_cross_sell }) => ({
        url: `/control-escolar/tokens-registro-gratis/${token}/programa-cross-sell/`,
        method: "PATCH",
        body: { programa_cross_sell },
      }),
      invalidatesTags: (_result, _error, { campaniaId }) => [
        { type: "TokensRegistroGratis" as const, id: campaniaId },
      ],
    }),

    // ─── Acceso gratis: landing y autoregistro públicos (sin login) ────
    // El segmento (diplomado|curso) depende del tipo real del programa;
    // lo da el backend en `url_publica` al generar/listar el token, nunca
    // se adivina en el frontend.
    getCursoGratisLanding: builder.query<
      CursoGratisLanding,
      { tipo: TipoProgramaRegistroGratis; token: string }
    >({
      query: ({ tipo, token }) => `/public/${tipo}/${token}/`,
    }),
    registrarCursoGratis: builder.mutation<
      CursoGratisRegistroResponse,
      CursoGratisRegistroBody & { tipo: TipoProgramaRegistroGratis }
    >({
      query: ({ tipo, token, ...body }) => ({
        url: `/public/${tipo}/${token}/`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useCreateCampaniasMutation,
  useUpdateCampaniaMutation,
  useRetrieveCampaniasQuery: useRetrieveCampaniasQueryBase,
  useHowManyCampaniasQuery,
  useActivarCampaniaMutation,
  useDesactivarCampaniaMutation,
  useRetrieveCampaniaQuery,
  useGetCampaniaByIdQuery,
  useGetCampaniaAnunciosMetaQuery,
  useCreateCampaniaAnuncioMetaMutation,
  useUpdateCampaniaAnuncioMetaMutation,
  useDeleteCampaniaAnuncioMetaMutation,
  useGetTokensRegistroGratisQuery,
  useGenerarTokenRegistroGratisMutation,
  useRevocarTokenRegistroGratisMutation,
  useActualizarCrossSellTokenMutation,
  useGetCursoGratisLandingQuery,
  useRegistrarCursoGratisMutation,
} = campaniasApiSlice;

type UseRetrieveCampaniasQueryOptions = Parameters<
  typeof useRetrieveCampaniasQueryBase
>[1];
type UseRetrieveCampaniasQueryResult = ReturnType<
  typeof useRetrieveCampaniasQueryBase
>;

// `pagination: false` → unpaginated array; omitted or `true` (default) → PaginatedResponse.
export function useRetrieveCampaniasQuery(
  params: CampaniasQueryArgs & { pagination: false },
  options?: UseRetrieveCampaniasQueryOptions,
): Omit<UseRetrieveCampaniasQueryResult, "data"> & { data?: Campania[] };
export function useRetrieveCampaniasQuery(
  params?: (Omit<CampaniasQueryArgs, "pagination"> & {
    pagination?: true;
  }) | void,
  options?: UseRetrieveCampaniasQueryOptions,
): Omit<UseRetrieveCampaniasQueryResult, "data"> & {
  data?: PaginatedResponse<Campania>;
};
export function useRetrieveCampaniasQuery(
  params?: CampaniasQueryArgs | void,
  options?: UseRetrieveCampaniasQueryOptions,
) {
  return useRetrieveCampaniasQueryBase(params, options);
}
