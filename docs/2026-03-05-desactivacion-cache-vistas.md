# Frontend Daily Log - 2026-03-05

## Feature: Cache Disabled Across All Views

### Problem

Validation data was inconsistent - some flights showed warnings while others didn't. This was caused by **stale cached validation data**.

### Solution

Disabled all caching across all Vue views by setting:
```typescript
staleTime: 0,
gcTime: 0,
```

This ensures:
- Flight validation always checks current document expiry dates
- No cached data is ever used
- Every request fetches fresh data from the API

### Files Updated

- `src/views/schedules/WeeklyScheduleView.vue`
- `src/views/bitacora/BitacoraView.vue`
- `src/components/schedules/CreateScheduleDialog.vue`
- `src/views/aircraft/AircraftView.vue`
- `src/views/documents/DocumentsView.vue`
- `src/views/pilots/PilotsView.vue`
- `src/views/dashboard/DashboardView.vue`

### Why This Matters

The validation logic checks if:
1. Pilot license is valid on the flight date
2. Aircraft registration is valid on the flight date

With caching enabled, old validation results would be shown even after documents expired. With caching disabled, validation runs on-the-fly every time flights are fetched.

---

## Feature: WeeklyScheduleView Enhancements

### Changes

**File:** `src/views/schedules/WeeklyScheduleView.vue`

- Added **Hectáreas** column showing hectares with "has" suffix
- Modified **Finca** column to show `Finca (Sector)` when sector exists
- Made **Validación** column clickable to show error details in a dialog
- Added hectares to the data table display

---

## Related Files

### Modified
- `src/views/schedules/WeeklyScheduleView.vue`
- `src/views/bitacora/BitacoraView.vue`
- `src/components/schedules/CreateScheduleDialog.vue`
- `src/views/aircraft/AircraftView.vue`
- `src/views/documents/DocumentsView.vue`
- `src/views/pilots/PilotsView.vue`
- `src/views/dashboard/DashboardView.vue`

## Notes

- **ALL queries now have caching disabled** - critical for accurate validation
- This is a performance trade-off for data accuracy
- Consider adding loading states to improve UX since every request hits the API
