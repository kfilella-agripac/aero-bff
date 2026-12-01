# Frontend Daily Log - 2026-04-07

## FlightSchedule Status Management & SAP Sync UI

### Summary
Implemented a complete approval workflow and SAP synchronization management UI for FlightSchedules. The SchedulesListView was transformed from a stub into a fully functional data table with expandable rows showing flights, approval status management, and sync audit trail visualization.

---

## Files Created

### 1. `src/components/schedules/ApproveScheduleDialog.vue` (NEW)

**Purpose:** Confirmation dialog for approving a flight schedule

**Props:**
- `visible: boolean` — Controls dialog visibility
- `scheduleId: number | null` — ID of the schedule to approve

**Emits:**
- `update:visible` — When dialog closes
- `approved` — On successful approval (triggers parent refetch)

**Features:**
- Fetches schedule details via `schedulesApi.getApprovalStatus(id)` on open
- Displays schedule summary: date, code, pilot, aircraft, pista, finca
- Shows flight count
- Warning message: *"Al aprobar el registro, la información de estos vuelos se sincronizará con SAP. ¿Está seguro que desea continuar?"*
- Uses TanStack Query mutation for approval
- Loading state during API call
- Error message display on failure
- Cancel/Confirm buttons (Confirm disabled during loading)

**Data Flow:**
```
Parent opens dialog → Fetches schedule info → User reviews → Clicks "Aprobar"
    ↓
confirmApproval(id) → Backend: approval_status=approved, creates sync record
    ↓
Emits 'approved' → Parent refetches schedules → Dialog closes
```

---

### 2. `src/components/schedules/SyncHistoryDialog.vue` (NEW)

**Purpose:** Displays full audit trail of SAP sync attempts for a flight schedule

**Props:**
- `visible: boolean` — Controls dialog visibility
- `scheduleId: number | null` — ID of the schedule

**Emits:**
- `update:visible` — When dialog closes

**Features:**
- Fetches sync history via `schedulesApi.getSyncHistory(id)` on open
- DataTable with expandable rows
- Columns: Fecha, Estado (Tag badge), Código HTTP, Tiempo Respuesta, Reintentos, Error

**Expanded Row Details:**
- Full request payload (JSON formatted)
- Full response payload (JSON formatted, color-coded: green=success, red=failed)
- Error details (type, message) for failed syncs
- Timestamps (attempted_at, completed_at)

**Status Badges:**
- `pending` → warn (orange) with clock icon
- `success` → success (green) with check-circle icon
- `failed` → danger (red) with times-circle icon

**Layout:**
- Dialog width: 800px
- Uses PrimeVue ProgressSpinner for loading state
- Empty state with icon when no sync records exist

---

### 3. `src/services/mock-sap-sync.ts` (NEW)

**Purpose:** Mock service for simulating SAP sync requests during development

**Functions:**

#### `mockSyncToSap(scheduleId, payload, options?)`
- Simulates HTTP POST to SAP endpoint
- Random delay: 500-2000ms (configurable via `options.delayMs`)
- 10% random failure rate (configurable)
- Force failure mode: `options.forceFailure = true`
- Returns: `{ success: boolean, sap_code?: string, message?: string, error?: string }`
- Logs all calls to console for debugging

#### `mockSyncPending(schedules[])`
- Batch sync simulation
- Processes all schedules in parallel
- Returns: `{ synced, failed, results }`

**Usage in development:**
```typescript
import { mockSyncToSap } from '@/services/mock-sap-sync'

const result = await mockSyncToSap(scheduleId, payload, { forceFailure: false })
if (result.success) {
  console.log('SAP code:', result.sap_code)
}
```

---

## Files Modified

### 1. `src/types/schedule.ts`

**New types added:**

```typescript
export type ApprovalStatus = 'pending' | 'approved' | 'synced'

export interface FlightScheduleSync {
  id: number
  flight_schedule_id: number
  request_url: string
  request_method: string
  request_payload: Record<string, unknown>
  request_headers?: Record<string, string> | null
  response_status_code?: number | null
  response_payload?: Record<string, unknown> | null
  response_headers?: Record<string, string> | null
  response_time_ms?: number | null
  status: 'pending' | 'success' | 'failed'
  retry_count: number
  error_message?: string | null
  error_type?: string | null
  attempted_at?: string | null
  completed_at?: string | null
  created_at: string
  updated_at: string
}
```

