# Código Secuencial Autoincremental para Planificaciones de Vuelo (`FlightSchedule`)

- **Fecha:** 2026-10-16
- **Módulo:** Frontend (`aero-front`)
- **Estado:** Implementado y Validado

---

## 1. Contexto y Objetivo

En la interfaz web, el dato de código de una planificación de vuelo era previamente introducido manualmente bajo la etiqueta "Código de Solicitud". Se reemplazó este mecanismo por un flujo de código secuencial autoincremental configurable y con autollenado al crear vuelos.

---

## 2. Cambios Realizados

### A. Servicios API
- `src/api/schedules.ts`:
  - Agregado método `getNextCode()` para consultar el endpoint `GET /api/flight-schedules/next-code`.

### B. Módulo de Configuración (`SettingsView.vue`)
- Incorporada tarjeta `"Código de Planificación de Vuelos"`:
  - Panel informativo con dos métricas clave:
    - **Último número utilizado** (`flight_schedule_last_code`).
    - **Próximo código a autollenar** (`flight_schedule_next_code`).
  - Campo de entrada `InputNumber` para definir el número inicial / base deseada.
  - Botón `"Actualizar número inicial"` que invoca `settingsApi.update('flight_schedule_next_code', value)`.
  - Manejo de estados de carga, validaciones de enteros positivos y notificaciones visuales de éxito y error.

### C. Formularios y Autollenado
- `src/components/schedules/FlightForm.vue`:
  - Reemplazo de la etiqueta `"Código de Solicitud"` por `"Código de Vuelo"`.
  - Actualización de placeholder de ejemplo de `"ej. RQ-2026-001"` a `"ej. 1001"`.
- `src/components/schedules/CreateScheduleDialog.vue`:
  - Al abrir el diálogo en modo creación (tanto para vuelos libres como derivados de órdenes de fumigación), se invoca `schedulesApi.getNextCode()`.
  - Se autocompleta el campo `formData.code` con el valor del próximo código sugerido.
  - Al resetear o cerrar el formulario, se limpia el estado para el siguiente ciclo.

---

## 3. Verificación
- Pruebas unitarias/componentes: 10 tests aprobados al 100%.
- Compilación de producción con Vite: generada satisfactoriamente sin advertencias de tipos.
