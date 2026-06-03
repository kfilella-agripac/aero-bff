# Registro de Cambios - 03 de Junio de 2026 - Frontend

## Aprobación Semanal y Soporte de Roles

### 1. Gestión de Roles y Navegación
- **Soporte para `jefe_plataforma`:** Se actualizó el modelo de `User` y el store de Pinia (`auth.ts`) para reconocer el nuevo rol operativo.
- **Seguridad en Rutas:**
    - Se introdujo el meta-campo `requiresStaff` en el router para agrupar rutas accesibles tanto por Admin como por Jefe de Plataforma.
    - Se implementaron guards de navegación que redirigen correctamente según el nivel de acceso (ej. restringiendo estrictamente la página de Configuración a `admin`).
- **Sidebar y Layout:** Se condicionó la visibilidad de los enlaces de navegación para mostrar solo lo pertinente a cada rol.

### 2. Módulo de Planificación Semanal
- **Botón de Aprobación Masiva:** Nueva funcionalidad para aprobar todos los vuelos pendientes de la semana actual con un solo clic.
- **Aprobación Individual:** Se integró el botón de aprobación directa en la tabla de horarios (restringido a Admin).
- **Indicadores Visuales:** Se añadió una columna de **Estado** que utiliza etiquetas de colores (`Tag`) para distinguir entre "Borrador" y "Aprobado".
- **Diálogos de Confirmación:** Implementación de `ConfirmDialog` global para validar acciones críticas de aprobación y envío de correos.

### 3. Restricciones Operativas
- **Bloqueo de Bitácora:** En la vista expandida de vuelos, se bloquea la creación, edición y eliminación de "Piernas de Vuelo" si la planificación aún está en modo borrador.
- **Mensajes Informativos:** Se añadieron banners informativos con icono de candado para explicar por qué las acciones están deshabilitadas en planificaciones pendientes.

### 4. Correcciones de Integridad y Estilo
- **Type Safety:** Se resolvieron errores de TypeScript en las interfaces de `Schedule` y `User`.
- **UX en Dashboard:** Se habilitó el acceso total al panel de control para el rol operativo, permitiendo visualizar alertas de documentos y métricas generales.
- **Configuración:** La vista de `Settings` ahora valida internamente los permisos del usuario para evitar accesos no autorizados mediante manipulación de URL.

## Archivos Afectados
- **Core:** `router/index.ts`, `stores/auth.ts`.
- **Vistas:** `WeeklyScheduleView.vue`, `DashboardView.vue`, `SettingsView.vue`, `ReportsLayoutView.vue`.
- **Componentes:** `FlightList.vue`, `DashboardLayout.vue`, `App.vue`.
- **Tipos:** `types/common.ts`, `types/schedule.ts`.
- **API:** `api/schedules.ts`.
