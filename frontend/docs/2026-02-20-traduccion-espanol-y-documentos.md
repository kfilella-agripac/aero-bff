# Frontend Daily Log - 2026-02-20 (Continued)

## Changes Made

### 1. Spanish Translation
- **Files:**
  - `src/views/pilots/PilotsView.vue` - Full CRUD, license management
  - `src/views/aircraft/AircraftView.vue` - Full CRUD
  - `src/views/documents/DocumentsView.vue` - All labels, buttons, toasts
  - `src/views/dashboard/DashboardView.vue` - Dashboard stats and alerts
  - `src/views/schedules/WeeklyScheduleView.vue` - Schedule table
  - `src/views/schedules/SchedulesListView.vue` - List view
  - `src/views/auth/LoginView.vue` - Login page
  - `src/components/schedules/CreateScheduleDialog.vue` - Create/edit flight dialog
  - `src/components/layout/DashboardLayout.vue` - Sidebar, header
- **Reason:** Complete UI translation to Spanish

### 2. Date Handling Fixes
- **Files:**
  - `src/views/pilots/PilotsView.vue`
  - `src/views/documents/DocumentsView.vue`
- **Changes:**
  - Fixed `formatDate()` to parse dates avoiding timezone shift
  - Fixed `formatDateForApi()` to use local date instead of toISOString
  - Fixed date parsing in `openEditLicenseDialog()` for both views
  - Fixed `getLicenseSeverity()` and `getRegistrationSeverity()` date parsing
- **Reason:** Dates were showing one day off due to UTC conversion

### 3. Pilot License CRUD Fixes
- **Files:**
  - `src/views/pilots/PilotsView.vue`
  - `src/views/documents/DocumentsView.vue`
- **Changes:**
  - Improved error message display to show validation errors
  - Fixed license update validation (backend required fix too)
- **Reason:** "Validation failed" errors weren't showing details

### 4. Dashboard Improvements
- **File:** `src/views/dashboard/DashboardView.vue`
- **Changes:**
  - Made stat cards clickable (Pilots → /pilots, Aircraft → /aircraft, Flights → /schedules/weekly)
  - Made document alert cards clickable to redirect to /documents
  - Added "Alertas Críticas" modal showing expired documents
  - Fixed decimal display in days_until_expiry (Math.round)
  - Added Dialog component import
- **Reason:** Better UX with navigation and information display

### 5. Decimal Display Fix
- **File:** `src/views/dashboard/DashboardView.vue`
- **Change:** Added `Math.round()` to days display
- **Reason:** Was showing "6.2539727453125 días" instead of "6 días"

## Notes

- All date-handling functions now parse YYYY-MM-DD strings directly to avoid timezone issues
- The CreateScheduleDialog was already handling dates correctly - applied same pattern to other forms
- Dashboard now shows consistent counts between overview and alerts modal
