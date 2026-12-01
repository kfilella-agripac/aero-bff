import apiClient from './apiClient'
import type { Pilot, PilotDocumentValidation, PilotLicense, PilotMedicalCertificate, PilotTachometerLimits } from '@/types/pilot'

export const pilotsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Pilot[]>('/pilotos', { params }),

  getById: (id: number) =>
    apiClient.get<Pilot>(`/pilotos/${id}`),

  create: (data: any) =>
    apiClient.post<Pilot>('/pilotos', data),

  update: (id: number, data: any) =>
    apiClient.put<Pilot>(`/pilotos/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/pilotos/${id}`),

  restore: (id: number) =>
    apiClient.post<Pilot>(`/pilotos/${id}/restore`),

  forceDelete: (id: number) =>
    apiClient.delete(`/pilotos/${id}/force`),

  validateDocuments: (id: number) =>
    apiClient.get<PilotDocumentValidation>(`/pilotos/${id}/validate-documents`),

  getAvailableForAircraft: (aeronaveId: number) =>
    apiClient.get<Pilot[]>(`/pilotos/available-for-aircraft/${aeronaveId}`),

  getTachometerLimits: (id: number) =>
    apiClient.get<PilotTachometerLimits>(`/pilotos/${id}/tachometer-limits`),

  // License methods
  getLicenses: (pilotId: number) =>
    apiClient.get<PilotLicense[]>(`/pilotos/${pilotId}/licenses`),

  createLicense: (pilotId: number, data: any) =>
    apiClient.post<PilotLicense>(`/pilotos/${pilotId}/licenses`, data),

  updateLicense: (pilotId: number, licenseId: number, data: any) =>
    apiClient.put<PilotLicense>(`/pilotos/${pilotId}/licenses/${licenseId}`, data),

  deleteLicense: (pilotId: number, licenseId: number) =>
    apiClient.delete(`/pilotos/${pilotId}/licenses/${licenseId}`),

  restoreLicense: (pilotId: number, licenseId: number) =>
    apiClient.post<PilotLicense>(`/pilotos/${pilotId}/licenses/${licenseId}/restore`),

  // Medical Certificate methods
  getMedicalCertificates: (pilotId: number) =>
    apiClient.get<PilotMedicalCertificate[]>(`/pilotos/${pilotId}/medical-certificates`),

  createMedicalCertificate: (pilotId: number, data: any) =>
    apiClient.post<PilotMedicalCertificate>(`/pilotos/${pilotId}/medical-certificates`, data),

  updateMedicalCertificate: (pilotId: number, certId: number, data: any) =>
    apiClient.put<PilotMedicalCertificate>(`/pilotos/${pilotId}/medical-certificates/${certId}`, data),

  deleteMedicalCertificate: (pilotId: number, certId: number) =>
    apiClient.delete(`/pilotos/${pilotId}/medical-certificates/${certId}`),

  restoreMedicalCertificate: (pilotId: number, certId: number) =>
    apiClient.post<PilotMedicalCertificate>(`/pilotos/${pilotId}/medical-certificates/${certId}/restore`),
}
