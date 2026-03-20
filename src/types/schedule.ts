// Flight schedule-related types

import type { Pilot } from './pilot'
import type { Aircraft } from './aircraft'
import type { Farm, Sector, FincaSector, Zona } from './common'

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

export interface FlightSchedule {
  id: number
  scheduled_date: string
  code?: string
  piloto_id: number
  aeronave_id: number
  pista_id: number
  pista: string
  finca_id: number
  sector_id?: number | null
  finca_sector_id?: number | null
  zona_id?: number | null
  hectares?: number
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  week_number: number
  year: number
  notes?: string
  validation_errors?: ValidationError[] | null
  validated_at?: string | null
  piloto?: Pilot
  aeronave?: Aircraft
  finca?: Farm
  sector?: Sector | null
  zona?: Zona | null
  fincaSector?: FincaSector | null
  flights?: Flight[]
  prevuelo_cessna?: any
  prevuelo_thrush?: any
  airworthiness?: 'ok' | 'not_ok' | null
  created_at: string
  updated_at: string
}

export interface CreateScheduleDto {
  scheduled_date: string
  code?: string
  piloto_id: number
  aeronave_id: number
  pista_id: number
  finca_id: number
  sector_id?: number | null
  finca_sector_id?: number | null
  zona_id?: number | null
  hectares?: number
  notes?: string
}

export interface UpdateScheduleDto {
  scheduled_date?: string
  code?: string
  piloto_id?: number
  aeronave_id?: number
  pista_id?: number
  finca_id?: number
  sector_id?: number | null
  finca_sector_id?: number | null
  zona_id?: number | null
  hectares?: number
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string
}

export interface WeeklyScheduleResponse {
  week: number
  year: number
  schedules: FlightSchedule[]
  grouped: Record<string, FlightSchedule[]>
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
