# Refactor de Interfaz: Gestión de Habilitaciones y Certificados Médicos

**Fecha:** 13 de mayo de 2026  
**Estado:** Completado  
**Repositorio:** AERO-FRONT

## Objetivo
Rediseñar la interfaz de gestión de pilotos para adaptarla a la nueva política de documentos (Habilitaciones permanentes vs. Certificados Médicos renovables).

## Cambios Realizados

### 1. Tipos y API
- **`src/types/pilot.ts`:** Actualizadas las interfaces `Pilot`, `PilotLicense` y añadidas `PilotMedicalCertificate` y sus validaciones.
- **`src/types/dashboard.ts`:** Se reemplazaron las referencias de licencias expiradas por certificados médicos expirados.
- **`src/api/pilots.ts`:** Implementados los métodos CRUD para `medicalCertificates` y ajustados los de `licenses`.

### 2. Componentes
- **`LicenseManager.vue`:** Simplificado para gestionar habilitaciones. Se eliminaron los campos de número de licencia, modelo de aeronave, fecha de vencimiento y estatus.
- **`MedicalCertificateManager.vue` (Nuevo):** Componente dedicado a la gestión de certificados médicos. Incluye:
    - Registro de fechas de emisión y vencimiento.
    - Integración con `DocumentUploader` para múltiples archivos PDF/Fotos.
    - Indicadores visuales de vigencia (Vencido, Vence pronto, Vigente).

### 3. Vistas y Dashboard
- **`PilotsView.vue`:** El diálogo de gestión ahora utiliza `TabView` para separar claramente las Habilitaciones del Certificado Médico.
- **`DocumentsView.vue`:**
    - Renombrado el tab a "Documentos de Pilotos".
    - La tabla ahora muestra habilitaciones como tags informativos azules y el certificado médico con sus respectivos estados de vencimiento.
    - Corregida la carga de relaciones en las consultas para evitar mensajes de "Sin certificado".
- **`DashboardView.vue`:**
    - Los widgets de "Documentos Vencidos" y "Por Vencer" ahora rastrean certificados médicos.
    - Se actualizó la terminología en los diálogos de alertas críticas.

## Mejoras de UX
- Las habilitaciones ahora se muestran como permanentes (color azul), reduciendo la fatiga visual por alertas innecesarias.
- El flujo de subida de documentos médicos ahora soporta PDFs correctamente tras arreglar el controlador en el backend.

## Verificación
- Confirmado que las métricas del dashboard coinciden con los datos del backend.
- Verificada la subida y visualización de documentos en las nuevas pestañas de gestión.
