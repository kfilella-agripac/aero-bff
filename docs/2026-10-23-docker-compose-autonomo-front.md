# Despliegue Autónomo con Docker Compose para Aero-Front

**Fecha:** 2026-10-23  
**Repositorio:** `aero-front`  
**Rama:** `feature/docker-autonomo-front`  
**Tecnología:** Vue 3.5 / Vite 6 / Node.js 22

---

## 1. Objetivo

Permitir que cualquier desarrollador frontend pueda clonar y ejecutar exclusivamente este repositorio mediante Docker Compose, sin depender de repositorios hermanos ni requerir Node.js local.

---

## 2. Componentes Implementados

### A. `compose.yaml` (Docker Compose Autónomo)
* **Servicio `frontend`:**
  * Construido a partir de `node:22-alpine` (`Dockerfile`).
  * Montaje de código en `/app` con soporte de hot-reload (polling activado en Vite).
  * Volumen nombrado `aero_front_node_modules` para aislar las dependencias del host.
  * Puerto por defecto: `5173:5173` (configurable mediante `FRONT_PORT`).
  * Inyección de `VITE_API_BASE_URL` apuntando al API Gateway (BFF) en `http://localhost:8000/api`.

### B. `.env.example`
* Actualizado con valores limpios para desarrollo independiente:
  * `FRONT_PORT=5173`
  * `VITE_API_BASE_URL=http://localhost:8000/api`

### C. `README.md`
* Actualizada la sección de Docker para reflejar la autonomía del repositorio frente a la dependencia histórica del repositorio hermano `aero-back`.
