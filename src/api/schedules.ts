import apiClient from './apiClient'
import type {
  FlightSchedule,
  FlightScheduleSync,
  CreateScheduleDto,
  UpdateScheduleDto,
  ValidationResult,
  WeeklyScheduleResponse,
  ConflictCheckParams,
  ConflictResponse,
} from '@/types/schedule'

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  current_page?: number
  per_page?: number
  last_page?: number
}

export const schedulesApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<PaginatedResponse<FlightSchedule>>('/flight-schedules', { params }),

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

  getOperationStatus: (id: number) =>
    apiClient.get<{ is_authorized: boolean; warnings: string[] }>(`/flight-schedules/${id}/operation-status`),

  checkConflicts: (params: ConflictCheckParams) =>
    apiClient.get<ConflictResponse>('/flight-schedules/conflicts', { params }),

  bulkCreate: (schedules: CreateScheduleDto[]) =>
    apiClient.post('/flight-schedules/bulk', { schedules }),

  // Approval endpoints
  approveWeek: (year: number, week: number) =>
    apiClient.post<{ message: string; approved_count: number }>(
      '/flight-schedules/approve-week',
      { year, week }
    ),

  getApprovalStatus: (id: number) =>
    apiClient.get<{ schedule: FlightSchedule; flight_count: number }>(`/flight-schedules/${id}/approve`),

  confirmApproval: (id: number) =>
    apiClient.post<{ schedule: FlightSchedule; sync_record: FlightScheduleSync; message: string }>(
      `/flight-schedules/${id}/approve`
    ),

  retrySync: (id: number) =>
    apiClient.post<{ sync_record: FlightScheduleSync; message: string }>(`/flight-schedules/${id}/retry-sync`),

  getSyncHistory: (id: number) =>
    apiClient.get<{ schedule_id: number; sync_history: FlightScheduleSync[] }>(`/flight-schedules/${id}/sync-history`),

  // Sync records list
  getSyncRecords: (scheduleId: number, params?: Record<string, any>) =>
    apiClient.get<FlightScheduleSync[]>(`/flight-schedules/${scheduleId}/syncs`, { params }),
}
