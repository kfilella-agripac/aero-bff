# Guía de Comandos Docker — Aero-Front

Referencia rápida para trabajar con el frontend dentro del stack de Docker. El stack vive en `aero-back/` (carpeta hermana); todos los comandos funcionan desde `aero-front/`.

> **Forma más intuitiva:** usa el `Makefile` de este repo (`make <objetivo>`), que delega en el compose de `aero-back`.

---

## 1. Atajos con Makefile (recomendado)

```bash
make help            # lista todos los objetivos
```

| Objetivo | Qué hace |
|---|---|
| `make install` | `npm install` dentro del contenedor |
| `make build` | Build de producción dentro del contenedor (genera `/app/dist`) |
| `make lint` | ESLint |
| `make typecheck` | Verificación de tipos (`vue-tsc --noEmit`) |
| `make shell` / `make sh` | Terminal `sh` dentro del contenedor frontend |
| `make logs` | Logs del dev server |
| `make preview` | Regenera la imagen nginx (preview en http://localhost:8081) |

---

## 2. Aliases (opcionales)

```bash
alias dc='docker compose -f ../aero-back/compose.yaml'
alias fe='docker compose -f ../aero-back/compose.yaml exec frontend'
```

```bash
fe npm run lint        # = docker compose -f ../aero-back/compose.yaml exec frontend npm run lint
dc logs -f frontend
```

---

## 3. El dev server (lo normal del día a día)

El contenedor `frontend` ya corre `npm run dev` con hot-reload (puerto 5173). **Editar el código no requiere rebuild ni reiniciar nada.**

```bash
# Solo mirar logs
docker compose -f ../aero-back/compose.yaml logs -f frontend

# Si algo se rompió, reiniciar el contenedor
docker compose -f ../aero-back/compose.yaml restart frontend
```

---

## 4. Comandos npm dentro del contenedor

```bash
docker compose -f ../aero-back/compose.yaml exec frontend npm install
docker compose -f ../aero-back/compose.yaml exec frontend npm run lint
docker compose -f ../aero-back/compose.yaml exec frontend npx vue-tsc --noEmit
docker compose -f ../aero-back/compose.yaml exec frontend npm run build
```

O entrando primero:

```bash
docker compose -f ../aero-back/compose.yaml exec frontend sh
# dentro: npm run lint, npm run build, etc.
```

---

## 5. Preview de producción (nginx)

El servicio `nginx` sirve el bundle compilado en **http://localhost:8081** (proxea `/api` al backend). **No** se actualiza solo:

```bash
make preview          # o: docker compose -f ../aero-back/compose.yaml up -d --build nginx
```

En la imagen de producción la API se consume por el mismo origen (`VITE_API_BASE_URL=/api`, configurable con `--build-arg`).

---

## 6. Solución de problemas rápida

- **Hot-reload no responde:** el polling ya está en `vite.config.ts` (`server.watch.usePolling`); si editaste ese archivo, reinicia el contenedor frontend.
- **`npm ci` falla al construir `nginx`:** borra `node_modules`/`package-lock.json` locales y vuelve a intentar; el build usa el lockfile del repo.
- **Preview desactualizado:** `make preview` (regenera la imagen).
- **No ves cambios en 5173 pero sí en el código:** verifica que editaste dentro de `aero-front/` (bind mount) y que el contenedor está corriendo (`docker compose -f ../aero-back/compose.yaml ps`).

Guía de puesta en marcha completa: [DOCKER.md](./DOCKER.md) · Guía del stack backend: [aero-back/DOCKER_COMMANDS.md](../aero-back/DOCKER_COMMANDS.md).
