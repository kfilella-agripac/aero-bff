import apiClient from './apiClient'

export type FuelAnomalyStatus = 'high' | 'low' | 'normal' | 'not_evaluable'
export interface FuelAnomalyFilters {
  date_from: string
  date_to: string
  fuel_type?: 'avgas' | 'jp1'
  aeronave_id?: number
  pista_id?: number
  tolerance_percent: number
  only_anomalies: boolean
}
export interface FuelAnomalyEntry {
  row_number: number
  flight_id: number | null
  departure_time: string
  arrival_time: string
  consumed_gallons: number
  expected_balance_gallons: number
  balance_difference_gallons: number
  has_balance_mismatch: boolean
  balance_mismatch_reason: string | null
  balance_mismatch_by: string | null
  balance_mismatch_at: string | null
  load_wait_minutes: number
  load_wait_reason: string | null
  observations: string | null
}
export interface FuelAnomalyControl {
  id: number
  report_number: string
  report_date: string
  aeronave_id: number
  registration: string
  aircraft_type: string | null
  pista_name: string
  pilot_name: string
  mechanic_name: string
  fuel_type: 'avgas' | 'jp1'
  hours: number
  reference_gph: number | null
  actual_gph: number | null
  expected_gallons: number | null
  actual_gallons: number | null
  difference_gallons: number | null
  deviation_percent: number | null
  status: FuelAnomalyStatus
  issues: string[]
  has_balance_mismatch: boolean
  wait_minutes: number
  entries: FuelAnomalyEntry[]
}
export interface FuelAnomalyComparison {
  fuel_type: 'avgas' | 'jp1'
  reference_gph: number | null
  actual_gph: number | null
  deviation_percent: number | null
  status: FuelAnomalyStatus
  controls_count: number
  evaluated_count: number
  hours: number
  actual_gallons: number
}
export interface FuelAnomalyReport {
  controls: FuelAnomalyControl[]
  comparisons: FuelAnomalyComparison[]
  summary: {
    controls_count: number
    anomalies_count: number
    high_count: number
    low_count: number
    not_evaluable_count: number
    balance_mismatch_count: number
    exported_count: number
  }
  filters: FuelAnomalyFilters
  filter_labels: { aircraft: string; runway: string; fuel: string }
  generated_at: string
}

export const fuelAnomaliesApi = {
  get(filters: FuelAnomalyFilters) {
    return apiClient.get<{ success: boolean; data: FuelAnomalyReport }>('/reports/operations/fuel-anomalies', {
      params: { ...filters, only_anomalies: filters.only_anomalies ? 1 : 0 },
    })
  },
  pdf(filters: FuelAnomalyFilters) {
    return apiClient.post<Blob>('/reports/operations/fuel-anomalies/pdf', filters, { responseType: 'blob' })
  },
}
