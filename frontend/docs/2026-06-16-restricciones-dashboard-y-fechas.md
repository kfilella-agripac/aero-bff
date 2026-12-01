# Documentación Técnica - Frontend (16/06/2026)

## 1. Restricción de Accesos (RBAC)
Se ha implementado una segregación de funciones más estricta para el rol `jefe_plataforma`.

*   **Rutas**: Se actualizaron las guardas de navegación en `router/index.ts` para que los módulos de Documentos, Pilotos, Aeronaves y Gestión de Base requieran `requiresAdmin`.
*   **Interfaz**: El menú lateral en `DashboardLayout.vue` ahora oculta dinámicamente estas opciones para roles que no sean administradores.

## 2. Rediseño del Dashboard Operativo
Nueva interfaz para el Jefe de Plataforma enfocada en el cumplimiento de metas.

*   **KPIs**: Implementación de barra de progreso para hectáreas semanales.
*   **Operaciones**: Tarjetas de estado para los vuelos del día (Programados, En Progreso, Finalizados).
*   **Acceso Rápido**: Botones optimizados para Planificación Semanal y Bitácora.

## 3. Corrección de Sincronización de Fechas
Solución al desfase de fechas por zona horaria en los reportes.

*   **Problema**: El uso de `.toISOString()` convertía la fecha local a UTC, desplazando el día en regiones con desfase negativo (como Ecuador UTC-5).
*   **Solución**: 
    *   Se actualizó `DateRangeSelector.vue` para fijar la hora a `00:00:00` local en rangos predefinidos.
    *   Se reemplazó `.toISOString()` por `format(date, 'yyyy-MM-dd')` de la librería `date-fns` en todas las llamadas a la API de reportes.
