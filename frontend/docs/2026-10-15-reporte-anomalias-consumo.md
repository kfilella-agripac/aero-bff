# Anomalías de consumo

Se reemplazó FuelConsumptionReportsView.vue por FuelAnomaliesReportView.vue y se
habilitó su pestaña en ReportsLayoutView para admin y jefe de plataforma.
Se retiraron los tipos y métodos de consumo estimado de api/reports.ts.
El contrato nuevo reside en api/fuelAnomalies.ts y usa
`/reports/operations/fuel-anomalies` y `/reports/operations/fuel-anomalies/pdf`.

La pantalla compara referencia y consumo real por control de combustible, con
promedio ponderado en las tarjetas por combustible, tolerancia ajustable, detalle
de justificaciones, estado no evaluable y enlaces al control original. Conserva
el estilo y la navegación de la aplicación existente.

Los filtros son explícitos con Aplicar. Cambiarlos deshabilita las exportaciones
hasta cargar el nuevo reporte, para evitar archivos con otro alcance. Excel se
construye desde la respuesta aplicada; PDF utiliza los mismos filtros. Solo
anomalías afecta la tabla/exportación; los indicadores y barras mantienen todos
los controles del período y filtros, como explica la pantalla.

La utilería utils/fuelAnomalies.ts separa el contenido de Excel en cuatro hojas y
mantiene motivos de balance y espera en columnas independientes. El Excel incluye
los filtros, referencias, fecha de generación y alcance del resumen.

Detalles de cálculo, permisos y despliegue en
`aero-back/docs/2026-10-15-reporte-anomalias-consumo.md`.

Validación: compilación Vite, pruebas de utilidades y Chromium con datos de ejemplo
generados por el servicio backend. La comprobación global de vue-tsc tiene errores
existentes en otras pantallas; no presenta errores en los archivos nuevos.
