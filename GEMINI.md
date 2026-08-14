# GEMINI.md - Aero Agripac Frontend Context

## Mandatos del Proyecto
- **Idioma:** Toda la documentación, mensajes de commit y comandos de git DEBEN estar en **español**.

## Project Overview
**Aero Agripac Frontend** is a Vue 3 application built with TypeScript and Vite. It serves as the flight scheduling and management interface for Agripac's aviation operations, including pilot management, aircraft tracking, and flight logging.

- **Framework**: Vue 3.5 (Composition API with `<script setup>`)
- **State Management**: Pinia 2.3
- **Data Fetching**: TanStack Query (Vue Query) 5.64
- **UI Library**: PrimeVue 4.3 (Aura Theme)
- **Styling**: Tailwind CSS 3.4
- **Forms & Validation**: VeeValidate 4.14 + Zod 3.24
- **HTTP Client**: Axios 1.7

## Directory Structure
- `src/api/`: Domain-specific API modules using a centralized `apiClient.ts`.
- `src/components/`: Reusable UI components, organized by domain (bitacora, flights, layout, etc.).
- `src/stores/`: Pinia stores for global state (`auth.ts`, `ui.ts`).
- `src/views/`: Page-level components mapped to routes.
- `src/types/`: Centralized TypeScript interfaces and types.
- `src/router/`: Vue Router configuration with role-based navigation guards.
- `plans/`: Implementation plans and design documents.
- `docs/`: Historical development logs and technical notes.

## Building and Running
- **Docker (recomendado):** a través del stack de `aero-back` — `docker compose up --build` (frontend en :5173, API en :8001). Ver `DOCKER.md`.
- **Development**: `npm run dev` (Starts Vite dev server on port 5173).
- **Production Build**: `npm run build` (Outputs to `dist/`).
- **Preview Build**: `npm run preview` (Serves the production build locally).
- **Linting**: `npm run lint` (ESLint).
- **Type Checking**: `npx vue-tsc --noEmit` (Manual type check).

## Development Conventions
- **Composition API**: Always use `<script setup lang="ts">`.
- **Data Fetching**: Prefer TanStack Query hooks (composables) over manual `onMounted` API calls.
- **Component Library**: Utilize PrimeVue components for consistency. Avoid custom CSS where PrimeVue or Tailwind can be used.
- **Type Safety**: Strictly define types in `src/types/` and avoid `any`. Use Zod schemas for form validation.
- **API Pattern**: Define all endpoints in `src/api/` and consume them via TanStack Query mutations/queries.
- **State**: Keep component state local unless it needs to be shared across views (then use Pinia).

## Key Files
- `src/main.ts`: Application entry point and plugin configuration (PrimeVue, Query, Pinia).
- `src/api/apiClient.ts`: Axios instance with authentication interceptors.
- `src/router/index.ts`: Defines routes and role-based access control (Admin, Pilot, Mechanic).
- `tailwind.config.js` & `postcss.config.js`: Styling configuration.
