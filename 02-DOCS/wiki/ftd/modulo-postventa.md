---
author: DisisuPeft
branch: main
status: pending-backend-check
---
# Módulo de postventa (frontend)

## Intent

Interfaz del seguimiento postventa de alumnos inscritos: kanban de cuentas por etapa,
detalle de cuenta (interacciones, tareas, historial), "Mis tareas", reglas (Administrador)
y reportes. Se integra con la ficha del alumno.

## Dónde vive

- Rutas: `app/dashboard/postventa/` → `tablero`, `cuentas/[id]`, `tareas`, `reportes`, `reglas`.
- Componentes: `app/components/postventa/`.
- API: `redux/features/postventa/postventaApiSlice.ts` (prefijo `POSTVENTA_API`).
- Tipos: `redux/features/types/postventa/types.ts`.
- Ficha del alumno (`alumnos-edit-form.tsx`): pestaña "Postventa", botón por inscripción,
  y oferta de iniciar seguimiento al liquidar un pago de tipo Inscripción.

## Supuestos a confirmar con backend

No había backend local; estos puntos se infirieron del flujo acordado:

1. Prefijo `/api/control-escolar/postventa/…` (porque `estudiantes/{ref}/postventa/` cuelga
   del mismo router que `estudiantes`). Se cambia en una línea: `POSTVENTA_API`.
2. `{ref}` del estudiante = su `uuid` (igual que el resto de `control-escolar/estudiantes`).
3. `GET cuentas/tablero/` (ruta confirmada): acepta lista de `{etapa, cuentas[]}`, `{etapas|columnas: [...]}` o
   `{etapas[], cuentas[]}` (se normaliza en `normalizeTablero`).
4. Endpoints sin mención explícita en el flujo: `GET etapas/`, `GET cuentas/tutores/`
   (análogo a `crm/leads/vendedores/`), `GET cuentas/{id}/historial/`,
   `GET tareas/?cuenta=`, `POST tareas/`, `GET tareas/mis-tareas/?estado=`.
5. Payloads: `mover-etapa` `{etapa}`, `bulk-mover-etapa` `{cuentas[], etapa}`,
   `bulk-asignar-tutor` `{cuentas[], tutor|null}`, interacción
   `{tipo, estado, descripcion, duracion_minutos?, numero_telefono?}`.
6. Campos de lectura de cuenta/tarea/regla/reportes: ver `types.ts`. Los dudosos son opcionales.
7. `tasa_conversion` se acepta como fracción (0–1) o porcentaje (0–100).

## Checklist

- [x] Slice RTK Query + tags (tablero, ficha y detalle se refrescan juntos).
- [x] Kanban: drag & drop, selección múltiple → `bulk-mover-etapa`, tutor rápido → `bulk-asignar-tutor`.
- [x] Filtros etapa/instituto/campaña en la URL, compartidos por tablero y reportes.
- [x] Detalle de cuenta con tabs; formulario de interacción con campos condicionales y catálogos en caché.
- [x] Mis tareas con ✓/✗ por endpoints dedicados.
- [x] Reglas solo Administrador; reportes sin invalidación, con botón "Actualizar".
- [x] `tsc --noEmit`, `eslint`, `vitest` y `next build` limpios.
- [ ] Validar contra la API real (puntos de "Supuestos").
- [ ] Dar de alta la pestaña/módulo "Postventa" en la navegación del backend (pestañas).
