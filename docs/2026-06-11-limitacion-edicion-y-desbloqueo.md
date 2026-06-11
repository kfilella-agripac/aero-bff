# Interfaz de Desbloqueo y Restricción de Edición - 2026-06-11

## Objetivo
Desarrollar los componentes y la lógica de interfaz para soportar el flujo de solicitudes de desbloqueo de planificaciones, asegurando una experiencia de usuario clara y con alto contraste para administradores y jefes de plataforma.

## Cambios Realizados

### 1. Nuevos Componentes
- **`RequestUnlockDialog.vue`:** Interfaz para el Jefe de Plataforma. Permite ingresar justificación, elegir vuelos de forma vertical (con scroll y alto contraste) y gestionar documentos adjuntos. Soporta modo de creación y edición de solicitudes pendientes.
- **`ResolveUnlockDialog.vue`:** Interfaz para el Administrador. Muestra los detalles del solicitante, justificación resaltada y lista de vuelos clickeables para inspección profunda. Se eliminaron clases de modo oscuro para garantizar visibilidad total sobre fondos claros.
- **`FlightForm.vue`:** Refactorización del formulario de `CreateScheduleDialog` en un componente independiente y reutilizable para facilitar el mantenimiento y soportar el modo de solo lectura.

### 2. Vista de Horario Semanal (`WeeklyScheduleView.vue`)
- **Banners Dinámicos:**
    - **Ámbar (Pendiente):** Muestra los vuelos solicitados y la justificación. Incluye botones de "Revisar" (Admin) o "Editar Solicitud" (Jefe).
    - **Rojo (Rechazado):** Informa al Jefe de Plataforma sobre el motivo del rechazo.
    - **Verde (Aprobado):** Muestra las observaciones del Admin mientras la semana esté desbloqueada.
- **Lógica de Bloqueo:** Los botones de editar y eliminar vuelos individuales se deshabilitan automáticamente si el vuelo está aprobado y no hay un desbloqueo activo.
- **Navegación de Vuelos:** Al hacer clic en un vuelo dentro de una solicitud, se abre automáticamente el detalle completo del mismo.

### 3. API y Tipos
- **`schedulesApi`:** Añadidos métodos `requestUnlockWeek`, `updateUnlockRequest` y `resolveUnlockRequest`.
- **TypeScript:** Definida la interfaz `WeeklyUnlockRequest` y actualizadas las respuestas de la planificación semanal para incluir el historial de solicitudes.

## Mejoras de UX y Visibilidad
- **Alto Contraste:** Se forzaron colores oscuros (`slate-900`, `slate-800`) en todos los popups de revisión para evitar que los textos fueran invisibles.
- **Jerarquía Visual:** Uso de iconos de calendario, negritas intensas (Black/Bold) y bordes gruesos para diferenciar las tarjetas de vuelos del fondo.
- **Feedback de Error:** Se mejoró la extracción de mensajes del backend (casos de conflictos de pilotos o aeronaves) para mostrarlos de forma amigable al usuario.

## Impacto
- Flujo de trabajo transparente y guiado para la modificación de datos críticos.
- Eliminación de errores de interpretación mediante la visualización de datos legibles en lugar de IDs técnicos.
