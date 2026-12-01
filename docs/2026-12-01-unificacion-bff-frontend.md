# Unificación de `aero-bff` y `aero-front` en un solo repositorio y despliegue

**Fecha:** 2026-12-01  
**Rama:** `feat/unify-bff-frontend`

## Resumen

Se unificaron los proyectos `aero-bff` (Symfony 7.4 / PHP 8.4) y `aero-front` (Vue 3 + Vite) dentro del repositorio `aero-bff` para simplificar el mantenimiento y consolidar el despliegue en Dokploy en una sola aplicación.

## Estructura del Repositorio

```text
aero-bff/
├── Dockerfile              # Build multi-stage unificado para producción (Dokploy)
├── .dockerignore           # Exclusiones de build para bff/ y frontend/
├── compose.yaml            # Entorno local autónomo (bff :8000 + frontend :5173)
├── docker/
│   ├── nginx.conf          # Nginx :80 (SPA + FastCGI /api → PHP-FPM)
│   ├── supervisord.conf    # Gestión de procesos php-fpm y nginx
│   └── entrypoint.sh       # Limpieza/warmup de caché Symfony y arranque
├── bff/                    # Código fuente de Symfony BFF + Dockerfile dev
├── frontend/               # Código fuente de Vue 3 (importado con historial vía git subtree)
└── docs/                   # Documentación técnica
```

## Estrategia de Despliegue (Docker / Dokploy)

El `Dockerfile` en la raíz construye una imagen única en dos etapas:

1. **Stage 1 (`node:22-alpine`)**: Instala dependencias de `frontend/` y compila la SPA con `VITE_API_BASE_URL=/api`.
2. **Stage 2 (`php:8.4.28-fpm`)**: Instala extensiones PHP, dependencias Composer de `bff/`, `nginx` y `supervisor`.
   - **Nginx** escucha en el puerto `80`, sirve la SPA estática (`/usr/share/nginx/html`) y enruta `/api` directamente por FastCGI (`127.0.0.1:9000`) hacia `bff/public/index.php`.
   - **Same-origin (`/api`)**: Al servirse frontend y BFF bajo el mismo dominio y puerto en producción, no se requieren configuraciones adicionales de CORS ni un dominio separado para el BFF.
   - Se conservan los límites de subida (`client_max_body_size 55m` en Nginx, `upload_max_filesize = 30M` y `post_max_size = 55M` en PHP) y `clear_env = no` en PHP-FPM para propagar variables de entorno de Dokploy.

## Desarrollo Local

- **Autónomo desde `aero-bff/`**: `docker compose up -d` levanta `bff` (`:8000`) y `frontend` (`:5173` con hot-reload).
- **Monorepo (`aero/compose.yaml`)**: Actualizado para apuntar a `./aero-bff/bff` y `./aero-bff/frontend`.

## Verificación

- Build de imagen unificada `Dockerfile` validado.
- Suite PHPUnit en `bff/`: 17 pruebas, 127 aserciones en verde.
- Smoke test del contenedor unificado (`Nginx + PHP-FPM + Supervisor`): `/` y `/login` responden `HTTP 200`, `/api/health` enruta al BFF Symfony y `/api/reports/planning` exige autenticación Bearer (`HTTP 401`).
