# Validación de Salto de Tacómetro en UI - 2026-05-20

## Cambios Realizados

### 1. Manejo de Error 422 en Ajuste Manual de Aeronaves
Se actualizó `AircraftView.vue` para procesar los errores de validación HTTP 422 retornados por la API cuando el salto de tacómetro excede el límite permitido (2.0 horas).

- **Estado de error reactivo:** Se añadió `errors` (`ref({})`) para mapear los errores de validación por campo.
- **Feedback visual:** El campo `tacometro` se marca como `:invalid` con PrimeVue y se muestra un mensaje de error debajo del input en rojo (`<small class="text-red-500">`).
- **Limpieza automática:** Los errores se limpian al abrir el diálogo de edición o inserción.

### 2. Manejo de Warnings en Registro de Vuelos
El backend ahora retorna `warnings[]` al crear un vuelo exitosamente. El componente `FlightDialog.vue` ya procesaba estos warnings de forma correcta en la respuesta 201.

## Resumen de Cambios en Aero-App (Móvil)
Para mantener la consistencia entre plataformas, se realizaron mejoras similares en la aplicación móvil:
- **Banner de Error:** Se implementó un banner interno en `FlightFormDialog` para mostrar errores 422 del backend (como el límite de 2.0h) directamente en el diálogo, evitando que el mensaje quede oculto.
- **Robustez de Datos:** Se corrigieron errores de cast en `PilotLicense` para manejar campos nulos y licencias permanentes sin fecha de expiración.

## Componentes Modificados
- `src/views/aircraft/AircraftView.vue`: Manejo de errores 422 con feedback visual por campo.
- (Aero-App) `lib/features/flights/pages/flight_form_dialog.dart`
- (Aero-App) `lib/features/pilotos/models/pilot_license.dart`
