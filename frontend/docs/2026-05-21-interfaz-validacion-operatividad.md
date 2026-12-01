# Integración de Validación de Operatividad y Filtrado de Pilotos

**Fecha:** 21 de mayo de 2026  
**Estado:** Completado  
**Repositorio:** AERO-FRONT

## Objetivo
Actualizar la interfaz de usuario para reflejar las restricciones de operatividad basadas en la vigencia de documentos de pilotos y habilitaciones de aeronaves.

## Cambios Realizados

### 1. Filtrado en Creación de Programaciones
- Se actualizó `CreateScheduleDialog.vue` para filtrar la lista de pilotos seleccionables.
- Ahora solo se muestran pilotos que cumplen simultáneamente con:
    1. Habilitación permanente para el tipo de aeronave seleccionada.
    2. Certificado médico vigente.

### 2. Registro de Vuelos (Bitácora)
- **FlightList.vue:** Se añadió la consulta al endpoint de `operation-status` al expandir el acordeón de vuelos. Se muestra un banner de advertencia y se deshabilita el botón "Agregar Vuelo" si el piloto no está autorizado.
- **FlightDialog.vue:** Se integró la validación dentro del diálogo de creación de vuelos individuales, bloqueando el guardado si existen impedimentos legales.

### 3. Servicios API
- Se añadió el método `getOperationStatus` en `src/api/schedules.ts` para conectar con el nuevo endpoint del backend.

## Impacto en UX
- Los administradores ya no pueden asignar pilotos no habilitados a nuevas programaciones.
- Se visualiza claramente el motivo del bloqueo operativo directamente en la gestión de vuelos diarios.
