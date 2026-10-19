import apiClient from './apiClient'
import type { PaginatedResponse } from '@/types/api'
import type {
  FlightSchedule,
  FlightScheduleSync,
  CreateScheduleDto,
  UpdateScheduleDto,
  ValidationResult,
  WeeklyScheduleResponse,
  ConflictCheckParams,
  ConflictResponse,
  WeeklyPlanning,
  BlockScheduleDto,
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

  getNextCode: () =>
    apiClient.get<{ success: boolean; data: { next_code: number; last_code: number | null } }>('/flight-schedules/next-code'),

  getById: (id: number) =>
    apiClient.get<FlightSchedule>(`/flight-schedules/${id}`),

  create: (data: CreateScheduleDto) =>
    apiClient.post<{ schedule: FlightSchedule; validation: ValidationResult }>('/flight-schedules', data),

  update: (id: number, data: UpdateScheduleDto) =>
    apiClient.put<FlightSchedule>(`/flight-schedules/${id}`, data),

  assign: (id: number, data: { piloto_id?: number | null; aeronave_id?: number | null }) =>
    apiClient.patch<{ message: string; schedule: FlightSchedule }>(`/flight-schedules/${id}/assign`, data),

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

  // Unlock endpoints
  requestUnlockWeek: (year: number, week: number, data: { justification: string; specific_flight_ids?: number[] | null }) =>
    apiClient.post<{ message: string; unlock_request: any }>(
      `/flight-schedules/week/${week}/year/${year}/request-unlock`,
      data
    ),

  updateUnlockRequest: (id: number, data: { justification: string; specific_flight_ids?: number[] | null }) =>
    apiClient.put<{ message: string; unlock_request: any }>(`/unlock-requests/${id}`, data),

  resolveUnlockRequest: (id: number, data: { status: 'approved' | 'rejected'; admin_notes?: string }) =>
    apiClient.post<{ message: string; unlock_request: any }>(`/unlock-requests/${id}/resolve`, data),

  getUnlockRequests: () =>
    apiClient.get<any[]>('/weekly-plannings/unlock-requests'),

  getWeekStatus: (year: number, week: number) =>
    apiClient.get<WeeklyScheduleResponse>(
      `/flight-schedules/week/${week}/year/${year}/status`
    ),

  // Block / Unblock endpoints
  block: (id: number, data: BlockScheduleDto) => {
    if (data.documents && data.documents.length > 0) {
      const formData = new FormData()
      formData.append('novedad_tipo_id', String(data.novedad_tipo_id))
      formData.append('reason', data.reason)
      data.documents.forEach((file) => {
        formData.append('documents[]', file)
      })
      return apiClient.post<{ message: string; schedule: FlightSchedule }>(`/flight-schedules/${id}/block`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }
    return apiClient.post<{ message: string; schedule: FlightSchedule }>(`/flight-schedules/${id}/block`, data)
  },

  unblock: (id: number) =>
    apiClient.post<{ message: string; schedule: FlightSchedule }>(`/flight-schedules/${id}/unblock`),

  sendApprovalEmail: (year: number, week: number) =>
    apiClient.post<{ success: boolean; message: string }>(
      `/flight-schedules/week/${week}/year/${year}/send-approval-email`
    ),

  downloadPistaExcel: (year: number, week: number) =>
    apiClient.get(`/reports/planning/pistas/excel`, {
      params: { year, week },
      responseType: 'blob',
    }),
}
