import apiClient from './apiClient'
import type { Aircraft } from '@/types/aircraft'
import type { NovedadTipo } from './novedadTipos'
import type { User } from '../types'

export interface Novedad {
    id: number
    aeronave_id: number
    novedad_tipo_id: number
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
}

export const novedadesApi = {
    getAll: async (aeronaveId?: number) => {
        const { data } = await apiClient.get<Novedad[]>('/novedades', {
            params: { aeronave_id: aeronaveId }
        })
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
