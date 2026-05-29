# Interfaz de Cumplimiento por Pistas y Configuración de Notificaciones

## Fecha: 2026-05-22

### Cambios Realizados:
- **Nuevo Módulo de Configuración**: Vista `SettingsView.vue` para gestionar los destinatarios de los correos semanales y permitir el envío manual de reportes.
- **Vista de Cumplimiento por Pistas**:
    - Integración de `PistaPlanningReport.vue` en el módulo de reportes.
    - Filtros avanzados: Integración de `DateRangeSelector` con periodos predefinidos (Hoy, Esta Semana, Este Mes, etc.).
    - Selección múltiple de pistas.
    - Visualización de KPIs (Hectáreas Planificadas, Ejecutadas, Faltantes y % de Cumplimiento).
    - Detalle expandible por cada item de planificación.
- **Estandarización de Métricas**: El cumplimiento se calcula primordialmente por hectáreas, mostrando el cumplimiento por schedule como dato secundario.
- **Escala de Colores**:
    - Verde: 81-100%
    - Amarillo: 61-80%
    - Rojo: 0-60%
- **Rutas y Navegación**: Registro de nuevas rutas en el router y adición del acceso a "Configuración" en el sidebar principal.

### Impacto:
Proporciona una herramienta visual clara para el seguimiento de metas operativas y centraliza la administración de notificaciones del sistema.
