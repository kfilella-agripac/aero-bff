export type FuelType = 'avgas' | 'jp1'

export interface FuelControlParty { id: number; name: string }
export interface FuelControlAircraft extends FuelControlParty {
  registration: string
  aircraft_type?: 'cessna' | 'thrush' | null
}
export interface EligibleFuelFlight {
  id: number
  flight_number: number
  tacometro_salida: number
  tacometro_llegada: number
  duration: number | null
  departure_time: string | null
  arrival_time: string | null
}
export interface FuelControlEntry {
  id?: number
  flight_id: number | null
  row_number?: number
  departure_time: string
  arrival_time: string
  load_wait_minutes: number
  load_wait_reason?: string | null
  remaining_gallons: number
  supplied_gallons: number
  consumed_gallons: number
  observations: string | null
  balance_mismatch_reason: string | null
  available_gallons?: number
  expected_consumption_gallons?: number
  balance_difference_gallons?: number
  has_balance_mismatch?: boolean
  flight?: EligibleFuelFlight | null
}
export interface FuelControlTotals {
  supplied_gallons: number
  consumed_gallons: number
  load_wait_minutes: number
  load_wait_gallons: number
  total_hours: number
  average_consumption_gph: number | null
}
export interface FuelControlReport {
  id: number
  report_number: string
  report_date: string
  aeronave_id: number
  pista_id: number
  piloto_id: number
  mecanico_id: number
  fuel_type: FuelType
  tachometer_start: number
  tachometer_end: number
  closing_remaining_gallons: number
  mechanic_signed_at: string | null
  pilot_signed_at: string | null
  mechanic_signature_url: string | null
  pilot_signature_url: string | null
  mechanic_signature_by?: FuelControlParty | null
  pilot_signature_by?: FuelControlParty | null
  modified_after_signature: boolean
  content_revision: number
  deleted_at: string | null
  entries: FuelControlEntry[]
  totals: FuelControlTotals
  aeronave: FuelControlAircraft
  pista: FuelControlParty
  piloto: FuelControlParty
  mecanico: FuelControlParty
  created_by?: FuelControlParty | null
  updated_by?: FuelControlParty | null
  created_at: string
  updated_at: string
}
export interface FuelControlPayload {
  report_date: string
  aeronave_id: number | null
  pista_id: number | null
  piloto_id: number | null
  mecanico_id: number | null
  fuel_type: FuelType
  tachometer_start: number | null
  tachometer_end: number | null
  closing_remaining_gallons: number | null
  entries: FuelControlEntry[]
  mechanic_signature?: string
  pilot_signature?: string
  remove_mechanic_signature?: boolean
  remove_pilot_signature?: boolean
  expected_revision?: number
}
export interface FuelControlFilters {
  page?: number
  per_page?: number
  date_from?: string
  date_to?: string
  report_number?: string
  aeronave_id?: number
  pista_id?: number
  piloto_id?: number
  fuel_type?: FuelType
  with_trashed?: boolean
}
export interface PaginatedFuelControls {
  data: FuelControlReport[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}
