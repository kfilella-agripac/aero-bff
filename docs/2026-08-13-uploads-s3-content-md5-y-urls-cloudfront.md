# Documentación Frontend: Subida Real a S3 con Content-MD5 y URLs de CloudFront

**Fecha:** 13 de Agosto de 2026
**Módulo:** Aero-Front (Vue 3.5, TypeScript, PrimeVue 4)

---

## 1. Resumen de Cambios

Se reactivó la **subida real de documentos a S3** (presigned PUT desde el navegador) y se corrigió la resolución de URLs de adjuntos de novedades, que apuntaban a paths relativos (localhost) en lugar de la URL pública de CloudFront.

---

## 2. Subida Real a S3 (`DocumentUploader.vue`)

### 2.1 Problema anterior
- El bloque `fetch(data.upload_url, { method: 'PUT', body: file, 'Content-MD5': ... })` estaba **comentado** (bypass temporal), reemplazado por `const uploadResponse = { ok: true }`.
- Resultado: el navegador nunca subía el archivo a S3, pero el backend creaba el registro en `documents` → las URLs quedaban rotas ("denied"/404).

### 2.2 Solución
- Se **reactivó el helper `hexToBase64()`** (convierte el MD5 hex calculado por SparkMD5 a base64).
- Se **reactivó el bloque de PUT real** a la URL presigned de S3, enviando:
  - `Content-Type`: el MIME del archivo.
  - `Content-MD5`: el hash MD5 en base64 (requerido porque el bucket tiene **Object Lock** habilitado).
- Solo si el PUT responde `ok`, se llama a `completeUpload`.

---

## 3. URLs de Adjuntos de Novedades (CloudFront)

### 3.1 Problema anterior
- `FlightList.vue` y `NovedadesList.vue` usaban `:href="doc.path"` directamente. `path` es una ruta relativa de S3 (ej. `aero-dev/documents/...`), que el navegador resolvía contra `localhost:5173` → enlace roto.

### 3.2 Solución
- **Nuevo helper `resolveDocumentUrl(doc)`** en ambos componentes: prioriza `doc.url` (la URL pública de CloudFront que expone el modelo `Document` del backend) y, si no existe, construye la URL desde el path.

### 3.3 Tipos
- `src/api/novedades.ts`: el tipo `documents` ahora incluye `url?: string`.
- `FlightList.vue`: el prop `novedadDocuments` incluye `url?: string`.

---

## 4. Verificación

- Build de producción con Node 22: **OK** (el entorno por defecto con Node 14 falla por sintaxis moderna `||=`/`??=`, no por el código).
