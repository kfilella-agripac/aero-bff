# Frontend Daily Log - 2026-03-17

## Feature: Flights Granular Tracking

### 1. New Components
- **File:** `src/components/flights/FlightList.vue`
  - Purpose: Displays individual flight legs within an expanded row of the Weekly Schedule.
  - Features: Summary of tachometers, duration in `HH:mm`, hectares, and notes. Supports Edit and Delete.
  - **Ordering:** Defaults to sorting by `tacometro_salida` to show the sequence of legs.
- **File:** `src/components/flights/FlightDialog.vue`
  - Purpose: Form to create or edit flight legs.
  - Features: 
    - Input for tachometers, duration, hectares, and notes.
    - **Reactive Logic:** Auto-calculates Arrival Tachometer when Duration is entered, or Duration when Tachometers are entered.
    - Uses `InputMask` for `HH:mm` format and transforms to minutes for storage.
    - Displays continuity warnings from API.

### 2. View Enhancements
- **File:** `src/views/schedules/WeeklyScheduleView.vue`
  - **Row Expansion:** Enabled row expansion in the main DataTable to show the `FlightList`.
  - **Prevuelo Column:** Added a column showing the Airworthiness status (`Apto`, `No Apto`, `Pendiente`) based on the linked prevuelo.
- **File:** `src/components/schedules/CreateScheduleDialog.vue`
  - **Population Protection:** Added `isInternalChange` flag to prevent reactive watches from clearing sectors or overwriting hectares when loading the edit form.
  - **Hectares Logic:** Improved auto-fill to only trigger when the field is empty or explicitly changed by the user.

### 3. API & Types Integration
- **File:** `src/api/flights.ts`: New API service for `Flight` CRUD operations.
- **File:** `src/types/schedule.ts`: Updated `Flight` and `FlightSchedule` interfaces to support the new relationships and fields (`duration`, `hectares`).

## Notes
- All durations are now consistently handled in `HH:mm` format in the UI and stored as total minutes in the backend.
- The UI now correctly preserves custom hectare values and finca sector selections when editing a schedule.
