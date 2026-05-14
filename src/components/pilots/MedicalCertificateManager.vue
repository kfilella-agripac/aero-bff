<template>
  <div class="space-y-4">
    <!-- Header with Add Button -->
    <div class="flex justify-end">
      <Button
        label="Agregar Certificado Médico"
        icon="pi pi-plus"
        size="small"
        @click="openCreateCertDialog"
        :disabled="!!editingCert"
      />
    </div>

    <!-- Certificate Form -->
    <div v-if="showCertForm" class="bg-slate-50 p-4 rounded-lg space-y-4">
      <h4 class="font-semibold">{{ editingCert ? 'Editar Certificado' : 'Nuevo Certificado' }}</h4>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Emisión *</label>
          <Calendar v-model="certForm.issued_date" dateFormat="yy-mm-dd" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Fecha de Vencimiento *</label>
          <Calendar v-model="certForm.expiry_date" dateFormat="yy-mm-dd" class="w-full" />
        </div>
      </div>

      <div class="flex justify-end gap-2">
        <Button label="Cancelar" severity="secondary" outlined size="small" @click="closeCertForm" />
        <Button 
          :label="editingCert ? 'Actualizar' : 'Crear'" 
          size="small" 
          @click="handleCertSubmit" 
          :loading="isCertSubmitting"
        />
      </div>
    </div>

    <!-- Certificates List -->
    <DataTable :value="certificates" size="small" stripedRows>
      <Column field="issued_date" header="Fecha de Emisión">
        <template #body="{ data }">
          {{ formatDate(data.issued_date) }}
        </template>
      </Column>
      <Column field="expiry_date" header="Fecha de Vencimiento">
        <template #body="{ data }">
          {{ formatDate(data.expiry_date) }}
        </template>
      </Column>
      <Column header="Estado">
        <template #body="{ data }">
          <Tag :value="getCertStatus(data).label" :severity="getCertStatus(data).severity" />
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
            @click="openCertDocuments(data)"
            v-tooltip.top="'Gestionar Documentos'"
          />
        </template>
      </Column>
      <Column header="Acciones">
        <template #body="{ data }">
          <div class="flex gap-1">
            <Button icon="pi pi-pencil" text rounded size="small" severity="secondary" @click="openEditCertDialog(data)" />
            <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="confirmDeleteCert(data)" />
          </div>
        </template>
      </Column>
      <template #empty>
        <p class="text-center text-slate-500 py-4">No se encontraron certificados médicos. Agregue uno arriba.</p>
      </template>
    </DataTable>

    <!-- Certificate Documents Section -->
    <div v-if="selectedCertForDocuments" class="mt-4 border-t pt-4">
      <div class="flex items-center justify-between mb-3">
        <h4 class="font-semibold">Documentos de Certificado Médico (Vence: {{ formatDate(selectedCertForDocuments.expiry_date) }})</h4>
        <Button 
          label="Cerrar" 
          size="small" 
          severity="secondary" 
          outlined 
          @click="selectedCertForDocuments = null" 
        />
      </div>
      <DocumentUploader
        documentable-type="pilot_medical_certificate"
        :documentable-id="selectedCertForDocuments.id"
        document-type="medical_certificate"
        :initial-documents="certDocuments"
        @documents-updated="onCertDocumentsUpdated"
      />
    </div>

    <!-- Delete Confirmation -->
    <Dialog v-model:visible="showDeleteCertDialog" modal header="Eliminar Certificado" :style="{ width: '350px' }">
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-xl"></i>
        <p>¿Eliminar certificado médico con vencimiento <strong>{{ formatDate(deletingCert?.expiry_date || '') }}</strong>?</p>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" outlined @click="showDeleteCertDialog = false" />
        <Button label="Eliminar" severity="danger" @click="deleteCert" :loading="isDeletingCert" />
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
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import type { PilotMedicalCertificate } from '@/types/pilot'

interface Props {
  pilotId: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'certificates-updated'): void
}>()

const toast = useToast()

const certificates = ref<PilotMedicalCertificate[]>([])
const showCertForm = ref(false)
const showDeleteCertDialog = ref(false)
const editingCert = ref<PilotMedicalCertificate | null>(null)
const deletingCert = ref<PilotMedicalCertificate | null>(null)
const isCertSubmitting = ref(false)
const isDeletingCert = ref(false)

