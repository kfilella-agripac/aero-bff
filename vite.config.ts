import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    host: true, // Recommended: Expose the server to the local network
    allowedHosts: [
      'kfilella-frontend.sape-tunel.org',
      'local.aero.front'
    ],
    // Polling: necesario para que el hot-reload funcione con bind mounts
    // de Docker Desktop en WSL2 (inotify no se propaga de forma confiable).
    watch: {
      usePolling: true,
      interval: 300
    },
    proxy: {
      '/api': {
        // En Docker se inyecta VITE_PROXY_TARGET=http://backend:8000 (nombre de
        // servicio); en desarrollo nativo se usa el puerto publicado del host.
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:8001',
        changeOrigin: true
      }
    }
  }
})