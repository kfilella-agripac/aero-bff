<template>
  <div class="p-6">
    <h1 class="text-3xl font-bold mb-6">Verificación de Documentos</h1>

    <TabView>
      <!-- Pilot Documents Tab -->
      <TabPanel value="0" header="Documentos de Pilotos">
        <Card>
          <template #content>
            <DataTable
              :value="pilots"
              :loading="pilotsQuery.isLoading.value"
              :rows="10"
              :paginator="true"
            >
              <Column field="name" header="Nombre del Piloto" sortable />
              <Column field="user.email" header="Correo" />
              <Column header="Documentos">
                <template #body="{ data }">
                  <div class="space-y-2">
                    <div class="flex gap-1 flex-wrap items-center">
                      <span class="text-xs font-semibold text-slate-500 uppercase">Habilitaciones:</span>
                      <Tag
                        v-for="license in data.licenses"
                        :key="license.id"
                        :value="license.aircraft_type.toUpperCase()"
                        severity="info"
                      />
                      <span v-if="!data.licenses?.length" class="text-slate-400 text-xs italic">Sin habilitaciones</span>
                    </div>
                    <div class="flex gap-1 flex-wrap items-center">
                      <span class="text-xs font-semibold text-slate-500 uppercase">Cert. Médico:</span>
                      <template v-if="data.medical_certificates?.length">
                        <Tag
                          v-for="cert in data.medical_certificates"
                          :key="cert.id"
                          :value="formatDate(cert.expiry_date)"
                          :severity="getCertSeverity(cert)"
                        />
                      </template>
                      <span v-else class="text-slate-400 text-xs italic">Sin certificado</span>
                    </div>
                  </div>
                </template>
              </Column>
              <Column header="Estado">
                <template #body="{ data }">
                  <Tag
                    :value="data.deleted_at ? 'Inactivo' : 'Activo'"
                    :severity="data.deleted_at ? 'danger' : 'success'"
                  />
                </template>
              </Column>
              <Column header="Acciones">
                <template #body="{ data }">
                  <Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    severity="secondary"
                    @click="openPilotLicenseDialog(data)"
                    v-tooltip.top="'Gestionar Licencias'"
                    :disabled="!!data.deleted_at"
                  />
                </template>
              </Column>
            </DataTable>
          </template>
        </Card>
      </TabPanel>

      <!-- Aircraft Documents Tab -->
      <TabPanel value="1" header="Documentos de Aeronaves">
        <Card>
          <template #content>
            <DataTable
              :value="aircraft"
              :loading="aircraftQuery.isLoading.value"
              :rows="10"
              :paginator="true"
            >
              <Column field="name" header="Nombre de Aeronave" sortable />
              <Column field="registration" header="Matrícula" sortable />
              <Column field="aircraft_type" header="Tipo" sortable>
                <template #body="{ data }">
                  <Tag :value="data.aircraft_type" />
                </template>
              </Column>
              <Column field="registration_expiry_date" header="Matrícula Expira">
                <template #body="{ data }">
                  <span :class="getDateClass(data.registration_expiry_date)">
                    {{ data.registration_expiry_date ? formatDate(data.registration_expiry_date) : 'N/A' }}
                  </span>
                </template>
              </Column>
              <Column field="insurance_expiry_date" header="Seguro Expira">
                <template #body="{ data }">
                  <span :class="getDateClass(data.insurance_expiry_date)">
                    {{ data.insurance_expiry_date ? formatDate(data.insurance_expiry_date) : 'N/A' }}
                  </span>
                </template>
              </Column>
              <Column field="registration_status" header="Estado">
                <template #body="{ data }">
                  <Tag
                    :severity="getRegistrationSeverity(data)"
                    :value="data.registration_status || 'desconocido'"
                  />
                </template>
              </Column>
              <Column header="Acciones">
                <template #body="{ data }">
                  <Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    severity="secondary"
                    @click="openAircraftDialog(data)"
                    v-tooltip.top="'Editar Documentos'"
                  />
                </template>
              </Column>
            </DataTable>
          </template>
        </Card>
      </TabPanel>
    </TabView>

    <!-- Pilot Document Management Dialog -->
    <Dialog
      v-model:visible="showPilotLicenseDialog"
      modal
      :header="`Gestionar Documentos - ${selectedPilot?.name}`"
      :style="{ width: '850px' }"
    >
      <TabView v-if="selectedPilot">
        <TabPanel value="0" header="Habilitaciones">
          <LicenseManager
            :pilot-id="selectedPilot.id"
            @licenses-updated="() => onLicensesUpdated()"
          />
        </TabPanel>
        <TabPanel value="1" header="Certificado Médico">
          <MedicalCertificateManager
            :pilot-id="selectedPilot.id"
            @certificates-updated="() => onLicensesUpdated()"
          />
        </TabPanel>
      </TabView>
      <template #footer>
        <Button label="Cerrar" @click="showPilotLicenseDialog = false" />
      </template>
    </Dialog>

    <!-- Aircraft Document Edit Dialog -->
    <Dialog
      v-model:visible="showAircraftDialog"
      modal
      :header="`Editar Documentos - ${selectedAircraft?.name}`"
      :style="{ width: '600px' }"
    >
      <div class="space-y-6">
        <form @submit.prevent="handleAircraftSubmit" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Estado de Registro</label>
              <Dropdown 
                v-model="aircraftForm.registration_status" 
                :options="registrationStatuses" 
                optionLabel="label" 
                optionValue="value"
                class="w-full" 
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Emisión del Registro</label>
              <Calendar v-model="aircraftForm.registration_issued_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Vencimiento del Registro</label>
              <Calendar v-model="aircraftForm.registration_expiry_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Vencimiento del Seguro</label>
              <Calendar v-model="aircraftForm.insurance_expiry_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
            </div>
          </div>
        </form>

        <!-- Aircraft Documents Section -->
        <div v-if="selectedAircraft" class="border-t pt-4">
          <h4 class="font-semibold mb-3">Documentos Adjuntos</h4>
          <DocumentUploader
            documentable-type="aeronave"
            :documentable-id="selectedAircraft.id"
            document-type=""
            :document-type-options="aircraftDocumentTypeOptions"
            require-document-type
            :initial-documents="aircraftDocuments"
            @documents-updated="onAircraftDocumentsUpdated"
          />
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-3">
          <Button label="Cancelar" severity="secondary" outlined @click="showAircraftDialog = false" />
          <Button label="Guardar Cambios" @click="handleAircraftSubmit" :loading="isAircraftSubmitting" />
        </div>
       </template>
     </Dialog>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { documentsApi, type Document } from '@/api/documents'
