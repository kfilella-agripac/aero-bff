# Desarrollo con Docker (Aero-Front)

El frontend se ejecuta en el stack de Docker de **Aero-Back** (el `compose.yaml` vive en `aero-back` y referencia este repositorio como carpeta hermana).

## Puesta en marcha

```bash
# Desde aero-back (con este repo clonado como ../aero-front)
git checkout docker          # si aún no estás en la rama docker (o ya mergeada en main)
cd ../aero-back
docker compose up --build
```

> Clona los repos en el **filesystem de WSL** (no en `/mnt/c/...`) para un buen rendimiento de los bind mounts.

- Frontend: http://localhost:5173 o **https://local.aero.front** (dev server con hot-reload; requiere `make hosts` y `make certs` en aero-back, y aceptar el certificado autofirmado una vez por sitio)
- Preview de producción (nginx): http://localhost:8081 o http://local.aero.preview
- API: relativa (`VITE_API_BASE_URL=/api`): el dev server proxya `/api` al backend y el gateway `local.aero.front` también — funciona con o sin hostnames
- Mailpit: http://localhost:8026 o http://local.aero.mail

## Detalles

- Imagen base: `node:22-alpine` (ver `Dockerfile`).
- El código se monta por **bind mount** con hot-reload; `node_modules` vive en el volumen nombrado `aero_node_modules` (se instala con `npm install` en el primer arranque).
- El **watcher de Vite usa polling** (`server.watch.usePolling` en `vite.config.ts`) para funcionar de forma confiable con bind mounts de Docker Desktop en WSL2.
- El proxy de `/api` de Vite apunta a `http://localhost:8001` (compatible con el puerto del stack).

## Preview de producción (nginx)

El servicio `nginx` del stack compila la SPA (`Dockerfile.prod`, multi-stage: `npm ci` + `vite build`) y la sirve en **http://localhost:8081**, proxeando `/api` al backend (`nginx.conf`). Es una capa adicional para verificar el bundle final; **no reemplaza el dev server** (5173 sigue con hot-reload sin rebuild).

```bash
# Regenerar el preview tras cambios en el frontend
cd ../aero-back
docker compose up --build nginx
```

En la imagen de producción la API se consume por el mismo origen (`VITE_API_BASE_URL=/api`, se puede sobrescribir con `--build-arg`).

## Desarrollo sin Docker (alternativa)

```bash
npm install
npm run dev   # requiere la API en http://localhost:8000 → ajusta VITE_API_BASE_URL
```

Guía completa del stack: [`aero-back/DOCKER.md`](../aero-back/DOCKER.md). · **Guía rápida de comandos de desarrollo: [DOCKER_COMMANDS.md](./DOCKER_COMMANDS.md)** — incluye atajos con `make lint`, `make build`, `make preview` y alias.
