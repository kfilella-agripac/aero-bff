<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Pilotos</h1>
        <p class="text-slate-600 mt-1">Administrar cuentas y licencias de pilotos</p>
      </div>
      <Button
        label="Agregar Piloto"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="pilots"
        :loading="pilotsQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
      <Column field="name" header="Nombre" sortable />
        <Column field="user.email" header="Correo" />
        <Column header="Estado">
          <template #body="{ data }">
            <Tag
              :value="data.deleted_at ? 'Inactivo' : 'Activo'"
              :severity="data.deleted_at ? 'danger' : 'success'"
            />
          </template>
        </Column>
        <Column header="Licencias">
          <template #body="{ data }">
            <div class="flex gap-1 flex-wrap items-center">
              <Tag
                v-for="license in data.licenses"
                :key="license.id"
                :value="license.aircraft_type"
                :severity="getLicenseSeverity(license)"
              />
              <span v-if="!data.licenses?.length" class="text-slate-400 text-sm">Sin licencias</span>
              <Button
                v-if="!data.deleted_at"
                icon="pi pi-plus-circle"
                text
                rounded
                size="small"
                severity="info"
                @click="openLicenseDialog(data)"
                v-tooltip.top="'Manage Licenses'"
                class="ml-2"
              />
            </div>
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex gap-2">
              <Button
                icon="pi pi-pencil"
                text
                rounded
                severity="secondary"
                @click="openEditDialog(data)"
                :disabled="!!data.deleted_at"
                v-tooltip.top="'Editar'"
              />
              <Button
                v-if="data.deleted_at"
                icon="pi pi-refresh"
                text
                rounded
                severity="info"
                @click="restorePilot(data)"
                v-tooltip.top="'Reactivar'"
              />
              <Button
                v-else
                icon="pi pi-trash"
                text
                rounded
                severity="danger"
                @click="confirmDeletePilot(data)"
                v-tooltip.top="'Desactivar'"
              />
            </div>
          </template>
        </Column>

        <template #empty>
          <div class="text-center py-12">
            <i class="pi pi-users text-6xl text-slate-300 mb-4 block"></i>
            <p class="text-slate-500 font-medium">No pilots found</p>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Create/Edit Dialog -->
    <Dialog
      v-model:visible="showDialog"
      modal
      :header="editingPilot ? 'Editar Piloto' : 'Agregar Nuevo Piloto'"
      :style="{ width: '450px' }"
    >
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Nombre <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="formData.name"
            class="w-full"
            placeholder="Ingrese nombre del piloto"
            :invalid="!!errors.name"
          />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>

        <div v-if="!editingPilot">
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Correo <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="formData.email"
            type="email"
            class="w-full"
            placeholder="correo@ejemplo.com"
            :invalid="!!errors.email"
          />
          <small v-if="errors.email" class="text-red-500">{{ errors.email }}</small>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            {{ editingPilot ? 'Nueva Contraseña (dejar en blanco para mantener actual)' : 'Contraseña' }}
            <span v-if="!editingPilot" class="text-red-500">*</span>
          </label>
          <InputText
            v-model="formData.password"
            type="password"
            class="w-full"
            placeholder="Enter password"
            :invalid="!!errors.password"
          />
          <small v-if="errors.password" class="text-red-500">{{ errors.password }}</small>
        </div>
      </form>

      <template #footer>
        <div class="flex justify-end gap-3">
          <Button
            label="Cancelar"
            severity="secondary"
            outlined
            @click="closeDialog"
            :disabled="isSubmitting"
          />
          <Button
            :label="editingPilot ? 'Guardar Cambios' : 'Crear Piloto'"
            icon="pi pi-check"
            @click="handleSubmit"
            :loading="isSubmitting"
          />
        </div>
      </template>
    </Dialog>

    <!-- Delete Confirmation Dialog -->
    <Dialog
      v-model:visible="showDeleteDialog"
      modal
      header="Desactivar Piloto"
      :style="{ width: '400px' }"
    >
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-2xl"></i>
        <p>¿Está seguro que desea desactivar a <strong>{{ deletingPilot?.name }}</strong>?</p>
      </div>
      <p class="text-sm text-slate-600">El piloto será marcado como inactivo pero puede ser reactivado después.</p>

      <template #footer>
        <div class="flex justify-end gap-3">
          <Button
            label="Cancelar"
            severity="secondary"
            outlined
            @click="showDeleteDialog = false"
          />
          <Button
            label="Desactivar"
            severity="danger"
            icon="pi pi-trash"
            @click="deletePilot"
            :loading="isDeleting"
          />
        </div>
      </template>
    </Dialog>

    <!-- License Management Dialog -->
    <Dialog
      v-model:visible="showLicenseDialog"
      modal
      :header="`Manage Licenses - ${selectedPilotForLicenses?.name}`"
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
        <Button label="Cerrar" @click="showLicenseDialog = false" />
      </template>
    </Dialog>

    <!-- Delete License Confirmation -->
    <Dialog v-model:visible="showDeleteLicenseDialog" modal header="Eliminar Licencia" :style="{ width: '350px' }">
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-xl"></i>
        <p>¿Eliminar licencia <strong>{{ deletingLicense?.license_number }}</strong>?</p>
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
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Toast from 'primevue/toast'
import type { Pilot, PilotLicense } from '@/types/pilot'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const showLicenseDialog = ref(false)
const showLicenseForm = ref(false)
const showDeleteLicenseDialog = ref(false)
const editingPilot = ref<Pilot | null>(null)
const deletingPilot = ref<Pilot | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  email: '',
  password: '',
})

