import apiClient from './apiClient'
import type { Flight } from '@/types/schedule'

export interface CreateFlightDto {
  tacometro_salida: number
  tacometro_llegada: number
  duration?: number
  hectares?: number
  notes?: string
}

export const flightsApi = {
  create: (scheduleId: number, data: CreateFlightDto) =>
    apiClient.post<{ success: boolean, data: Flight, warnings?: string[], message: string }>(
      `/flight-schedules/${scheduleId}/flights`,
      data
    ),

  update: (id: number, data: CreateFlightDto) =>
    apiClient.put<{ success: boolean, data: Flight, message: string }>(
      `/flights/${id}`,
      data
    ),

  delete: (id: number) =>
    apiClient.delete<{ success: boolean, message: string }>(`/flights/${id}`),

  latestTacometer: (scheduleId: number) =>
    apiClient.get<{
      success: boolean,
      data: {
        aeronave_tacometer: number,
        last_flight_tacometer: number | null,
        aeronave_name: string,
        registration: string,
        can_add_flights: boolean
      }
    }>(`/flight-schedules/${scheduleId}/flights/latest-tacometer`),
}
