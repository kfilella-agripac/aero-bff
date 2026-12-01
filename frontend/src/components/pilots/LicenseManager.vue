<template>
  <div class="space-y-4">
    <!-- Header with Add Button -->
    <div class="flex justify-end">
      <Button
        label="Agregar Habilitación"
        icon="pi pi-plus"
        size="small"
        @click="openCreateLicenseDialog"
        :disabled="!!editingLicense"
      />
    </div>

    <!-- License Form -->
    <div v-if="showLicenseForm" class="bg-slate-50 p-4 rounded-lg space-y-4">
      <h4 class="font-semibold">{{ editingLicense ? 'Editar Habilitación' : 'Nueva Habilitación' }}</h4>
      
      <div class="grid grid-cols-2 gap-4">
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
          <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Emisión *</label>
          <Calendar v-model="licenseForm.issued_date" dateFormat="yy-mm-dd" class="w-full" />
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
    <DataTable :value="licenses" size="small" stripedRows>
      <Column field="aircraft_type" header="Tipo de Aeronave">
        <template #body="{ data }">
          <Tag :value="data.aircraft_type.toUpperCase()" severity="info" />
        </template>
      </Column>
      <Column field="issued_date" header="Fecha de Emisión">
        <template #body="{ data }">
          {{ formatDate(data.issued_date) }}
        </template>
      </Column>
      <Column header="Documentos">
        <template #body="{ data }">
          <Button 
            icon="pi pi-folder" 
            text 
            rounded 
            size="small" 
            severity="secondary" 
            @click="openLicenseDocuments(data)"
            v-tooltip.top="'Gestionar Documentos'"
          />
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
        <p class="text-center text-slate-500 py-4">No se encontraron habilitaciones. Agregue una arriba.</p>
      </template>
    </DataTable>

    <!-- License Documents Section -->
    <div v-if="selectedLicenseForDocuments" class="mt-4 border-t pt-4">
      <div class="flex items-center justify-between mb-3">
        <h4 class="font-semibold">Documentos de Habilitación ({{ selectedLicenseForDocuments.aircraft_type.toUpperCase() }})</h4>
        <Button 
          label="Cerrar" 
          size="small" 
          severity="secondary" 
          outlined 
          @click="selectedLicenseForDocuments = null" 
        />
      </div>
      <DocumentUploader
        documentable-type="pilot_license"
        :documentable-id="selectedLicenseForDocuments.id"
        document-type="license"
        :initial-documents="licenseDocuments"
        @documents-updated="onLicenseDocumentsUpdated"
      />
    </div>

    <!-- Delete Confirmation -->
    <Dialog v-model:visible="showDeleteLicenseDialog" modal header="Eliminar Habilitación" :style="{ width: '350px' }">
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-xl"></i>
        <p>¿Eliminar habilitación de tipo <strong>{{ deletingLicense?.aircraft_type.toUpperCase() }}</strong>?</p>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" outlined @click="showDeleteLicenseDialog = false" />
        <Button label="Eliminar" severity="danger" @click="deleteLicense" :loading="isDeletingLicense" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { pilotsApi } from '@/api/pilots'
import { documentsApi, type Document } from '@/api/documents'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import type { PilotLicense } from '@/types/pilot'

interface Props {
  pilotId: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'licenses-updated'): void
}>()

const toast = useToast()

const licenses = ref<PilotLicense[]>([])
const showLicenseForm = ref(false)
const showDeleteLicenseDialog = ref(false)
const editingLicense = ref<PilotLicense | null>(null)
const deletingLicense = ref<PilotLicense | null>(null)
const isLicenseSubmitting = ref(false)
const isDeletingLicense = ref(false)

// License documents
const selectedLicenseForDocuments = ref<PilotLicense | null>(null)
const licenseDocuments = ref<Document[]>([])

const licenseForm = ref({
  aircraft_type: '',
  issued_date: null as Date | null,
})

const aircraftTypes = [
  { label: 'Cessna', value: 'cessna' },
  { label: 'Thrush', value: 'thrush' },
]

// Load licenses on mount
loadLicenses(props.pilotId)

// Watch for pilotId changes
watch(() => props.pilotId, (newId) => {
  if (newId) {
    loadLicenses(newId)
  }
})

async function loadLicenses(pilotId: number) {
  try {
    const response = await pilotsApi.getLicenses(pilotId)
    licenses.value = response.data
  } catch (error) {
    console.error('Failed to load licenses:', error)
  }
}

function openCreateLicenseDialog() {
  editingLicense.value = null
  licenseForm.value = {
    aircraft_type: '',
    issued_date: null,
  }
  showLicenseForm.value = true
}

function openEditLicenseDialog(license: PilotLicense) {
  editingLicense.value = license
  const issuedDateStr = license.issued_date
  let issuedDate: Date
  
  if (typeof issuedDateStr === 'string') {
    const [year, month, day] = issuedDateStr.split('T')[0].split('-').map(Number)
    issuedDate = new Date(year, month - 1, day)
  } else {
    issuedDate = issuedDateStr
  }
  
  licenseForm.value = {
    aircraft_type: license.aircraft_type,
    issued_date: issuedDate,
  }
  showLicenseForm.value = true
}

function closeLicenseForm() {
  showLicenseForm.value = false
  editingLicense.value = null
}

async function handleLicenseSubmit() {
  if (!licenseForm.value.aircraft_type || !licenseForm.value.issued_date) {
    toast.add({ severity: 'warn', summary: 'Error', detail: 'Por favor complete todos los campos requeridos', life: 3000 })
    return
  }

  isLicenseSubmitting.value = true

  try {
    const data = {
      aircraft_type: licenseForm.value.aircraft_type,
      issued_date: formatDateForApi(licenseForm.value.issued_date),
    }

    if (editingLicense.value) {
      await pilotsApi.updateLicense(props.pilotId, editingLicense.value.id, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Habilitación actualizada', life: 3000 })
    } else {
      await pilotsApi.createLicense(props.pilotId, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Habilitación creada', life: 3000 })
    }

    await loadLicenses(props.pilotId)
    emit('licenses-updated')
    closeLicenseForm()
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || 
                         error.response?.data?.error ||
                         JSON.stringify(error.response?.data?.errors) ||
                         'Error al guardar habilitación'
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
  if (!deletingLicense.value) return

  isDeletingLicense.value = true

  try {
    await pilotsApi.deleteLicense(props.pilotId, deletingLicense.value.id)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Habilitación eliminada', life: 3000 })
    await loadLicenses(props.pilotId)
    emit('licenses-updated')
    showDeleteLicenseDialog.value = false
    deletingLicense.value = null
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al eliminar habilitación', life: 5000 })
  } finally {
    isDeletingLicense.value = false
  }
}

async function openLicenseDocuments(license: PilotLicense) {
  selectedLicenseForDocuments.value = license
  await loadLicenseDocuments(license.id)
}

async function loadLicenseDocuments(licenseId: number) {
  try {
    const response = await documentsApi.getDocuments('pilot_license', licenseId)
    licenseDocuments.value = response.data
  } catch (error) {
    console.error('Failed to load license documents:', error)
    licenseDocuments.value = []
  }
}

function onLicenseDocumentsUpdated(documents: Document[]) {
  licenseDocuments.value = documents
}

function formatDate(date: string) {
  if (!date) return ''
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

defineExpose({
  loadLicenses,
})
</script>
