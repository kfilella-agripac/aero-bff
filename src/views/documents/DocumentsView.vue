<template>
  <div class="p-6">
    <h1 class="text-3xl font-bold mb-6">Verificación de Documentos</h1>

    <TabView>
      <!-- Pilot Licenses Tab -->
      <TabPanel header="Licencias de Pilotos">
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
              <Column header="Licencias">
                <template #body="{ data }">
                  <div class="flex gap-1 flex-wrap">
                    <Tag
                      v-for="license in data.licenses"
                      :key="license.id"
                      :value="license.aircraft_type"
                      :severity="getLicenseSeverity(license)"
                    />
                    <span v-if="!data.licenses?.length" class="text-slate-400 text-sm">Sin licencias</span>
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
      <TabPanel header="Documentos de Aeronaves">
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

    <!-- Pilot License Management Dialog -->
    <Dialog
      v-model:visible="showPilotLicenseDialog"
      modal
      :header="`Manage Licenses - ${selectedPilot?.name}`"
      :style="{ width: '700px' }"
    >
      <div class="space-y-4">
        <div class="flex justify-end">
          <Button
            label="Agregar Licencia"
            icon="pi pi-plus"
            size="small"
            @click="openCreateLicenseDialog"
            :disabled="!!editingLicense"
          />
        </div>

        <!-- License Form -->
        <div v-if="showLicenseForm" class="bg-slate-50 p-4 rounded-lg space-y-4">
          <h4 class="font-semibold">{{ editingLicense ? 'Editar Licencia' : 'Nueva Licencia' }}</h4>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Número de Licencia *</label>
              <InputText v-model="licenseForm.license_number" class="w-full" placeholder="LIC-001-2024" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Tipo de Aeronave *</label>
              <Dropdown 
                v-model="licenseForm.aircraft_type" 
                :options="aircraftTypes" 
                optionLabel="label" 
                optionValue="value"
                placeholder="Seleccionar tipo"
                class="w-full" 
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Modelo de Aeronave</label>
              <InputText v-model="licenseForm.aircraft_model" class="w-full" placeholder="ej., Cessna 206" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Estado</label>
              <Dropdown 
                v-model="licenseForm.status" 
                :options="licenseStatuses" 
                optionLabel="label" 
                optionValue="value"
                placeholder="Seleccionar estado"
                class="w-full" 
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Emisión *</label>
              <Calendar v-model="licenseForm.issued_date" dateFormat="yy-mm-dd" class="w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Vencimiento *</label>
              <Calendar v-model="licenseForm.expiry_date" dateFormat="yy-mm-dd" class="w-full" />
            </div>
          </div>

          <div class="flex justify-end gap-2">
            <Button label="Cancelar" severity="secondary" outlined size="small" @click="closeLicenseForm" />
            <Button 
              :label="editingLicense ? 'Actualizar' : 'Crear'" 
              size="small" 
              @click="handleLicenseSubmit" 
              :loading="isLicenseSubmitting"
            />
          </div>
        </div>

        <!-- Licenses List -->
        <DataTable :value="pilotLicenses" size="small" stripedRows>
          <Column field="license_number" header="# Licencia" />
          <Column field="aircraft_type" header="Tipo">
            <template #body="{ data }">
              <Tag :value="data.aircraft_type" :severity="getLicenseSeverity(data)" />
            </template>
          </Column>
          <Column field="aircraft_model" header="Modelo" />
          <Column field="expiry_date" header="Expira">
            <template #body="{ data }">
              {{ formatDate(data.expiry_date) }}
            </template>
          </Column>
          <Column field="status" header="Estado">
            <template #body="{ data }">
              <Tag :value="data.status" :severity="data.status === 'active' ? 'success' : 'danger'" />
            </template>
          </Column>
          <Column header="Acciones">
            <template #body="{ data }">
              <div class="flex gap-1">
                <Button icon="pi pi-pencil" text rounded size="small" severity="secondary" @click="openEditLicenseDialog(data)" />
                <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="confirmDeleteLicense(data)" />
              </div>
            </template>
          </Column>
          <template #empty>
            <p class="text-center text-slate-500 py-4">No se encontraron licencias. Agregue una arriba.</p>
          </template>
        </DataTable>
      </div>

      <template #footer>
        <Button label="Cerrar" @click="showPilotLicenseDialog = false" />
      </template>
    </Dialog>

    <!-- Aircraft Document Edit Dialog -->
    <Dialog
      v-model:visible="showAircraftDialog"
      modal
      :header="`Editar Documentos - ${selectedAircraft?.name}`"
      :style="{ width: '500px' }"
    >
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

      <template #footer>
        <div class="flex justify-end gap-3">
          <Button label="Cancelar" severity="secondary" outlined @click="showAircraftDialog = false" />
          <Button label="Guardar Cambios" @click="handleAircraftSubmit" :loading="isAircraftSubmitting" />
        </div>
      </template>
    </Dialog>

    <!-- Delete License Confirmation -->
    <Dialog v-model:visible="showDeleteLicenseDialog" modal header="Eliminar Licencia" :style="{ width: '350px' }">
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-xl"></i>
        <p>Eliminar licencia <strong>{{ deletingLicense?.license_number }}</strong>?</p>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" outlined @click="showDeleteLicenseDialog = false" />
        <Button label="Eliminar" severity="danger" @click="deleteLicense" :loading="isDeletingLicense" />
      </template>
    </Dialog>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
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
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Toast from 'primevue/toast'
import type { Pilot, PilotLicense } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'

