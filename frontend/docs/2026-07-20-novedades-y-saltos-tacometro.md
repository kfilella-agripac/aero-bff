# Módulo de Novedades, Saltos de Tacómetro y Exportaciones de Bitácora - 20 de Julio de 2026 - Frontend

## Objetivo
Implementar la interfaz gráfica de usuario para el registro, listado y edición completa de Novedades, actualización de reportes de saltos de tacómetro con visualización detallada, corrección del manejo de zonas horarias/fechas en tablas y adición de descargas en Excel (.xlsx) y PDF en el módulo de Bitácora.

## Cambios Realizados

### 1. Gestión de Novedades (CRUD y Formulario)
* **[NovedadesForm.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/novedades/NovedadesForm.vue):**
  * Soporte dinámico para creación y edición de novedades (`isEditing` state y carga por ID).
  * Selector de fecha y hora (`showTime`, `hourFormat="24"`) con autocompletado en fecha y hora actual local.
  * Formateo estricto del campo fecha en formato `YYYY-MM-DD HH:mm:ss` para prevenir desfasamiento UTC al enviar.
  * Visualización del tacómetro inicial grabado durante la edición y habilitación de edición del nuevo tacómetro y tipo de novedad.
  * Captura y visualización clara de errores devueltos por el backend (ej: bloqueos de eliminación/edición de saltos intermedios).
* **[NovedadesList.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/novedades/NovedadesList.vue):**
  * Redirección al formulario completo `/novedades/editar/:id` al pulsar el botón editar (eliminando ventanas emergentes).
  * Corrección de la columna de ordenamiento por aeronave (`field="aeronave.registration"`).
  * Muestra de fecha y hora local formateada en la tabla.
  * Atrapado de errores devueltos en las mutaciones de eliminación con toast informativo de 5 segundos.

### 2. Reporte de Saltos de Tacómetro
* **[TachometerJumpsReport.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/reports/TachometerJumpsReport.vue):**
  * Ajuste de filtros por aeronave y tipo de origen.
  * Visualización de icono de ojo en columna Detalles y modal ampliado con información enriquecida cuando el salto proviene de un vuelo (Piloto, Finca, Zona, Hectáreas y Notas).

### 3. Ajustes de Layout de Reportes
* **[ReportsLayoutView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/reports/ReportsLayoutView.vue):**
  * Ocultamiento temporal mediante `v-if="false"` de las primeras 4 pestañas de reportes (Dashboard, Aeronaves, Pilotos, Operaciones) manteniendo la preservación del código.

### 4. Exportaciones en Bitácora
* **[BitacoraView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/bitacora/BitacoraView.vue):**
  * Reemplazada la exportación CSV por generación nativa de archivos Excel `.xlsx` utilizando la librería `xlsx` (SheetJS).
  * Añadido el botón "Exportar PDF" en el encabezado de la Bitácora con consumo del endpoint `/api/reports/bitacora/pdf` de backend y descarga directa en navegador.
* **[reports.ts](file:///home/kfilella/workspace/aero/aero-front/src/api/reports.ts):**
  * Agregada función `downloadBitacoraPdf` enviando filtros actuales de fecha y entidad.
