import type { User } from './common'
import type { FlightSchedule } from './schedule'

export interface Mecanico {
  id: number
  name: string
  user_id?: number
  user?: User
  created_at?: string
  updated_at?: string
}

export interface VueloDia {
  id: number
  flight_schedule_id: number
  num_vuelo: string
  tacometro_salida?: number | string | null
  tacometro_llegada?: number | string | null
  total_dia?: number | string | null
  mecanico_id?: number | null
  'fecha_inspección_mecanico'?: string | null
  'fecha_inspección_piloto'?: string | null
  firma_mecanico?: string | null
  firma_piloto?: string | null
  firma_mecanico_url?: string | null
  firma_piloto_url?: string | null
  hora_anterior?: number | string | null
  hora_dia?: number | string | null
  hora_final?: number | string | null
  horas_anterior?: number | string | null
  horas_dia?: number | string | null
  horas_final?: number | string | null
  arranques_anterior?: number | string | null
  arranques_dia?: number | string | null
  arranques_final?: number | string | null
  vuelos_anterior?: number | string | null
  vuelos_dia?: number | string | null
  vuelos_final?: number | string | null
  fuselaje_anterior?: number | string | null
  fuselaje_dia?: number | string | null
  fuselaje_final?: number | string | null
  helice_anterior?: number | string | null
  helice_dia?: number | string | null
  helice_final?: number | string | null
  motor_altura?: number | string | null
  motor_temperatura_ambiente?: number | string | null
  motor_itt?: number | string | null
  motor_torque?: number | string | null
  motor_ng?: number | string | null
  motor_temperatura_aceite?: number | string | null
  motor_presion_aceite?: number | string | null
  motor_presion_combustible?: number | string | null
  motor_hora_lectura?: string | null
  reporte_discrepancia?: string | null
  levantamiento_reporte_mecanico?: string | null
  flight_schedule?: FlightSchedule
  mecanico?: Mecanico | null
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface VueloDiaByScheduleResponse {
  success: boolean
  data: {
    schedule: FlightSchedule
    vuelos_dia: VueloDia[]
  }
}