const toast = useToast()
const queryClient = useQueryClient()

// Pilot license dialog state
const showPilotLicenseDialog = ref(false)
const showLicenseForm = ref(false)
const showDeleteLicenseDialog = ref(false)
const selectedPilot = ref<Pilot | null>(null)
const pilotLicenses = ref<PilotLicense[]>([])
const editingLicense = ref<PilotLicense | null>(null)
const deletingLicense = ref<PilotLicense | null>(null)
const isLicenseSubmitting = ref(false)
const isDeletingLicense = ref(false)

const licenseForm = ref({
  license_number: '',
  aircraft_type: '',
  aircraft_model: '',
  issued_date: null as Date | null,
  expiry_date: null as Date | null,
  status: 'active',
})

// Aircraft dialog state
const showAircraftDialog = ref(false)
const selectedAircraft = ref<Aircraft | null>(null)
const isAircraftSubmitting = ref(false)

const aircraftForm = ref({
  registration_status: '',
  registration_issued_date: null as Date | null,
  registration_expiry_date: null as Date | null,
  insurance_expiry_date: null as Date | null,
})

// Create dialogs state
const showCreatePilotDialog = ref(false)
const showCreateAircraftDialog = ref(false)
const isCreatingPilot = ref(false)
const isCreatingAircraft = ref(false)

const newPilotForm = ref({
  name: '',
  email: '',
  password: '',
})

const newAircraftForm = ref({
  name: '',
  model: '',
  aircraft_type: '',
  registration: '',
  registration_status: 'active',
  fuel_cap: '',
})

// Options
const aircraftTypes = [
  { label: 'Cessna', value: 'cessna' },
  { label: 'Thrush', value: 'thrush' },
]

const licenseStatuses = [
  { label: 'Active', value: 'active' },
  { label: 'Expired', value: 'expired' },
  { label: 'Suspended', value: 'suspended' },
]

const registrationStatuses = [
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Expired', value: 'expired' },
  { label: 'Suspended', value: 'suspended' },
]

// Queries
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
})

const pilots = computed(() => pilotsQuery.data.value || [])
const aircraft = computed(() => aircraftQuery.data.value || [])

// Reset editingLicense when license dialog closes
watch(showPilotLicenseDialog, (newValue) => {
  if (!newValue) {
    editingLicense.value = null
    showLicenseForm.value = false
  }
})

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

