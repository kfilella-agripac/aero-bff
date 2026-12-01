import apiClient from './apiClient'

export interface ActivityFilters {
  year: number
  week: number
  phytosanitary_user_id?: number
}

export interface ActivitySummary {
  orders_count: number
  hectares: number
  active_technicians: number
  farms_count: number
}

export interface ActivityTechnician {
  id: number
  name: string
  orders_count: number
  hectares: number
  farms_count: number
  last_registered_at: string | null
  unplanned: number
  partially_scheduled: number
  fully_scheduled: number
}

export interface ActivityProduct {
  sequence: number
  product_name: string
  unit: string
  dose: number
  hectares: number
  quantity: number
}

export interface ActivityOrder {
  id: number
  code: number
  created_at: string
  order_date: string
  application_date: string
  phytosanitary_user_id: number
  phytosanitary_name: string
  finca_id: number
  finca: string | null
  client: string | null
  owner_name: string
  location_name: string
  zona: string | null
  sector: string | null
  finca_sector: string | null
  hectares: number
  gallons_per_hectare: number
  mixture_type: 'suspension' | 'emulsion' | 'water' | 'foliar'
  cycle_number: number | null
  frequency_days: number | null
  observations: string | null
  has_signature: boolean
  planning_status: 'unplanned' | 'partially_scheduled' | 'fully_scheduled'
  products: ActivityProduct[]
}

export interface ActivityReport {
  period: { year: number; week: number; start: string; end: string; timezone: string }
  generated_at: string
  is_snapshot: boolean
  is_complete: boolean
  summary: ActivitySummary
  technicians: ActivityTechnician[]
  technician_options: { id: number; name: string }[]
  orders: ActivityOrder[]
}

export interface ActivityDelivery {
  id: number
  recipient_name: string
  recipient_email: string
  status: 'pending' | 'sent' | 'failed' | 'skipped'
  attempts: number
  last_attempt_at: string | null
  sent_at: string | null
  last_error: string | null
}

export interface ActivityHistory {
  id: number
  week_start: string
  week_end: string
  generated_at: string
  summary: ActivitySummary
  deliveries: ActivityDelivery[]
}

export const fitosanitarioReportsApi = {
  get: (filters: ActivityFilters) => apiClient.get<{ success: boolean; data: ActivityReport }>('/reports/fitosanitarios', { params: filters }),
  excel: (filters: ActivityFilters) => apiClient.get<Blob>('/reports/fitosanitarios/excel', { params: filters, responseType: 'blob' }),
  send: (filters: Pick<ActivityFilters, 'year' | 'week'>) => apiClient.post<{ message: string }>('/reports/fitosanitarios/send', filters),
  history: (page = 1) => apiClient.get<{ data: ActivityHistory[]; current_page: number; last_page: number }>('/reports/fitosanitarios/history', { params: { page } }),
  retry: (id: number) => apiClient.post<{ message: string }>(`/reports/fitosanitarios/history/${id}/retry`),
  snapshotExcel: (id: number) => apiClient.get<Blob>(`/reports/fitosanitarios/history/${id}/excel`, { responseType: 'blob' }),
}
