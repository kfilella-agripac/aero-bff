import apiClient from './apiClient'
import type { EligibleFuelFlight, FuelControlFilters, FuelControlPayload, FuelControlReport, PaginatedFuelControls } from '@/types/fuelControl'

export const fuelControlsApi = {
  getAll: (params?: FuelControlFilters) => apiClient.get<PaginatedFuelControls>('/fuel-controls', { params }),
  getById: (id: number) => apiClient.get<FuelControlReport>('/fuel-controls/' + id),
  create: (payload: FuelControlPayload) => apiClient.post<FuelControlReport>('/fuel-controls', payload),
  update: (id: number, payload: FuelControlPayload) => apiClient.put<FuelControlReport>('/fuel-controls/' + id, payload),
  delete: (id: number) => apiClient.delete('/fuel-controls/' + id),
  restore: (id: number) => apiClient.post<FuelControlReport>('/fuel-controls/' + id + '/restore'),
  eligibleFlights: (params: { report_date: string; aeronave_id: number; pista_id: number; piloto_id: number; report_id?: number }) =>
    apiClient.get<EligibleFuelFlight[]>('/fuel-controls/eligible-flights', { params }),
  downloadPdf: (id: number) => apiClient.get<Blob>('/fuel-controls/' + id + '/pdf', { responseType: 'blob' }),
}
