import apiClient from './apiClient'
import type {
  FlightSchedule,
  CreateScheduleDto,
  UpdateScheduleDto,
  ValidationResult,
  WeeklyScheduleResponse,
  ConflictCheckParams,
  ConflictResponse,
} from '@/types/schedule'

export const schedulesApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<FlightSchedule[]>('/flight-schedules', { params }),

  getWeekly: (year: number, week: number) =>
    apiClient.get<WeeklyScheduleResponse>(`/flight-schedules/weekly/${year}/${week}`),

  getById: (id: number) =>
    apiClient.get<FlightSchedule>(`/flight-schedules/${id}`),

  create: (data: CreateScheduleDto) =>
    apiClient.post<{ schedule: FlightSchedule; validation: ValidationResult }>('/flight-schedules', data),

  update: (id: number, data: UpdateScheduleDto) =>
    apiClient.put<FlightSchedule>(`/flight-schedules/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/flight-schedules/${id}`),

  validate: (id: number) =>
    apiClient.get<ValidationResult>(`/flight-schedules/${id}/validate`),

  checkConflicts: (params: ConflictCheckParams) =>
    apiClient.get<ConflictResponse>('/flight-schedules/conflicts', { params }),

  bulkCreate: (schedules: CreateScheduleDto[]) =>
    apiClient.post('/flight-schedules/bulk', { schedules }),
}