const errors = ref<Record<string, string>>({})

const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
})

const pilots = computed(() => pilotsQuery.data.value || [])

// Reset editingLicense when license dialog closes
watch(showLicenseDialog, (newValue) => {
  if (!newValue) {
    editingLicense.value = null
    showLicenseForm.value = false
  }
})

function getLicenseSeverity(license: any) {
  if (!license.status || license.status !== 'active') return 'danger'
  if (license.expiry_date) {
    // Parse date avoiding timezone shift
    const datePart = license.expiry_date.split('T')[0]
    const [year, month, day] = datePart.split('-').map(Number)
    const expiry = new Date(year, month - 1, day)
    const now = new Date()
    const daysUntil = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    if (daysUntil < 0) return 'danger'
    if (daysUntil <= 30) return 'warn'
  }
  return 'success'
}

function openCreateDialog() {
  editingPilot.value = null
  formData.value = { name: '', email: '', password: '' }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(pilot: Pilot) {
  editingPilot.value = pilot
  formData.value = { 
    name: pilot.name, 
    email: pilot.user?.email || '', 
    password: '' 
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
  editingPilot.value = null
}

async function handleSubmit() {
  errors.value = {}
  
  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }

  if (!editingPilot.value) {
    if (!formData.value.email.trim()) {
      errors.value.email = 'El correo es requerido'
    }
    if (!formData.value.password) {
      errors.value.password = 'La contraseña es requerida'
    } else if (formData.value.password.length < 6) {
      errors.value.password = 'La contraseña debe tener al menos 6 caracteres'
    }
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    if (editingPilot.value) {
      const updateData: any = { name: formData.value.name }
      
      // Add email if provided
      if (formData.value.email.trim()) {
        updateData.email = formData.value.email
      }
      
      // Add password if provided
      if (formData.value.password) {
        updateData.password = formData.value.password
      }
      
      await pilotsApi.update(editingPilot.value.id, updateData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Piloto actualizado exitosamente',
        life: 3000,
      })
    } else {
      await pilotsApi.create(formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Piloto creado exitosamente',
        life: 3000,
      })
    }
    
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
    closeDialog()
  } catch (error: any) {
    const message = error.response?.data?.message || 
                   error.response?.data?.error ||
                   'An error occurred'
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 5000,
    })
  } finally {
    isSubmitting.value = false
  }
}

function confirmDeletePilot(pilot: Pilot) {
  deletingPilot.value = pilot
  showDeleteDialog.value = true
}

async function deletePilot() {
  if (!deletingPilot.value) return

  isDeleting.value = true

  try {
    await pilotsApi.delete(deletingPilot.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Piloto desactivado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
    showDeleteDialog.value = false
    deletingPilot.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al desactivar piloto',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}

async function restorePilot(pilot: Pilot) {
  try {
    await pilotsApi.restore(pilot.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Piloto reactivado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al reactivar piloto',
      life: 5000,
    })
  }
}

// License management
const selectedPilotForLicenses = ref<Pilot | null>(null)
const pilotLicenses = ref<PilotLicense[]>([])
const editingLicense = ref<PilotLicense | null>(null)
const deletingLicense = ref<PilotLicense | null>(null)
const isLicenseSubmitting = ref(false)
const isDeletingLicense = ref(false)

const aircraftTypes = [
  { label: 'Cessna', value: 'cessna' },
  { label: 'Thrush', value: 'thrush' },
]

const licenseStatuses = [
  { label: 'Active', value: 'active' },
  { label: 'Expired', value: 'expired' },
  { label: 'Suspended', value: 'suspended' },
]

const licenseForm = ref({
  license_number: '',
  aircraft_type: '',
  aircraft_model: '',
  issued_date: null as Date | null,
  expiry_date: null as Date | null,
  status: 'active',
})

async function openLicenseDialog(pilot: Pilot) {
  selectedPilotForLicenses.value = pilot
  showLicenseDialog.value = true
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
  if (!selectedPilotForLicenses.value) return
  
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
      await pilotsApi.updateLicense(selectedPilotForLicenses.value.id, editingLicense.value.id, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Licencia actualizada', life: 3000 })
    } else {
      await pilotsApi.createLicense(selectedPilotForLicenses.value.id, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Licencia creada', life: 3000 })
    }

    await loadLicenses(selectedPilotForLicenses.value.id)
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
    closeLicenseForm()
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || 
                         error.response?.data?.error ||
                         JSON.stringify(error.response?.data?.errors) ||
                         'Error al guardar licencia'
    toast.add({ severity: 'error', summary: 'Error', detail: errorMessage, life: 5000 })
  } finally {
    isLicenseSubmitting.value = false
  }
}

function confirmDeleteLicense(license: PilotLicense) {
  deletingLicense.value = license
  showDeleteLicenseDialog.value = true
}

async function deleteLicense() {
  if (!deletingLicense.value || !selectedPilotForLicenses.value) return

  isDeletingLicense.value = true

  try {
    await pilotsApi.deleteLicense(selectedPilotForLicenses.value.id, deletingLicense.value.id)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Licencia eliminada', life: 3000 })
    await loadLicenses(selectedPilotForLicenses.value.id)
    queryClient.invalidateQueries({ queryKey: ['pilots'] })
    showDeleteLicenseDialog.value = false
    deletingLicense.value = null
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al eliminar licencia', life: 5000 })
  } finally {
    isDeletingLicense.value = false
  }
}

function formatDate(date: string) {
  if (!date) return ''
  // Parse date avoiding timezone shift
  const datePart = date.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return d.toLocaleDateString()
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
