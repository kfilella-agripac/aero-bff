import apiClient from './apiClient'
import type { VueloDiaByScheduleResponse } from '@/types/vueloDia'

export const vuelosDiaApi = {
  getBySchedule: (scheduleId: number) =>
    apiClient.get<VueloDiaByScheduleResponse>(`/flight-schedules/${scheduleId}/vuelos-dia`),

  getSignature: (vueloDiaId: number, role: 'mecanico' | 'piloto') =>
    apiClient.get<Blob>(`/vuelos-dia/${vueloDiaId}/firma/${role}`, {
      responseType: 'blob',
    }),
}
