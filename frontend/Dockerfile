# Aero-Front: imagen de desarrollo (Vue 3 + Vite 6 + Node 22)
#
# El compose monta el código por bind mount y ejecuta `npm install` en el
# arranque (volumen nombrado node_modules). El watcher de Vite usa polling
# para funcionar de forma confiable con bind mounts en WSL2/Docker Desktop.

FROM node:22-alpine

# El npm incluido en node:22 (10.9.x) falla al resolver los peer deps de
# vitest 4 con "Cannot read properties of null (reading 'edgesOut')".
RUN npm install -g npm@11

WORKDIR /app

EXPOSE 5173

CMD ["sh", "-c", "npm install && npm run dev -- --host 0.0.0.0"]