import { useToast } from 'primevue/usetoast'
import { format } from 'date-fns'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Toast from 'primevue/toast'
import LicenseManager from '@/components/pilots/LicenseManager.vue'
import MedicalCertificateManager from '@/components/pilots/MedicalCertificateManager.vue'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import type { Pilot, PilotMedicalCertificate } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'

const toast = useToast()
const queryClient = useQueryClient()

// Pilot license dialog state
const showPilotLicenseDialog = ref(false)
const selectedPilot = ref<Pilot | null>(null)

// Aircraft dialog state
const showAircraftDialog = ref(false)
const selectedAircraft = ref<Aircraft | null>(null)
const isAircraftSubmitting = ref(false)
const aircraftDocuments = ref<Document[]>([])

const aircraftForm = ref({
  registration_status: '',
  registration_issued_date: null as Date | null,
  registration_expiry_date: null as Date | null,
  insurance_expiry_date: null as Date | null,
})

const registrationStatuses = [
  { label: 'Activa', value: 'active' },
  { label: 'Pendiente', value: 'pending' },
  { label: 'Expirada', value: 'expired' },
  { label: 'Suspendida', value: 'suspended' },
]

const aircraftDocumentTypeOptions = [
  { label: 'Matrícula', value: 'registration' },
  { label: 'Seguro', value: 'insurance' },
  { label: 'Aeronavegabilidad', value: 'airworthiness' },
  { label: 'Mantenimiento', value: 'maintenance' },
  { label: 'Inspección', value: 'inspection' },
  { label: 'Otro', value: 'other' },
]

// Queries
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll({ with: 'licenses,medical_certificates' })
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const pilots = computed(() => pilotsQuery.data.value || [])
const aircraft = computed(() => aircraftQuery.data.value || [])

