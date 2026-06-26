# Asignación Opcional de Pilotos/Aeronaves y Rol de Jefe de Pista - 25 de Junio de 2026 - Frontend

## Objetivo
Adaptar el panel de administración para soportar la creación y edición de horarios de vuelo sin piloto y aeronave asignados. Crear un Dashboard web especializado y optimizado para el rol de **Jefe de Pista**, permitiendo que este usuario visualice las asignaciones pendientes y realizadas de su pista, filtre por fecha y asigne rápidamente pilotos y aeronaves con validaciones en caliente.

## Cambios Realizados

### 1. Tipos de TypeScript
* **[schedule.ts](file:///home/kfilella/workspace/aero/aero-front/src/types/schedule.ts):**
  * Modificadas las propiedades `piloto_id`, `aeronave_id`, `piloto` y `aeronave` en la interfaz `FlightSchedule` para ser opcionales y nullables (`number | null | undefined`).
* **[common.ts](file:///home/kfilella/workspace/aero/aero-front/src/types/common.ts):**
  * Registrado el rol `'jefe_pista'` en la interfaz `User` y añadida la propiedad opcional `pista_id?: number | null`.

### 2. Formularios de Vuelo
* **[FlightForm.vue](file:///home/kfilella/workspace/aero/aero-front/src/components/schedules/FlightForm.vue):**
  * Removidos los asteriscos `*` de obligatorio en los campos "Piloto" y "Aeronave".
  * Habilitado el dropdown de pilotos de manera independiente para que se pueda seleccionar sin necesidad de elegir una aeronave primero.
* **[CreateScheduleDialog.vue](file:///home/kfilella/workspace/aero/aero-front/src/components/schedules/CreateScheduleDialog.vue):**
  * Removida la validación del lado del cliente que exigía ingresar piloto y aeronave antes de enviar el formulario.
  * Ajustada la computación de `validPilotsForAircraft` para que, si no hay una aeronave seleccionada, liste todos los pilotos con examen médico vigente; y si ya hay aeronave, filtre por licencias de su tipo.
  * Añadida coalescencia nula `?? null` al poblar piloto y aeronave desde props.

### 3. API y Rutas
* **[schedules.ts](file:///home/kfilella/workspace/aero/aero-front/src/api/schedules.ts):**
  * Definido el método `assign(id, data)` para llamar al patch `PATCH /api/flight-schedules/{id}/assign` del backend.
* **[auth.ts](file:///home/kfilella/workspace/aero/aero-front/src/stores/auth.ts):**
  * Agregada la propiedad computada reactiva `isJefePista` en el store de Pinia.
* **[index.ts](file:///home/kfilella/workspace/aero/aero-front/src/router/index.ts):**
  * Ajustado el guard de navegación para que `isJefePista` sea considerado como `isStaff` y le permita acceder al layout administrativo.

### 4. Vistas y Nuevo Dashboard
* **[DashboardView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/dashboard/DashboardView.vue):**
  * Ajustado el chequeo de entrada en `onMounted` para dejar pasar al jefe de pista y agregado renderizado condicional en la plantilla para mostrar el dashboard del jefe de pista si corresponde.
* **[JefePistaDashboard.vue](file:///home/kfilella/workspace/aero/aero-front/src/components/dashboard/JefePistaDashboard.vue):**
  * Creado el componente del Dashboard especializado para el Jefe de Pista. Presenta estadísticas del día, tarjetas de asignación rápida y listado de vuelos de su pista.
  * **Mejoras de Usabilidad y Estructura:**
    * **Separación en Pestañas:** Se divide la vista en dos sub-pantallas independientes: *Resumen del Día* (para ver estadísticas y la cuadrícula informativa completa) y *Asignar Vuelos* (que maximiza el espacio vertical y se dedica 100% al trabajo interactivo de asignaciones).
    * **Listado Unificado de Asignaciones:** Se unificó el listado eliminando la separación física entre "pendientes" y "asignados" para evitar saltos bruscos en el scroll de la pantalla. En su lugar, se utilizan indicadores visuales (`Tags`) claros de estado: *Pendiente* (ámbar), *Asignado* (verde) y *Bloqueado* (gris/candado).
    * **Edición en Caliente Directa:** Permite realizar y cambiar la asignación constantemente de forma directa sobre los dropdowns de las tarjetas, apareciendo botones de confirmación y deshacer solo cuando hay cambios locales sin guardar.
    * **Navegación de Fechas Rápida:** Añadidos botones de flechas (`<` y `>`) para avanzar y retroceder día por día de forma ágil, además de un botón rápido para volver al día de "Hoy".
    * **Bloqueo por Actividad:** Se evalúa la presencia de actividad real (vuelos iniciados o prevuelos listos). Si el vuelo cuenta con actividad, se deshabilitan los dropdowns de reasignación y se muestra un indicador visual de bloqueo (`Tag` con candado y Tooltip explicativo) para mantener la integridad e impedir cambios no permitidos.


