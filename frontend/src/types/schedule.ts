import type { Pilot } from './pilot'
import type { Aircraft } from './aircraft'
import type { Farm, Sector, FincaSector, Zona, Pista } from './common'
import type { Product } from './product'
import type { NovedadTipo } from '../api/novedadTipos'
import type { Novedad } from '../api/novedades'
import type { FumigationOrder } from './fumigationOrder'

export interface ValidationError {
  field: string
  type: 'pilot_license' | 'aircraft_registration' | 'conflict'
  message: string
  severity: 'error' | 'warning'
  days_until_expiry?: number
}

export interface ValidationResult {
  is_valid: boolean
  errors: ValidationError[]
  warnings: ValidationError[]
}

export type ApprovalStatus = 'pending' | 'approved' | 'synced'

export interface FlightScheduleSync {
  id: number
  flight_schedule_id: number
  request_url: string
  request_method: string
  request_payload: Record<string, unknown>
  request_headers?: Record<string, string> | null
  response_status_code?: number | null
  response_payload?: Record<string, unknown> | null
  response_headers?: Record<string, string> | null
  response_time_ms?: number | null
  status: 'pending' | 'success' | 'failed'
  retry_count: number
  error_message?: string | null
  error_type?: string | null
  attempted_at?: string | null
  completed_at?: string | null
  created_at: string
  updated_at: string
}

export interface Flight {
  id: number
  flight_schedule_id: number
  flight_number: number
  tacometro_salida: number
  tacometro_llegada: number
  duration?: number
  hectares?: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface FlightScheduleProduct extends Product {
  pivot: {
    flight_schedule_id: number
    product_id: number
    dose: number
    hectares: number
    quantity: number
  }
}

export interface FlightSchedule {
  id: number
  scheduled_date: string
  code?: string
  piloto_id?: number | null
  aeronave_id?: number | null
  pista_id: number
  pista?: Pista | null
  finca_id: number
  sector_id?: number | null
  finca_sector_id?: number | null
  fumigation_order_id?: number | null
  zona_id?: number | null
  hectares?: number
  estimated_tachometer_hours?: number
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  approval_status: ApprovalStatus
  approved_at?: string | null
  approved_by_user_id?: number | null
  sap_code?: string | null
  week_number: number
  year: number
  notes?: string
  is_blocked?: boolean
  block_reason?: string | null
  blocked_at?: string | null
  blocked_by_user_id?: number | null
  novedad_tipo_id?: number | null
  novedad_id?: number | null
  novedadTipo?: NovedadTipo | null
  novedad?: Novedad | null
  validation_errors?: ValidationError[] | null
  validated_at?: string | null
  piloto?: Pilot | null
  aeronave?: Aircraft | null
  finca?: Farm
  sector?: Sector | null
  zona?: Zona | null
  fincaSector?: FincaSector | null
  finca_sector?: FincaSector | null
  fumigation_order?: FumigationOrder | null
  flights?: Flight[]
  sync_requests?: FlightScheduleSync[]
  approvedByUser?: { id: number; name: string; email: string } | null
  blockedByUser?: { id: number; name: string; email: string } | null
  prevuelo_cessna?: any
  prevuelo_thrush?: any
  airworthiness?: 'ok' | 'not_ok' | null
  products?: FlightScheduleProduct[]
  created_at: string
  updated_at: string
}

export interface ScheduleProductDto {
  product_id: number
  dose: number
  hectares: number
  quantity: number
}

export interface CreateScheduleDto {
  scheduled_date: string
  code?: string
  piloto_id: number
  aeronave_id: number
  pista_id: number
  finca_id: number
  fumigation_order_id?: number | null
  sector_id?: number | null
  finca_sector_id?: number | null
  zona_id?: number | null
  hectares?: number
  estimated_tachometer_hours?: number
  notes?: string
  products?: ScheduleProductDto[]
}

export interface UpdateScheduleDto {
  scheduled_date?: string
  code?: string
  piloto_id?: number
  aeronave_id?: number
  pista_id?: number
  finca_id?: number
  fumigation_order_id?: number | null
  sector_id?: number | null
  finca_sector_id?: number | null
  zona_id?: number | null
  hectares?: number
  estimated_tachometer_hours?: number
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  approval_status?: ApprovalStatus
  notes?: string
  products?: ScheduleProductDto[]
}

export interface BlockScheduleDto {
  novedad_tipo_id: number
  reason: string
  documents?: File[]
}

export interface WeeklyPlanning {
  id: number
  week_number: number
  year: number
  start_date: string
  end_date: string
  approved_by_user_id: number
  approved_at: string
  ip_address?: string | null
  status: 'approved' | 'unlock_requested' | 'unlocked'
  unlock_request_justification?: string | null
  unlock_requested_by_user_id?: number | null
  unlock_requested_at?: string | null
  unlocked_by_user_id?: number | null
  unlocked_at?: string | null
  approvedByUser?: { id: number; name: string } | null
  unlockRequestedBy?: { id: number; name: string } | null
  unlockedBy?: { id: number; name: string } | null
  created_at: string
  updated_at: string
}

export interface WeeklyUnlockRequest {
  id: number
  weekly_planning_id: number
  requested_by_user_id: number
  justification: string
  specific_flight_ids?: number[] | null
  status: 'pending' | 'approved' | 'rejected'
  resolved_by_user_id?: number | null
  resolved_at?: string | null
  admin_notes?: string | null
  created_at: string
  updated_at: string
  requestedBy?: { id: number; name: string } | null
  resolvedBy?: { id: number; name: string } | null
  weeklyPlanning?: WeeklyPlanning | null
  documents?: any[] // Documents relationship
}

export interface WeeklyScheduleResponse {
  week: number
  year: number
  schedules: FlightSchedule[]
  grouped: Record<string, FlightSchedule[]>
  planning?: WeeklyPlanning | null
  latest_request?: WeeklyUnlockRequest | null
}

export interface ConflictCheckParams {
  date: string
  piloto_id: number
  aeronave_id: number
  pista_id: number
  exclude_id?: number
}

export interface ConflictResponse {
  has_conflicts: boolean
  conflicts: Array<{
    type: string
    message: string
    schedule: FlightSchedule
  }>
}
