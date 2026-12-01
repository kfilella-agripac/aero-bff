import type { Client, Farm, FincaSector, Sector, User, Zona } from './common'
import type { FlightSchedule } from './schedule'
import type { Product } from './product'

export type MixtureType = 'suspension' | 'emulsion' | 'water' | 'foliar'
export type PlanningStatus = 'unplanned' | 'partially_scheduled' | 'fully_scheduled'

export interface PlanningSummary {
  status: PlanningStatus
  total_hectares: number
  allocated_hectares: number
  remaining_hectares: number
}

export interface FumigationOrderProduct {
  id: number
  fumigation_order_id: number
  product_id: number
  sequence: number
  product_name: string
  unit: string
  dose: number | string
  hectares: number | string
  quantity: number | string
  product?: Product | null
}

export interface FumigationOrder {
  id: number
  code: number
  order_date: string
  application_date: string
  finca_id: number
  zona_id: number
  sector_id?: number | null
  finca_sector_id?: number | null
  owner_name: string
  location_name: string
  hectares: number | string
  gallons_per_hectare: number | string
  mixture_type: MixtureType
  cycle_number?: number | null
  frequency_days?: number | null
  observations?: string | null
  phytosanitary_name?: string | null
  phytosanitary_user_id?: number | null
  phytosanitary_signature_url?: string | null
  created_by_user_id: number
  created_by?: User | null
  createdBy?: User | null
  finca?: (Farm & { cliente?: Client | null }) | null
  zona?: Zona | null
  sector?: Sector | null
  finca_sector?: FincaSector | null
  fincaSector?: FincaSector | null
  products: FumigationOrderProduct[]
  flight_schedules?: FlightSchedule[]
  flightSchedules?: FlightSchedule[]
  planning_summary: PlanningSummary
  week_number?: number
  year?: number
  created_at?: string
  updated_at?: string
}

export interface FumigationOrderProductInput {
  product_id: number
  sequence: number
  dose: number
  hectares: number
}

export interface CreateFumigationOrderDto {
  order_date: string
  application_date: string
  finca_id: number
  zona_id: number
  sector_id?: number | null
  finca_sector_id?: number | null
  hectares: number
  gallons_per_hectare: number
  mixture_type: MixtureType
  cycle_number?: number | null
  frequency_days?: number | null
  observations?: string | null
  phytosanitary_name?: string | null
  phytosanitary_signature?: string
  products: FumigationOrderProductInput[]
}

export type UpdateFumigationOrderDto = Partial<CreateFumigationOrderDto> & {
  remove_phytosanitary_signature?: boolean
}

export interface FumigationOrderFilters {
  search?: string
  code?: number
  order_date_from?: string
  order_date_to?: string
  application_date_from?: string
  application_date_to?: string
  cliente_id?: number
  finca_id?: number
  zona_id?: number
  sector_id?: number
  finca_sector_id?: number
  product_id?: number
  created_by_user_id?: number
  planning_status?: PlanningStatus
  page: number
  per_page: number
  sort_field: 'code' | 'order_date' | 'application_date' | 'hectares' | 'finca' | 'zona'
  sort_order: 'asc' | 'desc'
}
