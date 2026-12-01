# Unificación de Jefe de Pista y Soporte Multi-Pista en Frontend

**Fecha:** 2026-10-16  
**Módulo:** Dashboard, Gestión de Jefes de Pista, Navegación y Asignación de Vuelos  
**Repositorio:** `aero-front`

## Contexto y Motivación
Con la unificación de los roles `jefe_plataforma` y `jefe_pista` en el rol consolidado **`jefe_pista`**, el frontend requería:
1. Eliminar la vista, rutas y servicios exclusivos de "Jefes de Plataforma".
2. Adaptar la pantalla de administración de Jefes de Pista para permitir asignar **N pistas (1 o más)** por usuario.
3. Permitir al Jefe de Pista acceder a las secciones que antes eran exclusivas de plataforma (Horarios/Planificación, Bitácora, Reportes, Novedades y Solicitudes de Desbloqueo Semanal).
4. Soportar navegación y filtrado multi-pista en la vista de Asignación de Vuelos y en el Dashboard de Jefe de Pista.

## Cambios Implementados

### 1. Tipos de Datos y API
- **`src/types/common.ts` & `src/types/api.ts`:**
  - `UserRole`: actualizado a `'piloto' | 'mecanico' | 'admin' | 'jefe_pista'` (removido `'jefe_plataforma'`).
  - `User` interface: agregadas las propiedades `pistas?: Array<{ id: number; name: string }>` y `pista_ids?: number[]`.
- **`src/api/jefePlataforma.ts`:**
  - Archivo eliminado por completo.
- **`src/api/jefePista.ts`:**
  - Interfaz `JefePista` actualizada con `pistas?: Pista[]` y `pista_ids?: number[]`.

### 2. Store de Autenticación (`src/stores/auth.ts`)
- Eliminado el getter `isJefePlataforma`.
- Mantenido `isJefePista`, el cual ahora gobierna todos los permisos operativos correspondientes a la gestión de pistas.

### 3. Vistas y Componentes
- **`src/views/jefesPlataforma/JefesPlataformaView.vue`:**
  - Directorio y vista eliminados.
- **`src/views/jefesPista/JefesPistaView.vue`:**
  - En la tabla `DataTable`: se reemplazó la columna de pista única por "Pistas Asignadas", renderizando etiquetas (`Tag` de PrimeVue) con los nombres de todas las pistas asignadas.
  - En el modal de creación y edición: se sustituyó el `Dropdown` por el componente `MultiSelect` de PrimeVue (`v-model="formData.pista_ids"`, `display="chip"`, `placeholder="Seleccione una o más pistas"`).
  - Se agregó validación de selección obligatoria de al menos 1 pista (`min: 1`).
- **`src/views/schedules/AsignarVuelosView.vue`:**
  - El selector de pistas del encabezado ahora permite a los Jefes de Pista con múltiples pistas alternar entre cualquiera de sus pistas asignadas o seleccionar "Todas mis pistas" (`all`).
  - El filtrado de vuelos y detección de conflictos entre pistas se adapta dinámicamente a las pistas asignadas al usuario.
- **`src/components/dashboard/JefePistaDashboard.vue`:**
  - Incorpora selector de pistas (`pistaFilterOptions`) para alternar entre pistas individuales o "Todas mis pistas".
  - Muestra tarjetas de estadísticas (Total Vuelos, Pendientes de Asignar, Asignados) calculadas sobre las pistas del jefe de pista.
- **`src/views/dashboard/DashboardView.vue`:**
  - Se unificó el dashboard para el rol `jefe_pista`, mostrando los KPIs operativos generales (cumplimiento de hectáreas, estado semanal y operaciones de hoy), accesos rápidos a Planificar Semana, Asignar Vuelos y Ver Bitácora, complementado con el panel operativo `<JefePistaDashboard />`.
- **`src/views/schedules/WeeklyScheduleView.vue`:**
  - Se actualizaron los banners y acciones de solicitud de desbloqueo semanal para que el `jefe_pista` pueda solicitar y gestionar desbloqueos de edición.
- **`src/components/layout/DashboardLayout.vue`:**
  - Eliminado el ítem "Jefes de Plataforma" del menú de administración.
  - Habilitados los enlaces de "Horarios", "Bitácora", "Reportes", "Novedades" y "Combustible" para `authStore.isJefePista`.
- **`src/router/index.ts`:**
  - Eliminada la ruta `/jefes-plataforma`.
  - Actualizado el guard de navegación `isStaff` para evaluar `authStore.isAdmin || authStore.isJefePista`.
