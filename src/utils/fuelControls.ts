import type { EligibleFuelFlight, FuelControlEntry, FuelControlPayload } from '@/types/fuelControl'

export const FUEL_WAIT_RATE = 0.29
export const FUEL_BALANCE_TOLERANCE = 0.01

export function numberValue(value: unknown): number {
  const result = Number(value)
  return Number.isFinite(result) ? result : 0
}

export function entryCalculation(entries: FuelControlEntry[], index: number, closingRemaining: number | null) {
  const entry = entries[index]
  const available = numberValue(entry.remaining_gallons) + numberValue(entry.supplied_gallons)
  const nextRemaining = index === entries.length - 1 ? numberValue(closingRemaining) : numberValue(entries[index + 1]?.remaining_gallons)
  const expected = available - nextRemaining
  const difference = numberValue(entry.consumed_gallons) - expected
  return { available: round(available), expected: round(expected), difference: round(difference), mismatch: Math.abs(difference) > FUEL_BALANCE_TOLERANCE }
}

export function fuelControlTotals(payload: Pick<FuelControlPayload, 'entries' | 'tachometer_start' | 'tachometer_end'>) {
  const supplied = payload.entries.reduce((sum, entry) => sum + numberValue(entry.supplied_gallons), 0)
  const consumed = payload.entries.reduce((sum, entry) => sum + numberValue(entry.consumed_gallons), 0)
  const waitMinutes = payload.entries.reduce((sum, entry) => sum + numberValue(entry.load_wait_minutes), 0)
  const hours = numberValue(payload.tachometer_end) - numberValue(payload.tachometer_start)
  return {
    supplied_gallons: round(supplied),
    consumed_gallons: round(consumed),
    load_wait_minutes: waitMinutes,
    load_wait_gallons: round(waitMinutes * FUEL_WAIT_RATE),
    total_hours: round(hours),
    average_consumption_gph: hours > 0 ? round(consumed / hours) : null,
  }
}

export function emptyFuelEntry(): FuelControlEntry {
  return { flight_id: null, departure_time: '', arrival_time: '', load_wait_minutes: 0, remaining_gallons: 0, supplied_gallons: 0, consumed_gallons: 0, observations: '', balance_mismatch_reason: '' }
}

export function addFuelMinutes(time: string, minutes: number): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time)
  if (!match) return null
  const total = Number(match[1]) * 60 + Number(match[2]) + Math.trunc(numberValue(minutes))
  if (total < 0 || total >= 24 * 60) return null

  return `${Math.floor(total / 60).toString().padStart(2, '0')}:${(total % 60).toString().padStart(2, '0')}`
}

export function fuelTimeDuration(departure: string, arrival: string): number | null {
  const departureMinutes = timeToMinutes(departure)
  const arrivalMinutes = timeToMinutes(arrival)
  if (departureMinutes == null || arrivalMinutes == null || arrivalMinutes < departureMinutes) return null

  return arrivalMinutes - departureMinutes
}

export function recalculateFuelTimes(
  entries: FuelControlEntry[],
  startIndex: number,
  flights: EligibleFuelFlight[] = [],
): void {
  for (let index = Math.max(1, startIndex); index < entries.length; index++) {
    const previous = entries[index - 1]
    const entry = entries[index]
    const departure = addFuelMinutes(previous.arrival_time, numberValue(entry.load_wait_minutes))
    if (!departure) continue

    const flight = flights.find(candidate => candidate.id === entry.flight_id)
    const duration = flight?.duration ?? fuelTimeDuration(entry.departure_time, entry.arrival_time)
    entry.departure_time = departure
    if (duration != null) entry.arrival_time = addFuelMinutes(departure, duration) ?? entry.arrival_time
  }
}

export function normalizeFuelErrors(error: any): Record<string, string> {
  const source = error?.response?.data?.errors || {}
  return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, Array.isArray(value) ? String(value[0]) : String(value)]))
}

function round(value: number): number { return Math.round((value + Number.EPSILON) * 100) / 100 }

function timeToMinutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time)
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}
