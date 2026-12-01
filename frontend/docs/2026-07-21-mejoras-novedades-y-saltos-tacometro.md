# Documentación de Cambios Frontend: CRUD de Tipos de Novedad con SAP, Reporte de Saltos Agrupado y Paginado

**Fecha:** 2026-07-21  
**Módulo:** Aero-Front (Vue 3.5, TypeScript, PrimeVue)

---

## 1. Resumen de Cambios
Se actualizaron las vistas administrativas de novedades y reportes de tacómetro:
- Incorporación de `codigo_sap` en el CRUD de Tipos de Novedades (`NovedadTipos.vue`).
- Rediseño del Reporte de Saltos de Tacómetro (`TachometerJumpsReport.vue`):
  - Integración del componente `DateRangeSelector` con valor por defecto "Esta Semana".
  - Agrupación dinámica por aeronave utilizando PrimeVue `<Accordion>`.
  - Paginación interna de 10 en 10 por aeronave (`:paginator="true"` `:rows="10"`).
  - Ordenamiento descendente por horas de tacómetro final (`end_tachometer`).
  - Exportables en Excel (`.xlsx`) y PDF (`POST /api/reports/tachometer-jumps/pdf`).
  - Solución a pantalla sin spinner mediante evaluación de `isLoading || isFetching`.

---

## 2. Archivos Modificados
- **`src/api/novedadTipos.ts`**: Campo `codigo_sap?: string | null` en la interfaz `NovedadTipo`.
- **`src/api/reports.ts`**: Método `downloadTachometerJumpsPdf(params)`.
- **`src/views/admin/config/NovedadTipos.vue`**: Campo `codigo_sap` en la tabla y modal de edición de catálogo.
- **`src/views/reports/TachometerJumpsReport.vue`**: Integración de `DateRangeSelector`, paginación, exportaciones y orden por tacómetro.
- **`src/views/novedades/NovedadesList.vue`**: Limpieza de tabla cotidiana enfocada en datos operativos.
