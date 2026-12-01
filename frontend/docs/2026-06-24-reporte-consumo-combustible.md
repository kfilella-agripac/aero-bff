# Reporte de Consumo de Combustible - 24 de Junio de 2026 - Frontend

> Este reporte fue reemplazado por [Anomalías de consumo](2026-10-15-reporte-anomalias-consumo.md). Este documento conserva el diseño anterior como referencia histórica.


## Objetivo
Desarrollar la interfaz del nuevo Reporte de Consumo de Combustible, integrando filtros multidimensionales, gráficos interactivos de barras y opciones de exportación a Excel y PDF, además de habilitar la configuración de los ratios de consumo (galones/hora) para administradores.

## Cambios Realizados

### 1. Panel de Configuración (`SettingsView.vue`)
* Se agregó la tarjeta de **Consumo de Combustible** con controles de entrada numérica (`InputNumber` de PrimeVue) para editar los ratios de Cessna y Thrush.
* Se implementó el guardado persistente invocando al controlador de configuraciones del backend. Esta sección está restringida y solo se renderiza si el usuario es `admin`.

### 2. Integración de API (`src/api/reports.ts`)
* Se definieron los tipos de TypeScript para la respuesta estructurada del consumo (`FuelConsumptionSummary`, `FuelConsumptionFlight`, `FuelConsumptionChartItem`, `FuelConsumptionReportResponse`).
* Se integraron los métodos `getFuelConsumption` y `downloadFuelConsumptionPdf` (que recibe imágenes de gráficos en base64) en el objeto `reportsApi`.

### 3. Vista del Reporte (`src/views/reports/FuelConsumptionReportsView.vue`) [NUEVA]
* Componente principal del reporte que incluye:
  - Barra de filtros idéntica a los otros reportes de planificación (rango de fechas, selección múltiple de pilotos, aeronaves, pistas, clientes, fincas y zonas).
  - Tarjetas KPI que totalizan vuelos, horas de tacómetro, consumo de Thrush, consumo de Cessna y consumo total.
  - 3 Gráficos de barras interactivos (Consumo por Piloto, Aeronave y Cliente) renderizados mediante `vue-chartjs`.
  - DataTable ordenable y paginada con el detalle vuelo por vuelo.
  - Exportación a Excel (.xlsx) estructurada localmente en dos pestañas ("RESUMEN" y "DETALLE VUELOS") mediante la librería `xlsx`.
  - Exportación a PDF llamando a la API de Laravel e inyectando las representaciones de imagen (base64) de las gráficas de Chart.js actuales para que aparezcan en el PDF.

### 4. Layout de Reportes (`src/views/reports/ReportsLayoutView.vue`)
* Se importó y registró la pestaña **"Consumo de Combustible"** en el `TabView` global del módulo de reportes.