**FlightSchedule interface extended with:**
```typescript
approval_status: ApprovalStatus
approved_at?: string | null
approved_by_user_id?: number | null
sap_code?: string | null
sync_requests?: FlightScheduleSync[]
approvedByUser?: { id: number; name: string; email: string } | null
```

**UpdateScheduleDto extended with:**
```typescript
approval_status?: ApprovalStatus
```

---

### 2. `src/api/schedules.ts`

**New API methods:**

```typescript
// Approval endpoints
getApprovalStatus(id: number)    // GET /flight-schedules/{id}/approve
confirmApproval(id: number)      // POST /flight-schedules/{id}/approve
retrySync(id: number)            // POST /flight-schedules/{id}/retry-sync
getSyncHistory(id: number)       // GET /flight-schedules/{id}/sync-history
getSyncRecords(scheduleId, params?) // GET /flight-schedules/{scheduleId}/syncs
```

**Updated imports:**
- Added `FlightScheduleSync` type import

---

### 3. `src/views/schedules/SchedulesListView.vue` (COMPLETE REWRITE)

**Purpose:** Full-featured flight schedule management view

**Previous State:** Stub with placeholder text and a single button

**New Features:**

#### Filters Bar
- **Approval Status Filter** — Dropdown: Todos | Pendiente | Aprobado | Sincronizado
- **Status Filter** — Dropdown: Todos | Programado | En progreso | Completado | Cancelado
- **Date Range** — Two DatePicker inputs (Desde / Hasta)
- **Clear Filters** — Button to reset all filters
- Filters auto-apply on change

#### DataTable
- **Row Expansion** — Each row can be expanded to show associated flights
- **Columns:**
  - Expander (chevron icon)
  - Fecha (sortable)
  - Código (sortable)
  - Piloto (sortable)
  - Aeronave (sortable)
  - Pista (sortable)
  - Finca (sortable)
  - Hectáreas (formatted with 'ha' suffix)
  - Vuelos (Badge with flight count)
  - Estado Aprobación (Tag with color-coded badge)
  - Acciones (action buttons)

#### Approval Status Badges
| Status | Severity | Label | Icon |
|--------|----------|-------|------|
| pending | warn | Pendiente | pi-clock |
| approved | info | Aprobado | pi-check-circle |
| synced | success | Sincronizado | pi-sync |

#### Action Buttons (per row)
| Button | Visibility | Icon | Severity | Action |
|--------|-----------|------|----------|--------|
| Approve | approval_status = 'pending' | pi-check | success | Opens ApproveScheduleDialog |
| Retry Sync | approval_status = 'approved' | pi-sync | warn | Calls retrySync mutation |
| Sync History | approval_status = 'approved' or 'synced' | pi-history | text | Opens SyncHistoryDialog |

#### Expanded Row: FlightList
- Reuses existing `FlightList` component
- Shows all flights for the schedule
- Emits `updated` event to trigger parent refetch
- Empty state when no flights exist: "No hay vuelos registrados para este programa"

#### Pagination & Sorting
- Server-side pagination (10, 20, 50 per page)
- Server-side sorting on all columns
- Page and sort events trigger data refetch

#### Data Fetching
- Uses TanStack Query (`useQuery`)
- Query key: `['schedules', 'list', { filters... }]`
- Invalidates on approval or sync actions

---

## Component Architecture

### Data Flow
```
SchedulesListView
    ↓ (filters change)
useQuery(['schedules', 'list', params]) → schedulesApi.getAll(params)
    ↓ (backend response)
DataTable renders with status badges
    ↓ (user clicks "Aprobar")
ApproveScheduleDialog opens → fetches details → user confirms
    ↓
confirmApproval mutation → Backend updates approval_status + creates sync record
    ↓
Query invalidation → DataTable refreshes
    ↓ (user clicks "Sync History")
SyncHistoryDialog opens → fetches sync history → displays audit trail
```

### Approval Status Color Coding
```
Pendiente  → Orange/Warn  → pi-clock
Aprobado   → Blue/Info    → pi-check-circle
Sincronizado → Green/Success → pi-sync
```

---

## PrimeVue Components Used

| Component | Usage |
|-----------|-------|
| DataTable | Main schedule listing with pagination, sorting, expansion |
| Column | Table columns with custom templates |
| Button | Action buttons (approve, retry, history, clear filters) |
| Tag | Approval status badges |
| Badge | Flight count indicator |
| Select | Filter dropdowns |
| DatePicker | Date range selection |
| Dialog | ApproveScheduleDialog, SyncHistoryDialog |
| Message | Warning/error messages in dialogs |
| ProgressSpinner | Loading state in SyncHistoryDialog |

