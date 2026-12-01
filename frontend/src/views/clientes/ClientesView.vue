<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Clientes</h1>
        <p class="text-slate-600 mt-1">Administrar empresas clientes del sistema</p>
      </div>
      <Button
        label="Agregar Cliente"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="clientes"
        :loading="clientesQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="sap_code" header="Código SAP" sortable />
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
                @click="restoreCliente(data)"
                v-tooltip.top="'Reactivar'"
              />
              <Button
                v-else
                icon="pi pi-trash"
                text
                rounded
                severity="danger"
                @click="confirmDeleteCliente(data)"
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
      :header="editingCliente ? 'Editar Cliente' : 'Agregar Nuevo Cliente'"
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
            placeholder="Ingrese nombre del cliente"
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

        <div v-if="!formData.sap_code">
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Justificación Cliente Temporal <span class="text-red-500">*</span>
          </label>
          <Textarea
            v-model="formData.justificacion_temporal"
            class="w-full"
            rows="3"
            placeholder="Justifique por qué este cliente no tiene código SAP"
            :invalid="!!errors.justificacion_temporal"
          />
          <small v-if="errors.justificacion_temporal" class="text-red-500">
            {{ errors.justificacion_temporal }}
          </small>
        </div>

        <div v-if="editingCliente" class="border-t pt-4">
          <h4 class="text-sm font-semibold text-slate-700 mb-3">Evidencia de Justificación</h4>
          <DocumentUploader
            documentable-type="cliente"
            :documentable-id="editingCliente.id"
            :initial-documents="clienteDocuments"
            @documents-updated="onDocumentsUpdated"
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
            :label="editingCliente ? 'Guardar Cambios' : 'Crear Cliente'"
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
      header="Desactivar Cliente"
      :style="{ width: '400px' }"
    >
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-2xl"></i>
        <p>¿Está seguro que desea desactivar el cliente <strong>{{ deletingCliente?.name }}</strong>?</p>
      </div>
      <p class="text-sm text-slate-600">El cliente será marcado como inactivo pero puede ser reactivado después.</p>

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
            @click="deleteCliente"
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
import { clientesApi } from '@/api/clientes'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Toast from 'primevue/toast'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import type { Document } from '@/api/documents'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const editingCliente = ref<any | null>(null)
const deletingCliente = ref<any | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)
const clienteDocuments = ref<Document[]>([])

const formData = ref({
  name: '',
  sap_code: '',
  justificacion_temporal: '',
})

const errors = ref<Record<string, string>>({})

const clientesQuery = useQuery({
  queryKey: ['clientes'],
  queryFn: async () => {
    const response = await clientesApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const clientes = computed(() => clientesQuery.data.value || [])

function openCreateDialog() {
  editingCliente.value = null
  formData.value = {
    name: '',
    sap_code: '',
    justificacion_temporal: '',
  }
  clienteDocuments.value = []
  errors.value = {}
  showDialog.value = true
}

async function openEditDialog(cliente: any) {
  editingCliente.value = cliente
  formData.value = {
    name: cliente.name,
    sap_code: cliente.sap_code || '',
    justificacion_temporal: cliente.justificacion_temporal || '',
  }
  errors.value = {}
  showDialog.value = true
  
  try {
    const response = await clientesApi.getDocuments(cliente.id)
    clienteDocuments.value = response.data
  } catch (error) {
    console.error('Error al cargar documentos:', error)
    clienteDocuments.value = []
  }
}

function onDocumentsUpdated(docs: Document[]) {
  clienteDocuments.value = docs
}

function closeDialog() {
  showDialog.value = false
  editingCliente.value = null
}

async function handleSubmit() {
  errors.value = {}
  
  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }

  if (!formData.value.sap_code && !formData.value.justificacion_temporal?.trim()) {
    errors.value.justificacion_temporal = 'La justificación es obligatoria si no hay código SAP'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    if (editingCliente.value) {
      await clientesApi.update(editingCliente.value.id, formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Cliente actualizado exitosamente',
        life: 3000,
      })
    } else {
      await clientesApi.create(formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Cliente creado exitosamente',
        life: 3000,
      })
    }
    
    queryClient.invalidateQueries({ queryKey: ['clientes'] })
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

function confirmDeleteCliente(cliente: any) {
  deletingCliente.value = cliente
  showDeleteDialog.value = true
}

async function deleteCliente() {
  if (!deletingCliente.value) return

  isDeleting.value = true

  try {
    await clientesApi.delete(deletingCliente.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Cliente desactivado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['clientes'] })
    showDeleteDialog.value = false
    deletingCliente.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al desactivar cliente',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}

async function restoreCliente(cliente: any) {
  try {
    await clientesApi.restore(cliente.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Cliente reactivado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['clientes'] })
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al reactivar cliente',
      life: 5000,
    })
  }
}
</script>
