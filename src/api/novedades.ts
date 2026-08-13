import apiClient from './apiClient'
import type { Aircraft } from '@/types/aircraft'
import type { NovedadTipo } from './novedadTipos'
import type { User } from '../types'

export interface Novedad {
    id: number
    aeronave_id?: number | null
    novedad_tipo_id: number
    novedable_type?: string | null
    novedable_id?: number | null
    codigo_sap?: string | null
    user_id: number
    fecha: string
    descripcion: string | null
    tacometro_anterior: number | null
    tacometro_nuevo: number | null
    created_at?: string
    updated_at?: string
    
    aeronave?: Aircraft
    novedad_tipo?: NovedadTipo
    user?: User
    novedable?: any
    documents?: Array<{
        id: number
        filename: string
        path: string
        url?: string
        mime_type: string
        size: number
    }>
}

export interface NovedadFilterParams {
    aeronave_id?: number
    aeronave_ids?: string
    entity_type?: 'aeronave' | 'flight_schedule'
    novedad_tipo_id?: number
    date_from?: string
    date_to?: string
}

export const novedadesApi = {
    getAll: async (params?: NovedadFilterParams) => {
        const { data } = await apiClient.get<Novedad[]>('/novedades', { params })
        return data
    },
    create: async (payload: Partial<Novedad> | FormData) => {
        const { data } = await apiClient.post<Novedad>('/novedades', payload)
        return data
    },
    update: async (id: number, payload: Partial<Novedad>) => {
        const { data } = await apiClient.put<Novedad>(`/novedades/${id}`, payload)
        return data
    },
    getById: async (id: number) => {
        const { data } = await apiClient.get<Novedad>(`/novedades/${id}`)
        return data
    },
    delete: async (id: number) => {
        const { data } = await apiClient.delete(`/novedades/${id}`)
        return data
    }
}
