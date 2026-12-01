<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Mecánicos</h1>
        <p class="text-slate-600 mt-1">Administrar personal del equipo de mantenimiento mecánico</p>
      </div>
      <Button
        label="Agregar Mecánico"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600 font-semibold"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <DataTable
        :value="mecanicos"
        :loading="mecanicosQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column header="Correo Electrónico" sortable>
          <template #body="{ data }">
            {{ data.user?.email || '-' }}
          </template>
        </Column>
        <Column header="Fecha Registro">
          <template #body="{ data }">
            {{ data.created_at ? new Date(data.created_at).toLocaleDateString() : '-' }}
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
                @click="confirmDelete(data)"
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
      :header="editingMecanico ? 'Editar Mecánico' : 'Agregar Mecánico'"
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
            placeholder="Ej. Carlos Bustamante"
            :invalid="!!errors.name"
          />
          <small v-if="errors.name" class="text-red-500 block mt-1">{{ errors.name }}</small>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Correo Electrónico <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="formData.email"
            class="w-full"
            placeholder="Ej. carlos.mecanico@agripac.com"
            :invalid="!!errors.email"
          />
          <small v-if="errors.email" class="text-red-500 block mt-1">{{ errors.email }}</small>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Contraseña <span v-if="!editingMecanico" class="text-red-500">*</span>
          </label>
          <Password
            v-model="formData.password"
            class="w-full"
            inputClass="w-full"
            placeholder="Mínimo 6 caracteres"
            :toggleMask="true"
            :feedback="false"
            :invalid="!!errors.password"
          />
          <small v-if="editingMecanico" class="text-xs text-slate-500 block mt-1">Dejar en blanco para mantener la contraseña actual.</small>
          <small v-if="errors.password" class="text-red-500 block mt-1">{{ errors.password }}</small>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-3 mt-4">
          <Button
            label="Cancelar"
            severity="secondary"
            outlined
            @click="closeDialog"
            :disabled="isSubmitting"
          />
          <Button
            :label="editingMecanico ? 'Guardar' : 'Crear'"
            icon="pi pi-check"
            @click="handleSubmit"
            :loading="isSubmitting"
            class="bg-blue-600 border-blue-600 text-white"
          />
        </div>
      </template>
    </Dialog>

    <!-- Delete Dialog -->
    <Dialog
      v-model:visible="showDeleteDialog"
      modal
      header="Confirmar Eliminación"
      :style="{ width: '400px' }"
    >
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-red-500 text-2xl"></i>
        <p>¿Está seguro que desea eliminar al mecánico <strong>{{ deletingMecanico?.name }}</strong>?</p>
      </div>
      <p class="text-sm text-slate-600">Esta acción eliminará la cuenta asociada y no se puede deshacer.</p>

      <template #footer>
        <div class="flex justify-end gap-3 mt-4">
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
            @click="deleteMecanico"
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
import { mecanicoApi, type Mecanico } from '@/api/mecanico'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Toast from 'primevue/toast'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const editingMecanico = ref<Mecanico | null>(null)
const deletingMecanico = ref<Mecanico | null>(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const formData = ref({
  name: '',
  email: '',
  password: '',
})

const errors = ref<Record<string, string>>({})

const mecanicosQuery = useQuery({
  queryKey: ['mecanicos'],
  queryFn: async () => {
    const response = await mecanicoApi.getAll()
    return response.data
  },
})

const mecanicos = computed(() => mecanicosQuery.data.value || [])

function openCreateDialog() {
  editingMecanico.value = null
  formData.value = {
    name: '',
    email: '',
    password: '',
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(mecanico: Mecanico) {
  editingMecanico.value = mecanico
  formData.value = {
    name: mecanico.name,
    email: mecanico.user?.email || '',
    password: '',
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
  editingMecanico.value = null
}

async function handleSubmit() {
  errors.value = {}

  if (!formData.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
  }

  if (!formData.value.email.trim()) {
    errors.value.email = 'El correo electrónico es requerido'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    errors.value.email = 'El formato del correo es inválido'
  }

  if (!editingMecanico.value && !formData.value.password) {
    errors.value.password = 'La contraseña es requerida'
  } else if (formData.value.password && formData.value.password.length < 6) {
    errors.value.password = 'La contraseña debe tener mínimo 6 caracteres'
  }

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true

  try {
    const payload: any = {
      name: formData.value.name,
      email: formData.value.email,
    }
    if (formData.value.password) {
      payload.password = formData.value.password
    }

    if (editingMecanico.value) {
      await mecanicoApi.update(editingMecanico.value.id, payload)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Mecánico actualizado exitosamente',
        life: 3000,
      })
    } else {
      await mecanicoApi.create(payload)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Mecánico creado exitosamente',
        life: 3000,
      })
    }

    queryClient.invalidateQueries({ queryKey: ['mecanicos'] })
    closeDialog()
  } catch (error: any) {
    const errorMsg = error.response?.data?.errors?.email?.[0] || error.response?.data?.message || 'Ocurrió un error al guardar'
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: errorMsg,
      life: 5000,
    })
  } finally {
    isSubmitting.value = false
  }
}

function confirmDelete(mecanico: Mecanico) {
  deletingMecanico.value = mecanico
  showDeleteDialog.value = true
}

async function deleteMecanico() {
  if (!deletingMecanico.value) return

  isDeleting.value = true

  try {
    await mecanicoApi.delete(deletingMecanico.value.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Mecánico eliminado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['mecanicos'] })
    showDeleteDialog.value = false
    deletingMecanico.value = null
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al eliminar',
      life: 5000,
    })
  } finally {
    isDeleting.value = false
  }
}
</script>
