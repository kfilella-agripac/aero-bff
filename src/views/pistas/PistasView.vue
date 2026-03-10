<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Pistas</h1>
        <p class="text-slate-600 mt-1">Administrar pistas de aterrizaje y bases</p>
      </div>
      <Button
        label="Agregar Pista"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="pistas"
        :loading="pistasQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="sap_code" header="Código SAP" sortable />
        <Column field="location" header="Ubicación" sortable />
        <Column header="Estado">
          <template #body="{ data }">
            <Tag
              :value="data.is_active ? 'Activa' : 'Inactiva'"
              :severity="data.is_active ? 'success' : 'danger'"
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
                v-tooltip.top="'Editar'"
              />
              <Button
                icon="pi pi-trash"
                text
                rounded
                severity="danger"
                @click="confirmDeletePista(data)"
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
      :header="editingPista ? 'Editar Pista' : 'Agregar Nueva Pista'"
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
            placeholder="Ingrese nombre de la pista"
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

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Ubicación
          </label>
          <InputText
            v-model="formData.location"
            class="w-full"
            placeholder="Ingrese ubicación"
          />
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Descripción
          </label>
          <Textarea
            v-model="formData.description"
            class="w-full"
            rows="3"
            placeholder="Ingrese descripción opcional"
          />
        </div>

        <div class="flex items-center gap-2">
          <Checkbox v-model="formData.is_active" :binary="true" inputId="is_active" />
          <label for="is_active" class="text-sm font-semibold text-slate-700">Pista Activa</label>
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
            :label="editingPista ? 'Guardar Cambios' : 'Crear Pista'"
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
        <p>¿Está seguro que desea eliminar la pista <strong>{{ deletingPista?.name }}</strong>?</p>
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
            @click="deletePista"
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
import { pistasApi } from '@/api/pistas'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Checkbox from 'primevue/checkbox'
import Toast from 'primevue/toast'
import type { Pista } from '@/types/common'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const editingPista = ref<Pista | null>(null)
const deletingPista = ref<Pista | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  sap_code: '',
  location: '',
  description: '',
  is_active: true,
})

const errors = ref<Record<string, string>>({})

const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => {
    const response = await pistasApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const pistas = computed(() => pistasQuery.data.value || [])

function openCreateDialog() {
  editingPista.value = null
  formData.value = {
    name: '',
    sap_code: '',
    location: '',
    description: '',
    is_active: true,
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(pista: Pista) {
  editingPista.value = pista
  formData.value = {
    name: pista.name,
    sap_code: pista.sap_code || '',
    location: pista.location || '',
    description: pista.description || '',
    is_active: !!pista.is_active,
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
  editingPista.value = null
}

async function handleSubmit() {
  errors.value = {}
  
  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    if (editingPista.value) {
      await pistasApi.update(editingPista.value.id, formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Pista actualizada exitosamente',
        life: 3000,
      })
    } else {
      await pistasApi.create(formData.value)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Pista creada exitosamente',
        life: 3000,
      })
    }
    
    queryClient.invalidateQueries({ queryKey: ['pistas'] })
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

function confirmDeletePista(pista: Pista) {
  deletingPista.value = pista
  showDeleteDialog.value = true
}

async function deletePista() {
  if (!deletingPista.value) return

  isDeleting.value = true

  try {
    await pistasApi.delete(deletingPista.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Pista eliminada exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['pistas'] })
    showDeleteDialog.value = false
    deletingPista.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al eliminar pista',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}
</script>
