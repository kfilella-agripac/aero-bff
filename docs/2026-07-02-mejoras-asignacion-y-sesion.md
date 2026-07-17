# Mejoras en Flujo de Asignación, Sincronización de Sesión y Visualización de Desbloqueo - 02 de Julio de 2026 - Frontend

## Objetivo
Optimizar la experiencia de usuario (UX) en la pantalla de asignación de vuelos en caliente para el Jefe de Pista y Administradores, corregir la persistencia e hidratación de la sesión de usuario tras recargar la pantalla con F5, y reparar la visualización de los solicitantes/resolutores de desbloqueos semanales.

## Cambios Realizados

### 1. Indicación de Disponibilidad y Deshabilitación de Recursos Ocupados (UX Premium)
* **[AsignarVuelosView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/AsignarVuelosView.vue):**
  * Modificada la query `schedulesQuery` de TanStack Query para que realice la consulta a la API de Laravel de forma global (eliminando el parámetro `pista_id` en el payload). Esto permite que el frontend obtenga todos los vuelos planificados del día en todas las pistas.
  * Los vuelos visualizados en pantalla se filtran localmente en la propiedad computada `schedules` según la pista actualmente seleccionada (`selectedPistaId.value`).
  * Implementadas dos propiedades computadas reactivas (`assignedPilotsOtherPistas` y `assignedAircraftsOtherPistas`) para mapear al instante qué pilotos y aeronaves ya tienen un vuelo asignado hoy en **otra pista**.
  * Modificados los listados del selector de aeronaves (`aircraftOptions`) y pilotos (`getPilotsForAircraft`):
    * Si una opción ya está ocupada en otra pista hoy, se le añade un sufijo al texto indicando dónde se encuentra (ej: `Maria Gonzalez - Ocupado en Shell` o `Cessna 206 Alpha (HC-ABC) - Ocupada en Base Sur`).
    * Se añade la propiedad `disabled: true` al objeto de la opción.
  * Añadido `:optionDisabled="(opt) => opt.disabled"` en los componentes `<Dropdown>` de PrimeVue de aeronave y piloto en el template, deshabilitando visualmente la selección de recursos conflictivos.

### 2. Bloqueo de Asignación en Vuelos No Aprobados
* **[AsignarVuelosView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/AsignarVuelosView.vue):**
  * Implementada la función helper `isApproved(schedule)` para evaluar si un vuelo cuenta con el estado de aprobación `'approved'` o `'synced'`.
  * Se vinculó la propiedad `:disabled` de los selectores de **Aeronave** y **Piloto** a la condición de aprobación: si el vuelo no está aprobado por el Administrador, los selectores quedan bloqueados.
  * Agregado un banner de advertencia visual en color ámbar en el template:
    `⚠️ Planificación no aprobada por el Administrador`
    Esto previene que el Jefe de Pista intente asignar recursos a planificaciones en borrador.

### 3. Sincronización Estricta de Licencias al Cambiar de Aeronave
* **[AsignarVuelosView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/AsignarVuelosView.vue):**
  * Corregida la propiedad `isCurrentlyAssigned` en la función `getPilotsForAircraft`. 
  * Ahora, la excepción que permite mostrar al piloto actual del vuelo en la lista (incluso sin licencias por compatibilidad de visualización) solo se aplica si la aeronave seleccionada en el formulario coincide con la aeronave original de la base de datos (`assignments[scheduleId]?.aeronave_id === schedule.aeronave_id`).
  * Si el usuario cambia la aeronave en caliente (ej: de Cessna a Thrush), se evalúa estrictamente la habilitación del piloto, ocultándolo del dropdown si no es apto.

### 4. Corrección en la Hidratación de Sesión (F5)
* **[authStore.ts](file:///home/kfilella/workspace/aero/aero-front/src/stores/auth.ts):**
  * Corregido el método `fetchUser()` que hidrata los datos del usuario autenticado en la recarga física de la pantalla (F5).
  * Anteriormente, asignaba directamente la respuesta al estado `user.value = response.data`. Como el backend retorna un envoltorio `{ user: {...}, role: '...' }`, esto corrompía la estructura interna del store, haciendo que `user.pista_id` y `user.name` resultaran indefinidos y rompieran los accesos y carga de vuelos del Jefe de Pista.
  * Solucionado extrayendo explícitamente el objeto del usuario: `user.value = response.data.user`.

### 5. Corrección en Visualización de Solicitudes de Desbloqueo (snake_case)
* **[WeeklyScheduleView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/WeeklyScheduleView.vue):**
  * Corregido el acceso a las propiedades de relación en el template. El serializador de Laravel devuelve los nombres de las relaciones en snake_case (`requested_by` y `resolved_by`), mientras que Vue las leía en camelCase (`requestedBy` y `resolvedBy`), mostrando `"Usuario desconocido"` en el banner de desbloqueo.

### 6. Reorganización del Menú Lateral (Sidebar)
* **[DashboardLayout.vue](file:///home/kfilella/workspace/aero/aero-front/src/components/layout/DashboardLayout.vue):**
  * Reubicado el divisor de la sección **Gestión de Base** para que englobe al bloque de **Pilotos**, **Aeronaves** y **Documentos** en su inicio (dándoles prioridad).
  * Movidas las opciones de **Jefes de Plataforma** y **Jefes de Pista** a la parte inferior de la Gestión de Base, agrupándose antes del enlace a **Configuración**.
