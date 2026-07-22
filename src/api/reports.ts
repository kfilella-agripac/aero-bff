import type { AxiosResponse } from 'axios'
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

export interface PlanningFilters {
  date_from?: string
  date_to?: string
  aeronave_ids?: number[]
  piloto_ids?: number[]
  cliente_ids?: number[]
  finca_ids?: number[]
  sector_ids?: number[]
  zona_ids?: number[]
  pista_ids?: number[]
}

export interface PlanningSchedule {
  id: number
  scheduled_date: string
  code: string
  piloto_id: number
  aeronave_id: number
  finca_id: number
  sector_id: number | null
  finca_sector_id: number | null
  zona_id: number | null
  hectares: string | number
  status: string
  piloto?: { name: string }
  aeronave?: { name: string; registration: string }
  finca?: { name: string; cliente?: { name: string } }
  finca_sector?: { name: string }
  sector?: { name: string }
  zona?: { name: string }
  pista?: { name: string }
}

export interface PlanningChartData {
  date: string
  hectares: number
  piloto_id?: number
  piloto_name?: string
  aeronave_id?: number
  aeronave_name?: string
  cliente_id?: number
  cliente_name?: string
}

export interface PlanningReportResponse {
  success: boolean
  data: {
    schedules: PlanningSchedule[]
    charts: {
      by_pilot: PlanningChartData[]
      by_aircraft: PlanningChartData[]
      by_client: PlanningChartData[]
    }
  }
  period: {
    from: string
    to: string
  }
}

export interface PistaPlanningParams {
  date_from?: string
  date_to?: string
  pista_ids?: number[]
}

export interface PistaPlanningSchedule {
  id: number
  scheduled_date: string
  code: string
  piloto: { id: number; name: string } | null
  aeronave: { id: number; name: string; registration: string } | null
  planned_hectares: number
  executed_hectares: number
  difference: number
  is_executed: boolean
  has_prevuelo: boolean
  flight_count: number
  status: string
}

export interface PistaPlanningItem {
  id: number
  name: string
  total_schedules: number
  executed_schedules: number
  schedule_compliance_percentage: number
  planned_hectares: number
  executed_hectares: number
  compliance_percentage: number
  missing_hectares: number
  schedules: PistaPlanningSchedule[]
}

export interface PistaPlanningResponse {
  success: boolean
  data: {
    pistas: PistaPlanningItem[]
    summary: {
      total_planned_hectares: number
      total_executed_hectares: number
      overall_compliance_percentage: number
      total_missing_hectares: number
    }
  }
  period: {
    from: string
    to: string
  }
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

  getTachometerJumps(filters?: { date_from?: string; date_to?: string; aeronave_id?: number; aeronave_ids?: number[]; reason_type?: string }) {
    return apiClient.get('/reports/tachometer-jumps', { params: filters })
  },

  downloadTachometerJumpsPdf(filters?: { date_from?: string; date_to?: string; aeronave_id?: number; aeronave_ids?: number[]; reason_type?: string }): Promise<AxiosResponse<any>> {
    return apiClient.post('/reports/tachometer-jumps/pdf', filters, { responseType: 'blob' })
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

  getPlanningReport(filters?: PlanningFilters): Promise<AxiosResponse<PlanningReportResponse>> {
    return apiClient.get('/reports/planning', { params: filters })
  },

  downloadPlanningPdf(data: any): Promise<AxiosResponse<any>> {
    return apiClient.post('/reports/planning/pdf', data, { responseType: 'blob' })
  },

  // Pista Planning Report
  getPistaPlanning(params?: PistaPlanningParams): Promise<AxiosResponse<PistaPlanningResponse>> {
    return apiClient.get<PistaPlanningResponse>('/reports/planning/pistas', { params })
  },

  downloadPistaPlanningPdf(params?: PistaPlanningParams): Promise<AxiosResponse<any>> {
    return apiClient.post('/reports/planning/pistas/pdf', params, { responseType: 'blob' })
  },

  sendWeeklyReport(data?: { week?: number; year?: number }) {
    return apiClient.post('/reports/planning/send-weekly', data)
  },

  // Dashboard
  getDashboard(filters?: { period?: 'today' | 'week' | 'month' | 'year' }) {
    return apiClient.get('/reports/dashboard', { params: filters })
  },

  getFuelConsumption(filters?: PlanningFilters): Promise<AxiosResponse<FuelConsumptionReportResponse>> {
    return apiClient.get('/reports/operations/fuel-consumption', { params: filters })
  },

  downloadFuelConsumptionPdf(filters?: PlanningFilters & { chart_by_pilot?: string; chart_by_aircraft?: string; chart_by_client?: string }): Promise<AxiosResponse<any>> {
    return apiClient.post('/reports/operations/fuel-consumption/pdf', filters, { responseType: 'blob' })
  },

  downloadBitacoraPdf(params?: any): Promise<AxiosResponse<any>> {
    return apiClient.post('/reports/bitacora/pdf', params, { responseType: 'blob' })
  }
}

export interface FuelConsumptionSummary {
  total_hours: number
  total_flights: number
  total_fuel_gallons: number
  thrush_fuel_gallons: number
  cessna_fuel_gallons: number
}

export interface FuelConsumptionFlight {
  id: number
  flight_number: number
  schedule_code: string
  scheduled_date: string
  aeronave_name: string
  aeronave_registration: string
  aircraft_type: 'cessna' | 'thrush'
  piloto_name: string
  cliente_name: string
  finca_name: string
  pista_name: string | null
  sector_name: string | null
  zona_name: string | null
  hours: number
  rate: number
  fuel_gallons: number
  hectares: number
}

export interface FuelConsumptionChartItem {
  name: string
  hours: number
  fuel_gallons: number
  flights: number
  registration?: string
}

export interface FuelConsumptionReportResponse {
  success: boolean
  data: {
    flights: FuelConsumptionFlight[]
    summary: FuelConsumptionSummary
    charts: {
      by_pilot: FuelConsumptionChartItem[]
      by_aircraft: FuelConsumptionChartItem[]
      by_client: FuelConsumptionChartItem[]
    }
  }
  rates: {
    thrush: number
    cessna: number
  }
  period: {
    from: string
    to: string
  }
}