// Helper functions
function formatDate(dateString: string) {
  if (!dateString) return ''
  // Parse date avoiding timezone shift
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return format(d, 'MMM dd, yyyy')
}

function getDateClass(dateString: string) {
  if (!dateString) return 'text-slate-400'
  // Parse date avoiding timezone shift
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  const expiry = new Date(year, month - 1, day)
  const now = new Date()
  const daysUntil = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (daysUntil < 0) return 'text-red-600 font-semibold'
  if (daysUntil <= 30) return 'text-yellow-600 font-semibold'
  return 'text-green-600'
}

function getCertSeverity(cert: PilotMedicalCertificate) {
  // Parse date avoiding timezone shift
  const datePart = cert.expiry_date.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  const expiryDate = new Date(year, month - 1, day)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  expiryDate.setHours(0, 0, 0, 0)
  
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  if (daysUntilExpiry < 0) return 'danger'
  if (daysUntilExpiry <= 30) return 'warn'
  return 'success'
}

function getRegistrationSeverity(aircraft: Aircraft) {
  if (aircraft.registration_status === 'expired') return 'danger'
  if (aircraft.registration_status === 'suspended') return 'danger'
  if (aircraft.registration_status === 'pending') return 'warn'

  if (aircraft.registration_expiry_date) {
    // Parse date avoiding timezone shift
    const datePart = aircraft.registration_expiry_date.split('T')[0]
    const [year, month, day] = datePart.split('-').map(Number)
    const expiryDate = new Date(year, month - 1, day)
    const now = new Date()
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (daysUntilExpiry < 0) return 'danger'
    if (daysUntilExpiry <= 30) return 'warn'
  }

  return 'success'
}

// Pilot License Management - delegate to shared component
async function openPilotLicenseDialog(pilot: Pilot) {
  selectedPilot.value = pilot
  showPilotLicenseDialog.value = true
}

function onLicensesUpdated() {
  queryClient.invalidateQueries({ queryKey: ['pilots'] })
}

// Aircraft Document Management
async function openAircraftDialog(aircraft: Aircraft) {
  selectedAircraft.value = aircraft
  aircraftForm.value = {
    registration_status: aircraft.registration_status || 'active',
    registration_issued_date: aircraft.registration_issued_date ? new Date(aircraft.registration_issued_date) : null,
    registration_expiry_date: aircraft.registration_expiry_date ? new Date(aircraft.registration_expiry_date) : null,
    insurance_expiry_date: aircraft.insurance_expiry_date ? new Date(aircraft.insurance_expiry_date) : null,
  }
  showAircraftDialog.value = true
  await loadAircraftDocuments(aircraft.id)
}

async function loadAircraftDocuments(aircraftId: number) {
  try {
    const response = await documentsApi.getDocuments('aeronave', aircraftId)
    aircraftDocuments.value = response.data
  } catch (error) {
    console.error('Failed to load aircraft documents:', error)
    aircraftDocuments.value = []
  }
}

function onAircraftDocumentsUpdated(documents: Document[]) {
  aircraftDocuments.value = documents
}

async function handleAircraftSubmit() {
  if (!selectedAircraft.value) return

  isAircraftSubmitting.value = true

  try {
    const data = {
      registration_status: aircraftForm.value.registration_status,
      registration_issued_date: aircraftForm.value.registration_issued_date ? formatDateForApi(aircraftForm.value.registration_issued_date) : null,
      registration_expiry_date: aircraftForm.value.registration_expiry_date ? formatDateForApi(aircraftForm.value.registration_expiry_date) : null,
      insurance_expiry_date: aircraftForm.value.insurance_expiry_date ? formatDateForApi(aircraftForm.value.insurance_expiry_date) : null,
    }

    await aircraftApi.update(selectedAircraft.value.id, data)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Documentos de aeronave actualizados', life: 3000 })
    queryClient.invalidateQueries({ queryKey: ['aircraft'] })
    showAircraftDialog.value = false
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al actualizar la aeronave', life: 5000 })
  } finally {
    isAircraftSubmitting.value = false
  }
}

function formatDateForApi(date: Date) {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
</script>
