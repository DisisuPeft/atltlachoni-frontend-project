import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ActividadCard } from "./actividades-alumno-view";
import type {
  Actividad,
  EntregaActividad,
} from "@/redux/features/types/control-escolar/type";

let entregasData: EntregaActividad[] | undefined;

vi.mock("@/redux/features/control-escolar/actividadesApiSlice", () => ({
  useGetActividadesQuery: () => ({ data: [], isLoading: false }),
  useGetEntregasActividadQuery: () => ({
    data: entregasData,
    isLoading: false,
  }),
  useSubirEntregaActividadMutation: () => [
    vi.fn(() => ({ unwrap: vi.fn() })),
    { isLoading: false },
  ],
}));

function buildActividad(overrides: Partial<Actividad> = {}): Actividad {
  return {
    id: 11,
    nombre: "Cuadro comparativo",
    descripcion: null,
    programa: "programa-ref",
    programa_nombre: "Psicología del Deporte Infantil",
    modulo: null,
    modulo_nombre: null,
    submodulo: null,
    submodulo_nombre: null,
    campania: 23,
    campania_nombre: "Campaña 1",
    fecha_limite: null,
    permite_entrega_tardia: true,
    calificacion_maxima: "10.00",
    total_entregas: 1,
    ...overrides,
  };
}

function buildEntrega(overrides: Partial<EntregaActividad> = {}): EntregaActividad {
  return {
    id: 42,
    original_name: "principal.pdf",
    mime_type: "application/pdf",
    size: 204800,
    size_formatted: "200.0 KB",
    file_type: "document",
    download_url: "/entregas-actividad/42/download/",
    preview_url: "/entregas-actividad/42/preview/",
    archivos_adicionales: [],
    actividad: 11,
    actividad_nombre: "Cuadro comparativo",
    estudiante: 30,
    estudiante_nombre: "Jared López Cota",
    comentario: null,
    entregado_tarde: false,
    calificacion: null,
    retroalimentacion: null,
    calificado_por: null,
    calificado_en: null,
    esta_calificada: false,
    ...overrides,
  };
}

describe("ActividadCard", () => {
  // Regression: the backend added `archivos_adicionales` recently and may
  // not send it yet in every environment (pending migration). Rendering
  // must not crash when it's missing from the payload.
  it("renders without crashing when archivos_adicionales is missing from the payload", () => {
    const { archivos_adicionales: _omitted, ...sinArchivosAdicionales } =
      buildEntrega();
    entregasData = [sinArchivosAdicionales as EntregaActividad];

    render(<ActividadCard actividad={buildActividad()} />);

    expect(screen.getByText("principal.pdf")).toBeInTheDocument();
    expect(screen.getByText("1/4 archivos")).toBeInTheDocument();
  });

  it("renders every additional file as its own chip when present", () => {
    entregasData = [
      buildEntrega({
        archivos_adicionales: [
          {
            id: 7,
            original_name: "extra1.pdf",
            mime_type: "application/pdf",
            size: 102400,
            size_formatted: "100.0 KB",
            file_type: "document",
            download_url: "/entregas-actividad/42/archivos/7/download/",
            preview_url: null,
            created_at: "2026-12-01T12:00:00Z",
          },
        ],
      }),
    ];

    render(<ActividadCard actividad={buildActividad()} />);

    expect(screen.getByText("extra1.pdf")).toBeInTheDocument();
    expect(screen.getByText("2/4 archivos")).toBeInTheDocument();
  });

  it("shows the upload form when there is no entrega yet", () => {
    entregasData = [];

    render(<ActividadCard actividad={buildActividad({ total_entregas: 0 })} />);

    expect(screen.getByText(/arrastra aquí/i)).toBeInTheDocument();
  });
});
