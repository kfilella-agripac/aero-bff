# Autocompletado de Tacómetro y Mejoras de UX en Vuelos - 2026-05-07

## Funcionalidades Implementadas

### 1. Autocompletado en "Registrar Vuelo"
- Al abrir el diálogo de registro de vuelo, se realiza una consulta automática al backend para obtener el tacómetro actual de la aeronave.
- El campo `Tacómetro Salida` se pre-llena con este valor, reduciendo errores manuales.
- Se añadió un indicador visual (spinner) mientras se recupera el valor.

### 2. Advertencia de Cambio Manual
- Si el usuario decide cambiar manualmente el tacómetro de salida, aparece una advertencia (`Message` de PrimeVue) indicando que el valor difiere del registro actual de la aeronave.

### 3. Bloqueo de Programaciones Pasadas (Integridad del Kardex)
- En `FlightList.vue`, al expandir los vuelos de una jornada, se verifica si la programación permite ediciones.
- Si existe una programación posterior con vuelos, se bloquean los botones de:
    - **Agregar Vuelo**
    - **Editar Vuelo**
    - **Eliminar Vuelo**
- Se muestra un mensaje informativo con un icono de candado explicando el motivo del bloqueo.

## Componentes Modificados
- `src/api/flights.ts`: Se añadió el método `latestTacometer`.
- `src/components/flights/FlightDialog.vue`: Lógica de autocompletado y advertencias.
- `src/components/flights/FlightList.vue`: Validación de estado de la programación y bloqueo de acciones.
