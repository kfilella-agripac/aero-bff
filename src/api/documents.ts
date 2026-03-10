import apiClient from './apiClient'

export interface Document {
  id: number
  filename: string
  path: string
  mime_type: string
  size: number
  type: string | null
  url: string
  created_at: string
}

export interface PresignedUrlResponse {
  upload_url: string
  document: Document
  expires_at: string
}

export const documentsApi = {
  getPresignedUrl: (data: {
    filename: string
    mime_type: string
    size: number
    documentable_type: string
    documentable_id: number
    type?: string
    md5_hash?: string
  }) => {
    return apiClient.post<PresignedUrlResponse>('/documents/presigned-url', data)
  },

  getDocuments: (documentableType: string, documentableId: number) => {
    return apiClient.get<Document[]>('/documents', {
      params: {
        documentable_type: documentableType,
        documentable_id: documentableId,
      },
    })
  },

  getDocument: (id: number) => {
    return apiClient.get<Document>(`/documents/${id}`)
  },

  delete: (id: number) => {
    return apiClient.delete(`/documents/${id}`)
  },
}