// Certificate documents
const selectedCertForDocuments = ref<PilotMedicalCertificate | null>(null)
const certDocuments = ref<Document[]>([])

const certForm = ref({
  issued_date: null as Date | null,
  expiry_date: null as Date | null,
})

// Load certificates on mount
loadCertificates(props.pilotId)

// Watch for pilotId changes
watch(() => props.pilotId, (newId) => {
  if (newId) {
    loadCertificates(newId)
  }
})

async function loadCertificates(pilotId: number) {
  try {
    const response = await pilotsApi.getMedicalCertificates(pilotId)
    certificates.value = response.data
  } catch (error) {
    console.error('Failed to load certificates:', error)
  }
}

function openCreateCertDialog() {
  editingCert.value = null
  certForm.value = {
    issued_date: null,
    expiry_date: null,
  }
  showCertForm.value = true
}

function openEditCertDialog(cert: PilotMedicalCertificate) {
  editingCert.value = cert
  
  const issuedDateStr = cert.issued_date
  const expiryDateStr = cert.expiry_date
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
  
  certForm.value = {
    issued_date: issuedDate,
    expiry_date: expiryDate,
  }
  showCertForm.value = true
}

function closeCertForm() {
  showCertForm.value = false
  editingCert.value = null
}

async function handleCertSubmit() {
  if (!certForm.value.issued_date || !certForm.value.expiry_date) {
    toast.add({ severity: 'warn', summary: 'Error', detail: 'Por favor complete todos los campos requeridos', life: 3000 })
    return
  }

  isCertSubmitting.value = true

  try {
    const data = {
      issued_date: formatDateForApi(certForm.value.issued_date),
      expiry_date: formatDateForApi(certForm.value.expiry_date),
    }

    if (editingCert.value) {
      await pilotsApi.updateMedicalCertificate(props.pilotId, editingCert.value.id, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Certificado actualizado', life: 3000 })
    } else {
      await pilotsApi.createMedicalCertificate(props.pilotId, data)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Certificado creado', life: 3000 })
    }

    await loadCertificates(props.pilotId)
    emit('certificates-updated')
    closeCertForm()
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || 'Error al guardar certificado'
    toast.add({ severity: 'error', summary: 'Error', detail: errorMessage, life: 5000 })
  } finally {
    isCertSubmitting.value = false
  }
}

function confirmDeleteCert(cert: PilotMedicalCertificate) {
  deletingCert.value = cert
  showDeleteCertDialog.value = true
}

async function deleteCert() {
  if (!deletingCert.value) return

  isDeletingCert.value = true

  try {
    await pilotsApi.deleteMedicalCertificate(props.pilotId, deletingCert.value.id)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Certificado eliminado', life: 3000 })
    await loadCertificates(props.pilotId)
    emit('certificates-updated')
    showDeleteCertDialog.value = false
    deletingCert.value = null
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al eliminar certificado', life: 5000 })
  } finally {
    isDeletingCert.value = false
  }
}

async function openCertDocuments(cert: PilotMedicalCertificate) {
  selectedCertForDocuments.value = cert
  await loadCertDocuments(cert.id)
}

async function loadCertDocuments(certId: number) {
  try {
    const response = await documentsApi.getDocuments('pilot_medical_certificate', certId)
    certDocuments.value = response.data
  } catch (error) {
    console.error('Failed to load certificate documents:', error)
    certDocuments.value = []
  }
}

function onCertDocumentsUpdated(documents: Document[]) {
  certDocuments.value = documents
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

function getCertStatus(cert: PilotMedicalCertificate) {
  const expiryDateStr = cert.expiry_date
  let expiry: Date
  
  if (typeof expiryDateStr === 'string') {
    const [year, month, day] = expiryDateStr.split('T')[0].split('-').map(Number)
    expiry = new Date(year, month - 1, day)
  } else {
    expiry = expiryDateStr
  }
  
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  expiry.setHours(0, 0, 0, 0)
  
  const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return { label: 'Expirado', severity: 'danger' }
  if (diffDays <= 30) return { label: 'Vence pronto', severity: 'warn' }
  return { label: 'Vigente', severity: 'success' }
}

defineExpose({
  loadCertificates,
})
</script>
