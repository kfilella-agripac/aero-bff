import apiClient from './apiClient'

export interface NovedadTipo {
    id: number
    nombre: string
    codigo_sap?: string | null
    justifica_salto_tacometro: boolean
    es_bloqueo_vuelo?: boolean
    descripcion: string | null
    created_at?: string
    updated_at?: string
}

export const novedadTiposApi = {
    getAll: async () => {
        const { data } = await apiClient.get<NovedadTipo[]>('/novedad-tipos')
        return data
    },
    create: async (payload: Partial<NovedadTipo>) => {
        const { data } = await apiClient.post<NovedadTipo>('/novedad-tipos', payload)
        return data
    },
    update: async (id: number, payload: Partial<NovedadTipo>) => {
        const { data } = await apiClient.put<NovedadTipo>(`/novedad-tipos/${id}`, payload)
        return data
    },
    delete: async (id: number) => {
        await apiClient.delete(`/novedad-tipos/${id}`)
    }
}
