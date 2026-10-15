import { describe, expect, it } from 'vitest'
import { entryCalculation, fuelControlTotals, recalculateFuelTimes } from './fuelControls'
import type { EligibleFuelFlight, FuelControlEntry } from '@/types/fuelControl'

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
  it('chains each departure from the previous arrival plus its wait time', () => {
    const timedEntries: FuelControlEntry[] = [
      { ...entries[0], flight_id: 1, departure_time: '06:32', arrival_time: '06:56' },
      { ...entries[1], flight_id: 2, departure_time: '07:00', arrival_time: '07:31', load_wait_minutes: 4 },
      { ...entries[1], flight_id: 3, departure_time: '00:00', arrival_time: '00:00', load_wait_minutes: 4 },
    ]
    const flights: EligibleFuelFlight[] = [
      { id: 1, flight_number: 1, tacometro_salida: 1, tacometro_llegada: 2, duration: 24, departure_time: '06:32', arrival_time: '06:56' },
      { id: 2, flight_number: 2, tacometro_salida: 2, tacometro_llegada: 3, duration: 31, departure_time: '07:00', arrival_time: '07:31' },
      { id: 3, flight_number: 3, tacometro_salida: 3, tacometro_llegada: 4, duration: 29, departure_time: '07:35', arrival_time: '08:04' },
    ]

    recalculateFuelTimes(timedEntries, 1, flights)

    expect(timedEntries.map(entry => [entry.departure_time, entry.arrival_time])).toEqual([
      ['06:32', '06:56'], ['07:00', '07:31'], ['07:35', '08:04'],
    ])
  })
})
