<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Fincas</h1>
        <p class="text-slate-600 mt-1">Administrar fincas y propiedades de clientes</p>
      </div>
      <Button
        label="Agregar Finca"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="fincas"
        :loading="fincasQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="sap_code" header="Código SAP" sortable />
        <Column field="cliente.name" header="Cliente" sortable />
        <Column field="location_name" header="Ubicación" sortable />
        <Column field="has" header="Hectáreas" sortable>
          <template #body="{ data }">
            {{ data.has }} has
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
                v-tooltip.top="'Editar'"
              />
              <Button
                icon="pi pi-trash"
                text
                rounded
                severity="danger"
                @click="confirmDeleteFinca(data)"
                v-tooltip.top="'Eliminar'"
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
      :header="editingFinca ? 'Editar Finca' : 'Agregar Nueva Finca'"
      :style="{ width: '500px' }"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Nombre <span class="text-red-500">*</span>
            </label>
            <InputText
              v-model="formData.name"
              class="w-full"
              placeholder="Ingrese nombre de la finca"
              :invalid="!!errors.name"
            />
            <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
          </div>

          <div class="col-span-2">
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Cliente <span class="text-red-500">*</span>
            </label>
            <Dropdown
              v-model="formData.cliente_id"
              :options="clientes"
              optionLabel="name"
              optionValue="id"
              placeholder="Seleccione un cliente"
              class="w-full"
              :loading="clientesQuery.isLoading.value"
              :invalid="!!errors.cliente_id"
              filter
            />
            <small v-if="errors.cliente_id" class="text-red-500">{{ errors.cliente_id }}</small>
          </div>

          <div class="col-span-2">
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Nombre de Ubicación <span class="text-red-500">*</span>
            </label>
            <InputText
              v-model="formData.location_name"
              class="w-full"
              placeholder="Ej: Sector Norte, Km 12, etc."
              :invalid="!!errors.location_name"
            />
            <small v-if="errors.location_name" class="text-red-500">{{ errors.location_name }}</small>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Latitud <span class="text-red-500">*</span>
            </label>
            <InputNumber
              v-model="formData.latitude"
              class="w-full"
              mode="decimal"
              :minFractionDigits="6"
              :maxFractionDigits="8"
              :min="-90"
              :max="90"
              placeholder="0.000000"
              :invalid="!!errors.latitude"
            />
            <small v-if="errors.latitude" class="text-red-500">{{ errors.latitude }}</small>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Longitud <span class="text-red-500">*</span>
            </label>
            <InputNumber
              v-model="formData.longitude"
              class="w-full"
              mode="decimal"
              :minFractionDigits="6"
              :maxFractionDigits="8"
              :min="-180"
              :max="180"
              placeholder="0.000000"
              :invalid="!!errors.longitude"
            />
            <small v-if="errors.longitude" class="text-red-500">{{ errors.longitude }}</small>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Hectáreas <span class="text-red-500">*</span>
            </label>
            <InputNumber
              v-model="formData.has"
              class="w-full"
              mode="decimal"
              :minFractionDigits="2"
              :maxFractionDigits="2"
              :min="0"
              placeholder="0.00"
              :invalid="!!errors.has"
            />
            <small v-if="errors.has" class="text-red-500">{{ errors.has }}</small>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Código SAP
            </label>
            <InputText
              v-model="formData.sap_code"
              class="w-full"
              placeholder="Ingrese código SAP"
            />
          </div>
        </div>
      </div>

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
            :label="editingFinca ? 'Guardar Cambios' : 'Crear Finca'"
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
      header="Confirmar Eliminación"
      :style="{ width: '400px' }"
    >
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-red-500 text-2xl"></i>
        <p>¿Está seguro que desea eliminar la finca <strong>{{ deletingFinca?.name }}</strong>?</p>
      </div>
      <p class="text-sm text-slate-600">Esta acción no se puede deshacer.</p>

      <template #footer>
        <div class="flex justify-end gap-3">
          <Button
            label="Cancelar"
            severity="secondary"
            outlined
            @click="showDeleteDialog = false"
          />
          <Button
            label="Eliminar"
            severity="danger"
            icon="pi pi-trash"
            @click="deleteFinca"
            :loading="isDeleting"
          />
        </div>
      </template>
    </Dialog>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { fincasApi } from '@/api/fincas'
import { clientesApi } from '@/api/clientes'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Toast from 'primevue/toast'
import type { Farm } from '@/types/common'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const editingFinca = ref<any | null>(null)
const deletingFinca = ref<any | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  cliente_id: null as number | null,
  location_name: '',
  latitude: null as number | null,
  longitude: null as number | null,
  sap_code: '',
  has: null as number | null,
})

const errors = ref<Record<string, string>>({})

const fincasQuery = useQuery({
  queryKey: ['fincas'],
  queryFn: async () => {
    const response = await fincasApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const clientesQuery = useQuery({
  queryKey: ['clientes'],
  queryFn: async () => {
    const response = await clientesApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const fincas = computed(() => fincasQuery.data.value || [])
const clientes = computed(() => clientesQuery.data.value || [])

function openCreateDialog() {
  editingFinca.value = null
  formData.value = {
    name: '',
    cliente_id: null,
    location_name: '',
    latitude: 0,
    longitude: 0,
    sap_code: '',
    has: null,
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(finca: any) {
  editingFinca.value = finca
  formData.value = {
    name: finca.name,
    cliente_id: finca.cliente_id,
    location_name: finca.location_name || '',
    latitude: finca.latitude ? Number(finca.latitude) : 0,
    longitude: finca.longitude ? Number(finca.longitude) : 0,
    sap_code: finca.sap_code || '',
    has: finca.has ? Number(finca.has) : null,
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
  editingFinca.value = null
}

async function handleSubmit() {
  errors.value = {}
  
  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }
  
  if (!formData.value.cliente_id) {
    errors.value.cliente_id = 'El cliente es requerido'
  }

  if (!formData.value.location_name.trim()) {
    errors.value.location_name = 'La ubicación es requerida'
  }

  if (formData.value.latitude === null) {
    errors.value.latitude = 'La latitud es requerida'
  }

  if (formData.value.longitude === null) {
    errors.value.longitude = 'La longitud es requerida'
  }

  if (formData.value.has === null) {
    errors.value.has = 'Las hectáreas son requeridas'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    if (editingFinca.value) {
      await fincasApi.update(editingFinca.value.id, formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Finca actualizada exitosamente',
        life: 3000,
      })
    } else {
      await fincasApi.create(formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Finca creada exitosamente',
        life: 3000,
      })
    }
    
    queryClient.invalidateQueries({ queryKey: ['fincas'] })
    closeDialog()
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Ocurrió un error al guardar',
      life: 5000,
    })
  } finally {
    isSubmitting.value = false
  }
}

function confirmDeleteFinca(finca: any) {
  deletingFinca.value = finca
  showDeleteDialog.value = true
}

async function deleteFinca() {
  if (!deletingFinca.value) return

  isDeleting.value = true

  try {
    await fincasApi.delete(deletingFinca.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Finca eliminada exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['fincas'] })
    showDeleteDialog.value = false
    deletingFinca.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al eliminar finca',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}
</script>
