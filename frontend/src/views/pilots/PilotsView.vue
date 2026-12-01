<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Pilotos</h1>
        <p class="text-slate-600 mt-1">Administrar cuentas y documentos de pilotos</p>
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
        <Column header="Documentos">
          <template #body="{ data }">
            <div class="flex gap-1 flex-wrap items-center">
              <Tag
                v-for="license in data.licenses"
                :key="license.id"
                :value="license.aircraft_type.toUpperCase()"
                severity="info"
              />
              <span v-if="!data.licenses?.length" class="text-slate-400 text-sm">Sin habilitaciones</span>
              <Button
                v-if="!data.deleted_at"
                icon="pi pi-plus-circle"
                text
                rounded
                size="small"
                severity="info"
                @click="openLicenseDialog(data)"
                v-tooltip.top="'Gestionar Documentos'"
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

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Fecha de Inicio de Contrato
          </label>
          <Calendar
            v-model="formData.contract_start_date"
            class="w-full"
            dateFormat="yy-mm-dd"
            showIcon
            placeholder="Seleccionar fecha"
          />
          <small class="text-slate-500">Reinicia los ciclos de tacómetro mensual y anual</small>
        </div>

        <div>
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

    <!-- License & Medical Certificate Management Dialog -->
    <Dialog
      v-model:visible="showLicenseDialog"
      modal
      :header="`Gestionar Documentos - ${selectedPilotForLicenses?.name}`"
      :style="{ width: '850px' }"
    >
      <TabView v-if="selectedPilotForLicenses">
        <TabPanel value="0" header="Habilitaciones">
          <LicenseManager
            :pilot-id="selectedPilotForLicenses.id"
            @licenses-updated="() => onLicensesUpdated()"
          />
        </TabPanel>
        <TabPanel value="1" header="Certificado Médico">
          <MedicalCertificateManager
            :pilot-id="selectedPilotForLicenses.id"
            @certificates-updated="() => onLicensesUpdated()"
          />
        </TabPanel>
      </TabView>
      <template #footer>
        <Button label="Cerrar" @click="showLicenseDialog = false" />
      </template>
    </Dialog>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { useToast } from 'primevue/usetoast'
import { format } from 'date-fns'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import Toast from 'primevue/toast'
import LicenseManager from '@/components/pilots/LicenseManager.vue'
import MedicalCertificateManager from '@/components/pilots/MedicalCertificateManager.vue'
import type { Pilot } from '@/types/pilot'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const showLicenseDialog = ref(false)
const editingPilot = ref<Pilot | null>(null)
const deletingPilot = ref<Pilot | null>(null)
const selectedPilotForLicenses = ref<Pilot | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  email: '',
  password: '',
  contract_start_date: null as Date | null,
})

const errors = ref<Record<string, string>>({})

const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const pilots = computed(() => pilotsQuery.data.value || [])

function openCreateDialog() {
  editingPilot.value = null
  formData.value = { 
    name: '', 
    email: '', 
    password: '',
    contract_start_date: null
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(pilot: Pilot) {
  editingPilot.value = pilot
  
  let startDate: Date | null = null
  if (pilot.contract_start_date) {
    const [year, month, day] = pilot.contract_start_date.split('-').map(Number)
    startDate = new Date(year, month - 1, day)
  }

  formData.value = { 
    name: pilot.name, 
    email: pilot.user?.email || '', 
    password: '',
    contract_start_date: startDate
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

  if (!formData.value.email.trim()) {
    errors.value.email = 'El correo es requerido'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    errors.value.email = 'El formato del correo es inválido'
  }

  if (!editingPilot.value && !formData.value.password) {
    errors.value.password = 'La contraseña es requerida'
  } else if (formData.value.password && formData.value.password.length < 6) {
    errors.value.password = 'La contraseña debe tener al menos 6 caracteres'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    const formattedDate = formData.value.contract_start_date 
      ? format(formData.value.contract_start_date, 'yyyy-MM-dd')
      : null

    if (editingPilot.value) {
      const updateData: any = { 
        name: formData.value.name,
        contract_start_date: formattedDate
      }
      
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
      const createData = {
        ...formData.value,
        contract_start_date: formattedDate
      }
      await pilotsApi.create(createData)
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

// License management - delegate to shared component
async function openLicenseDialog(pilot: Pilot) {
  selectedPilotForLicenses.value = pilot
  showLicenseDialog.value = true
}

function onLicensesUpdated() {
  queryClient.invalidateQueries({ queryKey: ['pilots'] })
}
</script>
