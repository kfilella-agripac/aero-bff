<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Zonas</h1>
        <p class="text-slate-600 mt-1">Administrar zonas geográficas de operación</p>
      </div>
      <Button
        label="Agregar Zona"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="zonas"
        :loading="zonasQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="sap_code" header="Código SAP" sortable />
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
                @click="confirmDeleteZona(data)"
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
      :header="editingZona ? 'Editar Zona' : 'Agregar Nueva Zona'"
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
            placeholder="Ingrese nombre de la zona"
            :invalid="!!errors.name"
          />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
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
            :label="editingZona ? 'Guardar Cambios' : 'Crear Zona'"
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
        <p>¿Está seguro que desea eliminar la zona <strong>{{ deletingZona?.name }}</strong>?</p>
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
            @click="deleteZona"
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
import { zonaApi } from '@/api/zonas'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Toast from 'primevue/toast'
import type { Zona } from '@/types/common'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const editingZona = ref<Zona | null>(null)
const deletingZona = ref<Zona | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  sap_code: '',
})

const errors = ref<Record<string, string>>({})

const zonasQuery = useQuery({
  queryKey: ['zonas'],
  queryFn: async () => {
    const response = await zonaApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const zonas = computed(() => zonasQuery.data.value || [])

function openCreateDialog() {
  editingZona.value = null
  formData.value = {
    name: '',
    sap_code: '',
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(zona: Zona) {
  editingZona.value = zona
  formData.value = {
    name: zona.name,
    sap_code: zona.sap_code || '',
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
  editingZona.value = null
}

async function handleSubmit() {
  errors.value = {}
  
  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    if (editingZona.value) {
      await zonaApi.update(editingZona.value.id, formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Zona actualizada exitosamente',
        life: 3000,
      })
    } else {
      await zonaApi.create(formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Zona creada exitosamente',
        life: 3000,
      })
    }
    
    queryClient.invalidateQueries({ queryKey: ['zonas'] })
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

function confirmDeleteZona(zona: Zona) {
  deletingZona.value = zona
  showDeleteDialog.value = true
}

async function deleteZona() {
  if (!deletingZona.value) return

  isDeleting.value = true

  try {
    await zonaApi.delete(deletingZona.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Zona eliminada exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['zonas'] })
    showDeleteDialog.value = false
    deletingZona.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al eliminar zona',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}
</script>
