# Frontend Daily Log - 2026-02-27

## New Feature: Flight Schedule Extended Fields

**Summary:** Added new fields to flight schedule creation dialog to align with flight request physical forms.

### 1. TypeScript Types

**File:** `src/types/common.ts`
- Added `FincaSector` interface
- Added `Zona` interface

**File:** `src/types/schedule.ts`
- Updated `FlightSchedule` interface with new fields:
  - `code` - Request identifier
  - `finca_sector_id` - Links to FincaSector
  - `zona_id` - Direct zone reference
  - `hectares` - Hectares for this flight
  - `zona` - Zona relationship
  - `fincaSector` - FincaSector relationship
- Updated `CreateScheduleDto` and `UpdateScheduleDto` with new fields

### 2. New API Modules

**File:** `src/api/zonas.ts` (new)
- `getAll()` - List all zonas
- `getById()` - Get single zona

**File:** `src/api/fincaSectors.ts` (new)
- `getAll()` - List all FincaSectors
- `getForFinca(fincaId)` - Get FincaSectors filtered by Finca
- `getById()` - Get single FincaSector
- `create()` - Create FincaSector
- `update()` - Update FincaSector
- `delete()` - Delete FincaSector

### 3. UI Changes

**File:** `src/components/schedules/CreateScheduleDialog.vue`

Added new form fields:
1. **Code** - Text input for request identifier (e.g., "RQ-2026-001")
2. **Finca Sector** - Dropdown (optional) - filtered by selected Finca
3. **Hectares** - Number input with autocomplete logic:
   - Auto-fills from Finca.has when Finca is selected
   - Auto-fills from FincaSector.has when Sector is selected (overrides Finca)
   - User can manually modify anytime
4. **Zona** - Dropdown (optional) - direct zone selection

**New Components/Imports:**
- `InputText` - For code field
- `InputNumber` - For hectares field

### 4. Autocomplete Logic

The hectares field follows this logic:
1. User selects Finca → `hectares` auto-fills from `Finca.has`
2. User selects FincaSector (optional) → `hectares` auto-fills from `FincaSector.has` (overrides Finca)
3. User can manually modify `hectares` anytime

---

## Related Files

### Created
- `src/api/zonas.ts`
- `src/api/fincaSectors.ts`

### Modified
- `src/types/common.ts`
- `src/types/schedule.ts`
- `src/components/schedules/CreateScheduleDialog.vue`

## Notes

- The Finca Sector dropdown only appears when a Finca is selected
- The hectares field shows a hint indicating the source (Finca or Sector)
- The Zone dropdown is optional and independent of the sector selection
- All new fields are optional except the existing required fields