function getLicenseSeverity(license: PilotLicense) {
  if (license.status !== 'active') return 'danger'
  // Parse date avoiding timezone shift
  const datePart = license.expiry_date.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  const expiryDate = new Date(year, month - 1, day)
  const now = new Date()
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

// Pilot License Management
async function openPilotLicenseDialog(pilot: Pilot) {
  selectedPilot.value = pilot
  showPilotLicenseDialog.value = true
  showLicenseForm.value = false
  await loadLicenses(pilot.id)
}

async function loadLicenses(pilotId: number) {
  try {
    const response = await pilotsApi.getLicenses(pilotId)
    pilotLicenses.value = response.data
  } catch (error) {
    console.error('Failed to load licenses:', error)
  }
}

function openCreateLicenseDialog() {
  editingLicense.value = null
  licenseForm.value = {
    license_number: '',
    aircraft_type: '',
    aircraft_model: '',
    issued_date: null,
    expiry_date: null,
    status: 'active',
  }
  showLicenseForm.value = true
}

function openEditLicenseDialog(license: PilotLicense) {
  editingLicense.value = license
  // Parse date avoiding timezone shift
  const issuedDateStr = license.issued_date
  const expiryDateStr = license.expiry_date
  let issuedDate: Date
  let expiryDate: Date
  
  if (typeof issuedDateStr === 'string') {
    const [year, month, day] = issuedDateStr.split('T')[0].split('-').map(Number)
    issuedDate = new Date(year, month - 1, day)
  } else {
    issuedDate = issuedDateStr
  }
  
  if (typeof expiryDateStr === 'string') {
    const [year, month, day] = expiryDateStr.split('T')[0].split('-').map(Number)
    expiryDate = new Date(year, month - 1, day)
  } else {
    expiryDate = expiryDateStr
  }
  
  licenseForm.value = {
    license_number: license.license_number,
    aircraft_type: license.aircraft_type,
    aircraft_model: license.aircraft_model || '',
    issued_date: issuedDate,
    expiry_date: expiryDate,
    status: license.status,
  }
  showLicenseForm.value = true
}

function closeLicenseForm() {
  showLicenseForm.value = false
  editingLicense.value = null
}

async function handleLicenseSubmit() {
  if (!selectedPilot.value) return
  
  if (!licenseForm.value.license_number || !licenseForm.value.aircraft_type ||
      !licenseForm.value.issued_date || !licenseForm.value.expiry_date) {
    toast.add({ severity: 'warn', summary: 'Error', detail: 'Por favor complete todos los campos requeridos', life: 3000 })
    return
  }

  isLicenseSubmitting.value = true

  try {
    const data = {
      license_number: licenseForm.value.license_number,
      aircraft_type: licenseForm.value.aircraft_type,
      aircraft_model: licenseForm.value.aircraft_model || null,
      issued_date: formatDateForApi(licenseForm.value.issued_date),
      expiry_date: formatDateForApi(licenseForm.value.expiry_date),
      status: licenseForm.value.status,
    }

    if (editingLicense.value) {
      await pilotsApi.updateLicense(selectedPilot.value.id, editingLicense.value.id, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Licencia actualizada', life: 3000 })
    } else {
      await pilotsApi.createLicense(selectedPilot.value.id, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Licencia creada', life: 3000 })
    }

    await loadLicenses(selectedPilot.value.id)
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
    closeLicenseForm()
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al guardar la licencia', life: 5000 })
  } finally {
    isLicenseSubmitting.value = false
  }
}

function confirmDeleteLicense(license: PilotLicense) {
  deletingLicense.value = license
  showDeleteLicenseDialog.value = true
}

async function deleteLicense() {
  if (!deletingLicense.value || !selectedPilot.value) return

  isDeletingLicense.value = true

  try {
    await pilotsApi.deleteLicense(selectedPilot.value.id, deletingLicense.value.id)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Licencia eliminada', life: 3000 })
    await loadLicenses(selectedPilot.value.id)
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
    showDeleteLicenseDialog.value = false
    deletingLicense.value = null
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al eliminar la licencia', life: 5000 })
  } finally {
    isDeletingLicense.value = false
  }
}

// Aircraft Document Management
function openAircraftDialog(aircraft: Aircraft) {
  selectedAircraft.value = aircraft
  aircraftForm.value = {
    registration_status: aircraft.registration_status || 'active',
    registration_issued_date: aircraft.registration_issued_date ? new Date(aircraft.registration_issued_date) : null,
    registration_expiry_date: aircraft.registration_expiry_date ? new Date(aircraft.registration_expiry_date) : null,
    insurance_expiry_date: aircraft.insurance_expiry_date ? new Date(aircraft.insurance_expiry_date) : null,
  }
  showAircraftDialog.value = true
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
