---
author: DisisuPeft
branch: main
status: done
---
# Pulido visual UI/UX de tablas de registros y pestañas (Control Escolar)

## Intent

Mejorar la jerarquía visual y la experiencia de uso de las tablas que listan registros del
sistema en Control Escolar (alumnos, docentes, campañas, programas, cartera vencida,
evaluaciones, materiales), y de las pestañas (tabs) que las acompañan, sin tocar lógica,
columnas mostradas, ni comportamiento. Solo pulido visual: jerarquía, espaciado, estados
vacío/carga, hover, alineación de acciones y consistencia entre tablas.

## Scope

**Dentro:**
- `app/utils/data-table.tsx` (util compartido — alimenta Alumnos, Docentes, Campañas,
  Programas): header, filas, hover, paginación, estados vacío/carga.
- Tablas con `<table>` propio en Control Escolar: `cartera-vencida-view.tsx`,
  `program-evaluaciones-tab.tsx`, `program-materiales-tab.tsx`.
- `app/ui/components/tabs.tsx` (componente compartido de pestañas de navegación de módulo).
- Barra de tabs manual en `program-edit-form.tsx` (Programa/Materiales/Actividades/
  Clases/Evaluaciones/Comunidad).

**Fuera (explícito):**
- Cambios de columnas, filtros, orden, densidad de información o cualquier lógica.
- Tablas fuera de Control Escolar (CRM, dashboard genérico, Usuarios de sistema).
- Estructura o comportamiento de navegación de las pestañas — solo estilo.

## Checklist

- [x] `data-table.tsx`: pulir header, filas, hover, paginación, loading/empty, status badge,
      filtros — `tsc --noEmit` limpio.
- [x] `cartera-vencida-view.tsx`: alinear estilo de tabla, filtros y KPIs con el nuevo lenguaje
      visual — `tsc`/`eslint` limpios.
- [x] `program-evaluaciones-tab.tsx` (tabla de Resultados): idem.
- [x] `program-materiales-tab.tsx` (tabla central de materiales): idem.
- [x] `app/ui/components/tabs.tsx`: pulir estado activo/hover (fondo sutil, borde más grueso,
      focus-visible) — `tsc`/`eslint` limpios.
- [x] `program-edit-form.tsx` (barra de tabs manual + paneles de contenido): alinear con el
      mismo lenguaje visual.
- [x] Verificación final: `tsc --noEmit` limpio; `eslint` de los 6 archivos tocados sin errores
      (3 warnings preexistentes, no introducidos por este cambio); `vitest run` 29/29 tests
      pasando (4 archivos); `next build` sin errores.

## Evidence

- `npx tsc --noEmit -p .` → sin salida (limpio), corrido después de cada archivo tocado.
- `npx eslint <los 6 archivos>` → 0 errores, 3 warnings preexistentes (`incompatible-library`
  en `data-table.tsx` por `useReactTable`, 2 `no-unused-vars` en `ExamenCard` de
  `program-evaluaciones-tab.tsx` — ninguno introducido por este cambio).
- `npx vitest run` → `Test Files 4 passed (4)`, `Tests 29 passed (29)`.
- `timeout 150 npx next build 2>&1 | grep -iE "error|fail"` → sin coincidencias (build limpio).

## Next

Ninguno pendiente de este alcance. Fuera de alcance (no tocado, por decisión explícita):
Usuarios de sistema, CRM, dashboard genérico, y cualquier cambio de columnas/lógica/estructura
de navegación.