---

## Styling Approach

### Color Scheme
- **Pending (warn):** Orange/amber tones — `severity="warn"`
- **Approved (info):** Blue tones — `severity="info"`
- **Synced (success):** Green tones — `severity="success"`
- **Failed sync (danger):** Red tones — `severity="danger"`

### Layout
- Filter bar: Flexbox with wrapping (`flex-wrap gap-4`)
- DataTable: Card-style with border and rounded corners
- Expanded rows: Light background (`bg-surface-50 dark:bg-surface-900`)
- Empty states: Centered icon + text, muted color

### Dark Mode Support
- All components use `dark:` variants
- Surface colors adapt to dark theme
- Text colors adjust for readability

---

## Internationalization

All user-facing text is in Spanish:
- "Programas de Vuelo" — Page title
- "Gestione y apruebe los programas de vuelo" — Subtitle
- "Estado de Aprobación" — Approval status filter label
- "Pendiente" / "Aprobado" / "Sincronizado" — Status labels
- "Al aprobar el registro, la información de estos vuelos se sincronizará con SAP. ¿Está seguro que desea continuar?" — Confirmation message
- "Vuelos del Programa" — Expanded section header
- "No hay vuelos registrados para este programa" — Empty flight list
- "Historial de Sincronización SAP" — Sync history dialog title
- "Reintentar sincronización" — Retry sync tooltip

---

## Error Handling

### Approval Dialog
- Fetch errors: Displays error message from API response or fallback
- Approval mutation errors: Displays inline error message in dialog
- Loading state: Disables cancel button during mutation

### Sync History Dialog
- Fetch errors: ProgressSpinner shown during loading
- Empty state: Friendly message when no sync records exist

### SchedulesListView
- Loading state: DataTable shows built-in loading indicator
- Query errors: TanStack Query handles retries automatically

---

## Testing Checklist

### Functional Testing
- [ ] DataTable loads and displays schedules
- [ ] Filters apply correctly (approval_status, status, date range)
- [ ] Clear filters resets all filter values
- [ ] Row expansion shows flights for schedule
- [ ] Empty flight list shows appropriate message
- [ ] Approve dialog opens with correct schedule details
- [ ] Approval confirmation updates schedule status
- [ ] Retry sync button triggers sync retry
- [ ] Sync history dialog shows all sync attempts
- [ ] Sync history expandable rows show full JSON payloads
- [ ] Pagination works (page change, per-page change)
- [ ] Sorting works on all columns

### Visual Testing
- [ ] Status badges show correct colors and icons
- [ ] Action buttons appear/hide based on approval_status
- [ ] Dialogs are properly sized and centered
- [ ] Filter bar is responsive and wraps gracefully
- [ ] Dark mode renders correctly

### Integration Testing
- [ ] Approval triggers sync record creation on backend
- [ ] Sync history reflects backend sync records accurately
- [ ] Query invalidation refreshes data after approval/sync

---

## Future Enhancements

### Planned Features
1. **Bulk approval** — Select multiple schedules and approve all at once
2. **Sync status indicator** — Real-time polling for sync completion
3. **Manual SAP code entry** — Allow admin to enter sap_code manually if sync fails
4. **Sync progress indicator** — Show sync progress for batch operations
5. **Export sync history** — Download sync audit trail as CSV
6. **Approval comments** — Allow admin to add notes when approving
7. **Real-time updates** — WebSocket for sync status changes

### Technical Improvements
1. Add optimistic updates for approval action
2. Implement Vue Query mutations for retry sync
3. Add unit tests for dialog components
4. Add E2E tests for full approval flow
5. Extract filter bar into reusable component
6. Add skeleton loaders for initial data fetch

---

## Notes

- The ApproveScheduleDialog and SyncHistoryDialog are lazy-loaded as needed
- FlightList component is reused from existing implementation
- All date formatting uses `date-fns` with Spanish locale (`es`)
- TanStack Query handles caching and background refetch automatically
- The mock SAP sync service (`mock-sap-sync.ts`) is for development only — production will use real backend endpoints
- Approval status filtering is additive to existing status filtering

---

**Implementation Status:** ✅ COMPLETE
**TypeScript Errors:** ✅ PRE-EXISTING ONLY (no new errors introduced)
**Component Structure:** ✅ VERIFIED
