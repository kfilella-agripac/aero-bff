import { describe, expect, it } from 'vitest'
import { entryCalculation, fuelControlTotals } from './fuelControls'
import type { FuelControlEntry } from '@/types/fuelControl'

const entries: FuelControlEntry[] = [
  { flight_id: null, departure_time: '08:00', arrival_time: '08:30', load_wait_minutes: 4, remaining_gallons: 20, supplied_gallons: 16, consumed_gallons: 10, observations: '', balance_mismatch_reason: '' },
  { flight_id: null, departure_time: '09:00', arrival_time: '09:30', load_wait_minutes: 6, remaining_gallons: 26, supplied_gallons: 10, consumed_gallons: 25, observations: '', balance_mismatch_reason: 'Lectura física' },
]

describe('fuel control calculations', () => {
  it('chains remaining measurements and detects mismatches', () => {
    expect(entryCalculation(entries, 0, 10)).toEqual({ available: 36, expected: 10, difference: 0, mismatch: false })
    expect(entryCalculation(entries, 1, 10)).toEqual({ available: 36, expected: 26, difference: -1, mismatch: true })
  })
  it('calculates footer totals without adding wait fuel twice', () => {
    expect(fuelControlTotals({ entries, tachometer_start: 100, tachometer_end: 101 })).toEqual({
      supplied_gallons: 26, consumed_gallons: 35, load_wait_minutes: 10,
      load_wait_gallons: 2.9, total_hours: 1, average_consumption_gph: 35,
    })
  })
})
