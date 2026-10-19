# Frontend Daily Log - 2026-03-10

## Changes Made

### 1. Management Views (CRUD)
- **New Files:**
  - `src/views/clientes/ClientesView.vue`: Full CRUD for Clients with soft delete/restore support.
  - `src/views/pistas/PistasView.vue`: Full CRUD for Runways (Pistas).
  - `src/views/fincas/FincasView.vue`: Full CRUD for Farms, including location coordinates and client selection.
  - `src/views/fincaSectors/FincaSectorsView.vue`: Full CRUD for Farm Sectors.
  - `src/views/zonas/ZonasView.vue`: Full CRUD for Geographical Zones.
  - `src/views/sectors/SectorsView.vue`: Full CRUD for Operational Sectors (linked to Zones).

### 2. API Modules Refactoring
- **Renamed:** `src/api/client.ts` -> `src/api/apiClient.ts` to avoid naming collision with the new `clientes` API.
- **Renamed:** `src/api/farms.ts` -> `src/api/fincas.ts` to match backend naming conventions.
- **New Modules:**
  - `src/api/clientes.ts`: Methods for Clientes CRUD.
  - `src/api/sectors.ts`: Methods for Operational Sectors CRUD.
- **Updated Modules:**
  - `src/api/pistas.ts`, `src/api/fincas.ts`, `src/api/zonas.ts`, `src/api/fincaSectors.ts`: Added full `create`, `update`, and `delete` method support.

### 3. Navigation and Routing
- **File:** `src/router/index.ts`: Added admin-protected routes for all new management views.
- **File:** `src/components/layout/DashboardLayout.vue`: Added "Gestión de Base" section to the sidebar with links to Clientes, Pistas, Fincas, Sectores, Zonas, and Sectores Operativos.

### 4. Bug Fixes and Improvements
- **Imports:** Fixed broken imports in `BitacoraView.vue` and `CreateScheduleDialog.vue` resulting from the `farms` -> `fincas` API rename.
- **Finca Form:** Updated to include required fields: `location_name`, `latitude`, `longitude`, and `has` (hectares).
- **Client Reactivation:** Added support for reactivating (restoring) inactive clients in `ClientesView.vue`.

## Notes
- All new views are restricted to users with the `admin` role.
- Consistent UI pattern followed using PrimeVue's `DataTable`, `Dialog`, and `Toast` components.

### 5. PrevueloViewerDialog - Bug Fixes
- **File:** `src/components/bitacora/PrevueloViewerDialog.vue`
- **Changes:**
  - Fixed token key: Changed `localStorage.getItem('token')` to `localStorage.getItem('auth_token')` (line 266).
  - Fixed datetime parsing: Updated `formatDateTime()` to handle both ISO format (`2026-03-10T22:41:48.000000Z`) and MySQL format (`2026-03-10 22:41:48`).
  - Fixed sat/no_sat display: Changed check from truthiness (`prevueloData[key]`) to exact value (`prevueloData[key] === 'sat'`) - "no_sat" values were incorrectly showing green checks.
- **Reason:** Authentication was failing, datetime parsing errors on some prevuelos, and incorrect icon colors for "no_sat" items.

### 6. BitacoraView - Pagination, Sorting, and Airworthiness
- **File:** `src/views/bitacora/BitacoraView.vue`
- **Changes:**
  - Added backend pagination: DataTable now uses lazy loading with `page` and `per_page` params sent to API.
  - Added backend sorting: Column headers send `sort_field` and `sort_order` to API.
  - Added airworthiness column: Displays "Apto" (green), "No Apto" (red), or "N/A" (gray) based on prevuelo status.
  - Added click-to-view: Clicking the airworthiness badge opens the prevuelo dialog.
- **Reason:** Reduce API load with backend pagination, enable sortable columns, and provide at-a-glance airworthiness status.
