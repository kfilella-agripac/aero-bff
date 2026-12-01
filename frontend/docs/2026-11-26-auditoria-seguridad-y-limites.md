# Auditoría de seguridad y límites de subida en Nginx (aero-front)

**Fecha:** 2026-11-26  
**Rama:** `fix/seguridad-y-limites`  
**Alcance:** Cabeceras de seguridad HTTP y límite de cuerpo en Nginx de producción.

## 1. Hallazgos y remediaciones aplicadas

- **`nginx.conf`:**
  - Configurado `client_max_body_size 55m;` para soportar peticiones multipart de hasta 50 MB (30 MB por archivo) cuando se utilice el proxy opcional `BFF_UPSTREAM`.
  - Agregadas cabeceras de seguridad HTTP: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy`.
- **Observación XSS / Tokens:** no se encontraron usos de `v-html` ni `innerHTML` en el código fuente. El token de sesión continúa en `localStorage` (`src/stores/auth.ts`), evaluándose migración a cookie `HttpOnly` en una iteración posterior.
