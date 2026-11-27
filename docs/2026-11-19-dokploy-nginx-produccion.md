# Preparación de Nginx para despliegue independiente en Dokploy / QA

**Fecha:** 2026-11-19  
**Rama:** `main`  
**Alcance:** `Dockerfile.prod`, `nginx.conf` y `docker/10-bff-proxy.sh`

## Cambio realizado

- Se eliminó de `nginx.conf` el bloque `proxy_pass http://backend:8000;` hardcoded, el cual provocaba fallo de arranque de Nginx (`host not found in upstream "backend"`) al desplegar el frontend de forma independiente en Dokploy.
- Se agregó `docker/10-bff-proxy.sh` en `/docker-entrypoint.d/` dentro de `Dockerfile.prod`: si se define la variable de entorno opcional `BFF_UPSTREAM` (ej. `http://aero-bff:8000`), habilita el proxy `/api`; de lo contrario, Nginx sirve exclusivamente la SPA compilada (`VITE_API_BASE_URL` apuntando al BFF).
