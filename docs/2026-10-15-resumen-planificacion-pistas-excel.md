# Descarga de Resumen Semanal "Por Pista" y Envío de Correo de Notificación

**Fecha:** 2026-10-15  
**Módulo:** Horarios Semanales y Reportes  
**Repositorio:** `aero-front`

## Contexto y Requerimientos
1. En la vista semanal (`WeeklyScheduleView.vue`), permitir descargar el nuevo formato simplificado en Excel agrupado por pistas ("Por Pista").
2. Mantener la opción de descarga del reporte detallado ("Detalles").
3. Permitir reenviar el correo de notificación de aprobación en cualquier momento una vez aprobada la semana sin bloquear la interfaz ni los vuelos.

## Cambios Implementados
- **Botón de exportación Excel ("Por Pista"):** Añadido menú desplegable o botón dedicado para descargar el archivo Excel estructurado por pistas.
- **Botón de reenvío de correo:** Visible cuando la semana está aprobada, permitiendo despachar el correo con el Excel adjunto a los destinatarios configurados.
- **Remoción de bloqueos por aprobación:** Se removieron las restricciones de bloqueo en la UI para permitir la adición continua de vuelos.
