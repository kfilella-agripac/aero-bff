# Cambios del 21 de Mayo de 2026 - Frontend

## Mejoras en el Reporte de Planificación
- **Exportación PDF:** 
    - Se resolvieron inconsistencias visuales en el reporte exportado en PDF. Los cambios principales residen en el backend (refactorización de la plantilla de renderizado PDF), pero la vista `PlanningReportView.vue` continúa enviando correctamente las capturas en base64 de los gráficos generados por `Chart.js` para ser integradas en el documento final.
    - El flujo de descarga maneja ahora documentos mejor estructurados con detalles desglosados tanto por piloto como por aeronave.