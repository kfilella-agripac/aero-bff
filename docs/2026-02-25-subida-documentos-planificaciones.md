# Frontend Daily Log - 2026-02-25 (Continued)

## Additional Changes - Same Day

### 1. Document Upload for Flight Schedules

**Summary:** Added document upload UI to flight schedule creation/editing dialog.

#### New Files

- None - reused existing `DocumentUploader` component

#### Updated Files

**File:** `src/components/schedules/CreateScheduleDialog.vue`
- Added TabView with "Detalles del Vuelo" and "Documentos" tabs (edit mode only)
- Added DocumentUploader component in Documents tab
- Added document loading when editing existing flights
- After creating a flight, emits `edit-schedule` event to allow adding documents
- Uses simple type string: `flight_schedule`

**File:** `src/views/schedules/WeeklyScheduleView.vue`
- Added handler for `edit-schedule` event
- Reopens dialog in edit mode after flight creation to add documents

#### Type String Changes

All document uploads now use simple type strings (backend handles translation):

| Entity | Type String |
|--------|-------------|
| Aircraft | `aeronave` |
| Pilot License | `pilot_license` |
| Flight Schedule | `flight_schedule` |

**Files updated:**
- `src/components/schedules/CreateScheduleDialog.vue` - `flight_schedule`
- `src/views/documents/DocumentsView.vue` - `aeronave`
- `src/views/aircraft/AircraftView.vue` - `aeronave`
- `src/components/pilots/LicenseManager.vue` - `pilot_license`

#### Usage Flow

**Edit Mode:**
1. Click edit button on a flight schedule
2. Dialog opens with two tabs: "Detalles del Vuelo" and "Documentos"
3. Switch to "Documentos" tab to upload/view/delete documents

**Create Mode:**
1. Create a new flight schedule
2. After creation, click "Agregar Documentos" to reopen in edit mode
3. Switch to "Documentos" tab to manage documents

---

## Related Files Modified

- `src/components/schedules/CreateScheduleDialog.vue`
- `src/views/schedules/WeeklyScheduleView.vue`
- `src/views/documents/DocumentsView.vue`
- `src/views/aircraft/AircraftView.vue`
- `src/components/pilots/LicenseManager.vue`

## Notes

- Document uploader is reused across all entities (pilots, aircraft, flights)
- TabView only shows in edit mode (when editing existing flight)
- New flights can be reopened in edit mode after creation to add documents
- Simple type strings are sent to backend, which validates and translates to model classes
