# Frontend Daily Log - 2026-03-02

## Feature: Flight Schedule Index Improvements + Bitácora Page

### 1. WeeklyScheduleView Updates

**File:** `src/views/schedules/WeeklyScheduleView.vue`

#### Updated Columns

Changed the table columns to show:
- **Fecha** - kept (sortable)
- **Pista** - kept (sortable)
- **Piloto** - kept (sortable)
- **Aeronave** - kept (sortable)
- **Finca** - modified to show `Finca (Sector)` when sector exists
- **Hectáreas** - new column showing hectares with "has" suffix
- **Estado** - kept (sortable)
- **Validación** - modified to be clickable when there are errors
- **Acciones** - kept (edit button)

#### Validation Clickable Feature

When a flight has validation errors (invalid pilot license or aircraft registration on flight date):
- Shows "Inválido" as a clickable button (red)
- Clicking opens a dialog showing error details

When valid:
- Shows "Válido" as a non-clickable tag (green)

### 2. New Bitácora Page

**File:** `src/views/bitacora/BitacoraView.vue` (new)

A comprehensive logbook page with:

#### Filters
- **Fecha Desde/Hasta** - Date range picker (defaults to last 7 days)
- **Piloto** - Dropdown filter
- **Aeronave** - Dropdown filter  
- **Pista** - Dropdown filter
- **Cliente/Finca** - Dropdown filter
- **Zona** - Dropdown filter
- **Sector** - Dropdown filter (FincaSector)
- **Estado** - Dropdown filter (scheduled, in_progress, completed, cancelled)

#### Data Table Columns
- Fecha (sortable)
- Código (sortable)
- Pista (sortable)
- Piloto (sortable)
- Aeronave (with registration)
- Finca (with sector in parenthesis)
- Hectáreas (sortable)
- Zona (sortable)
- Estado (sortable)
- Prevuelo (eye button to view)

#### Features
- Default filter: last 7 days
- Export to CSV button
- Pagination (10, 20, 50, 100 rows)
- Click eye button to view prevuelo details in popup

### 3. PrevueloViewerDialog Component

**File:** `src/components/bitacora/PrevueloViewerDialog.vue` (new)

A dialog component that displays prevuelo data:

- Shows basic info: date, aircraft, pilot, runway, status
- Displays airworthy status with color indicator
- Shows tachometer readings
- Shows bitácora and observations
- Displays checklist items based on aircraft type:
  - **Cessna**: Shows all Cessna-specific checklist fields
  - **Thrush**: Shows all Thrush-specific checklist fields
- Completed timestamp

### 4. Router Update

**File:** `src/router/index.ts`

Added new route:
```typescript
{
  path: 'bitacora',
  name: 'bitacora',
  component: () => import('@/views/bitacora/BitacoraView.vue'),
  meta: { requiresAdmin: true },
}
```

### 5. Sidebar Update

**File:** `src/components/layout/DashboardLayout.vue`

Added Bitácora menu item:
```vue
<li v-if="authStore.isAdmin">
  <router-link to="/bitacora" class="nav-link">
    <i class="pi pi-book text-lg"></i>
    <span>Bitácora</span>
  </router-link>
</li>
```

### 6. Cache Disabled (IMPORTANT)

**All useQuery calls have caching disabled** to ensure fresh data on every request. This is critical for:
- Flight validation - must always check current document expiry dates
- Weekly schedule - must re-validate on every week change

Added to all queries:
```typescript
staleTime: 0,
gcTime: 0,
```

Files updated:
- `src/views/schedules/WeeklyScheduleView.vue`
- `src/views/bitacora/BitacoraView.vue`
- `src/components/schedules/CreateScheduleDialog.vue`
- `src/views/aircraft/AircraftView.vue`
- `src/views/documents/DocumentsView.vue`
- `src/views/pilots/PilotsView.vue`
- `src/views/dashboard/DashboardView.vue`

---

## Related Files

### Created
- `src/views/bitacora/BitacoraView.vue`
- `src/components/bitacora/PrevueloViewerDialog.vue`

### Modified
- `src/views/schedules/WeeklyScheduleView.vue`
- `src/router/index.ts`
- `src/components/layout/DashboardLayout.vue`
- `src/views/bitacora/BitacoraView.vue`
- `src/components/schedules/CreateScheduleDialog.vue`
- `src/views/aircraft/AircraftView.vue`
- `src/views/documents/DocumentsView.vue`
- `src/views/pilots/PilotsView.vue`
- `src/views/dashboard/DashboardView.vue`

## Notes

- Bitácora page requires admin role
- Default date range is last 7 days
- Export uses CSV format (not XLS)
- Prevuelo viewer automatically detects aircraft type and displays appropriate checklist fields
- **ALL queries have caching disabled** - no cached data is used, always fresh from API
