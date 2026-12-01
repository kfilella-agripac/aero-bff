# Documentación Frontend: Módulo de Bloqueo de Programaciones y Gestión de Diálogos

**Fecha:** 30 de Julio de 2026  
**Módulo:** Aero-Front (Vue 3.5, TypeScript, PrimeVue 4)

---

## 1. Resumen de Cambios

Se implementaron las interfaces de usuario para permitir a los administradores y jefes de pista **bloquear y desbloquear itinerarios de vuelo**, capturando el tipo de novedad correspondiente, las observaciones detalladas y la carga de evidencias en formato digital (imágenes o PDF).

---

## 2. Componentes Creados y Modificados

### 1. `src/components/schedules/BlockScheduleDialog.vue` (Nuevo Componente Modal)
- **Modos de Operación**: `block` (Bloquear) y `unblock` (Desbloquear).
- **Campos del Formulario**:
  - Dropdown interactivo PrimeVue `<Select>` cargando tipos de novedad que tengan activada la bandera `es_bloqueo_vuelo`.
  - Área de texto `<Textarea>` con validación en tiempo real (mínimo 10 caracteres requeridos).
  - Selector de archivos múltiples para adjuntar evidencias operativas o mecánicas.
- **Retroalimentación Visual**: Mensajes de advertencia `<Message severity="warn">` informando sobre la restricción de prevuelos/vuelos en itinerarios bloqueados.
- **Integración con TanStack Query**: Uso de `useMutation` para invocar la API y actualizar automáticamente la caché (`invalidateQueries(['schedules'])`).

### 2. Actualización de Vistas de Programación
- **`WeeklyScheduleView.vue` & `SchedulesListView.vue`**:
  - Incorporación del botón de acción contextual de **Bloquear / Desbloquear** en las filas o tarjetas de programación.
  - Renderizado de badges o indicadores de estado para itinerarios bloqueados (`is_blocked = true`), resaltando el motivo del bloqueo.
- **`FlightList.vue` & `CreateScheduleDialog.vue`**:
  - Deshabilitación de botones de edición o registro de prevuelo en itinerarios que contengan el estado de bloqueo activo.

### 3. Configuración de Catálogo (`NovedadTipos.vue`)
- Inclusión del checkbox / toggle `es_bloqueo_vuelo` en la tabla y modal de creación/edición del catálogo de tipos de novedad.

---

## 3. Integración con API Client & Tipos TypeScript

- **`src/types/schedule.ts`**:
  - Nuevos campos en la interfaz `FlightSchedule`:
    - `is_blocked?: boolean`
    - `block_reason?: string | null`
    - `blocked_at?: string | null`
    - `novedad_tipo_id?: number | null`
    - `novedad_id?: number | null`
- **`src/api/schedules.ts`**:
  - Función `block(id: number, data: { novedad_tipo_id: number; reason: string; documents?: File[] })`: Envía petición `multipart/form-data` a `POST /api/flight-schedules/{id}/block`.
  - Función `unblock(id: number)`: Envía petición a `POST /api/flight-schedules/{id}/unblock`.
- **`src/api/novedadTipos.ts`**:
  - Campo `es_bloqueo_vuelo?: boolean` incorporado a la interfaz `NovedadTipo`.

---

## 4. Validación de Compilación

- **`npm run build`**: Ejecutado correctamente sin errores de TypeScript ni fallos en el bundle de producción.
