# Desarrollo con Docker (Aero-Front)

El frontend se ejecuta en el stack de Docker de **Aero-Back** (el `compose.yaml` vive en `aero-back` y referencia este repositorio como carpeta hermana).

## Puesta en marcha

```bash
# Desde aero-back (con este repo clonado como ../aero-front)
cd ../aero-back
docker compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:8001/api (variable `VITE_API_BASE_URL`)
- Mailpit: http://localhost:8026

## Detalles

- Imagen base: `node:22-alpine` (ver `Dockerfile`).
- El código se monta por **bind mount** con hot-reload; `node_modules` vive en el volumen nombrado `aero_node_modules` (se instala con `npm install` en el primer arranque).
- El **watcher de Vite usa polling** (`server.watch.usePolling` en `vite.config.ts`) para funcionar de forma confiable con bind mounts de Docker Desktop en WSL2.
- El proxy de `/api` de Vite apunta a `http://localhost:8001` (compatible con el puerto del stack).

## Desarrollo sin Docker (alternativa)

```bash
npm install
npm run dev   # requiere la API en http://localhost:8000 → ajusta VITE_API_BASE_URL
```

Guía completa del stack: [`aero-back/DOCKER.md`](../aero-back/DOCKER.md).
