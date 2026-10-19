# Frontend Daily Log - 2026-05-15

## New Feature: Soporte para Clientes Temporales

**Resumen:** Se actualizó la interfaz de gestión de clientes para soportar la creación y edición de clientes sin código SAP, incluyendo la gestión de justificaciones y evidencias.

### 1. API Service
- **Archivo:** `src/api/clientes.ts`
- **Cambios:** Añadido el método `getDocuments(id)` para recuperar la evidencia documental asociada a un cliente desde el backend.

### 2. Gestión de Clientes (UI)
- **Archivo:** `src/views/clientes/ClientesView.vue`
- **Funcionalidades Añadidas:**
  - **Formulario Reactivo:** El campo "Justificación Cliente Temporal" (Textarea) aparece automáticamente si el campo "Código SAP" está vacío.
  - **Validación Condicional:** Se valida en el cliente que, de no existir código SAP, la justificación sea obligatoria antes de enviar al servidor.
  - **Subida de Evidencia:** Se integró el componente `DocumentUploader` en el diálogo de edición. Esto permite a los administradores subir fotos o PDFs de la justificación directamente a S3 (vía backend).
  - **Carga de Documentos:** Al editar un cliente, se recuperan y muestran automáticamente los documentos previamente subidos.

### 3. Componentes y Estilo
- **Archivo:** `src/views/clientes/ClientesView.vue`
- **Cambios:**
  - Importación de `Textarea` de PrimeVue.
  - Limpieza de importaciones no utilizadas (`Client` type) para cumplir con el linter.

## Notas de Integración
- La interfaz ahora es totalmente compatible con las nuevas reglas de negocio del backend para clientes temporales.
- Se mantiene el uso de `DocumentUploader` para consistencia con el resto de módulos (Pilotos, Aeronaves).
