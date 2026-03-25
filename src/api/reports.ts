import apiClient from './apiClient'

export interface ReportFilters {
  dateFrom?: string
  dateTo?: string
  aircraftType?: 'cessna' | 'thrush'
  pilotId?: number
  aircraftId?: number
  periodType?: 'weekly' | 'monthly'
  year?: number
  period?: number
  groupBy?: 'day' | 'week' | 'month'
  locationType?: 'pista' | 'finca' | 'zona' | 'sector' | 'all'
}

export interface AircraftSummary {
  id: number
  name: string
  model: string
  registration: string
  aircraft_type: 'cessna' | 'thrush'
  current_tacometer: number
  total_flights: number
  total_hours: number
  total_hectares: number
  avg_duration: number
  last_flight_date: string
}

export interface PilotSummary {
  id: number
  name: string
  sap_code: string
  total_flights: number
  total_hours: number
  total_hectares: number
  avg_duration: number
  aircraft_types_flown: number
  last_flight_date: string
}

export interface UtilizationPeriod {
  period: string
  flights: number
  hours: number
  hectares: number
}

export interface TachometerHistory {
  date: string
  flight_number: number
  start_tac: number
  end_tac: number
  hours_flown: number
  cumulative_hours: number
}

export interface DashboardData {
  period: string
  date_from: string
  date_to: string
  kpis: {
    total_flights: number
    total_hours: number
    total_hectares: number
    active_aircraft: number
    active_pilots: number
  }
  top_aircraft: Array<{
    name: string
    registration: string
    hours: number
  }>
  top_pilots: Array<{
    name: string
    hours: number
  }>
  hectares_by_zone: Array<{
    name: string
    hectares: number
  }>
}

export interface DailySummary {
  date: string
  total_flights: number
  total_hours: number
  total_hectares: number
  active_aircraft: number
  active_pilots: number
}

export interface LocationData {
  name: string
  type: 'pista' | 'finca' | 'zona'
  flights: number
  hours: number
  hectares: number
}

export interface ProductivityData {
  overall: {
    total_flights: number
    total_hours: number
    total_hectares: number
    hectares_per_hour: number
  }
  by_aircraft: Array<{
    aircraft_name: string
    flights: number
    hours: number
    hectares: number
    hectares_per_hour: number
  }>
  by_pilot: Array<{
    pilot_name: string
    flights: number
    hours: number
    hectares: number
    hectares_per_hour: number
  }>
}

export const reportsApi = {
  // Aircraft Reports
  getAircraftSummary(filters?: ReportFilters) {
    return apiClient.get('/reports/aircraft/summary', { params: filters })
  },

  getAircraftUtilization(aircraftId: number, filters?: ReportFilters) {
    return apiClient.get(`/reports/aircraft/${aircraftId}/utilization`, { params: filters })
  },

  getTachometerHistory(aircraftId: number, filters?: ReportFilters) {
    return apiClient.get(`/reports/aircraft/${aircraftId}/tachometer-history`, { params: filters })
  },

  getAircraftPerformance(aircraftId: number, filters?: ReportFilters) {
    return apiClient.get(`/reports/aircraft/${aircraftId}/performance`, { params: filters })
  },

  // Pilot Reports
  getPilotSummary(filters?: ReportFilters) {
    return apiClient.get('/reports/pilots/summary', { params: filters })
  },

  getPilotActivity(pilotId: number, filters?: ReportFilters) {
    return apiClient.get(`/reports/pilots/${pilotId}/activity`, { params: filters })
  },

  getPilotComparison(pilotIds?: number[], filters?: ReportFilters) {
    return apiClient.get('/reports/pilots/compare', { params: { ...filters, pilot_ids: pilotIds } })
  },

  // Operational Reports
  getDailySummary(filters?: ReportFilters) {
    return apiClient.get('/reports/operations/daily', { params: filters })
  },

  getPeriodSummary(filters: { periodType: 'weekly' | 'monthly'; year: number; period?: number }) {
    return apiClient.get('/reports/operations/period-summary', { params: filters })
  },

  getLocationAnalysis(filters?: ReportFilters) {
    return apiClient.get('/reports/operations/locations', { params: filters })
  },

  getProductivityReport(filters?: ReportFilters) {
    return apiClient.get('/reports/operations/productivity', { params: filters })
  },

  // Dashboard
  getDashboard(filters?: { period?: 'today' | 'week' | 'month' | 'year' }) {
    return apiClient.get('/reports/dashboard', { params: filters })
  },
}
