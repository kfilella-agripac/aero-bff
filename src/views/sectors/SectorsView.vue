<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Sectores Operativos</h1>
        <p class="text-slate-600 mt-1">Administrar sectores geográficos asignados a zonas</p>
      </div>
      <Button
        label="Agregar Sector"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="sectors"
        :loading="sectorsQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="sap_code" header="Código SAP" sortable />
        <Column field="zona.name" header="Zona" sortable />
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
                @click="confirmDeleteSector(data)"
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
      :header="editingSector ? 'Editar Sector' : 'Agregar Nuevo Sector'"
      :style="{ width: '450px' }"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Nombre <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="formData.name"
            class="w-full"
            placeholder="Ingrese nombre del sector"
            :invalid="!!errors.name"
          />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Zona <span class="text-red-500">*</span>
          </label>
          <Dropdown
            v-model="formData.zona_id"
            :options="zonas"
            optionLabel="name"
            optionValue="id"
            placeholder="Seleccione una zona"
            class="w-full"
            :loading="zonasQuery.isLoading.value"
            :invalid="!!errors.zona_id"
            filter
          />
          <small v-if="errors.zona_id" class="text-red-500">{{ errors.zona_id }}</small>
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
            :label="editingSector ? 'Guardar Cambios' : 'Crear Sector'"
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
        <p>¿Está seguro que desea eliminar el sector <strong>{{ deletingSector?.name }}</strong>?</p>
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
            @click="deleteSector"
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
import { sectorApi } from '@/api/sectors'
import { zonaApi } from '@/api/zonas'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Toast from 'primevue/toast'
import type { Sector, Zona } from '@/types/common'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const editingSector = ref<any | null>(null)
const deletingSector = ref<any | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  zona_id: null as number | null,
  sap_code: '',
})

const errors = ref<Record<string, string>>({})

const sectorsQuery = useQuery({
  queryKey: ['sectors'],
  queryFn: async () => {
    const response = await sectorApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const zonasQuery = useQuery({
  queryKey: ['zonas'],
  queryFn: async () => {
    const response = await zonaApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const sectors = computed(() => sectorsQuery.data.value || [])
const zonas = computed(() => zonasQuery.data.value || [])

function openCreateDialog() {
  editingSector.value = null
  formData.value = {
    name: '',
    zona_id: null,
    sap_code: '',
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(sector: any) {
  editingSector.value = sector
  formData.value = {
    name: sector.name,
    zona_id: sector.zona_id,
    sap_code: sector.sap_code || '',
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
  editingSector.value = null
}

async function handleSubmit() {
  errors.value = {}
  
  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }
  
  if (!formData.value.zona_id) {
    errors.value.zona_id = 'La zona es requerida'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    if (editingSector.value) {
      await sectorApi.update(editingSector.value.id, formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Sector actualizado exitosamente',
        life: 3000,
      })
    } else {
      await sectorApi.create(formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Sector creado exitosamente',
        life: 3000,
      })
    }
    
    queryClient.invalidateQueries({ queryKey: ['sectors'] })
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

function confirmDeleteSector(sector: any) {
  deletingSector.value = sector
  showDeleteDialog.value = true
}

async function deleteSector() {
  if (!deletingSector.value) return

  isDeleting.value = true

  try {
    await sectorApi.delete(deletingSector.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Sector eliminado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['sectors'] })
    showDeleteDialog.value = false
    deletingSector.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al eliminar sector',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}
</script>
