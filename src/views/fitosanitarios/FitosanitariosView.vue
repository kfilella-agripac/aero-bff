<template>
  <div class="p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Fitosanitarios</h1>
        <p class="mt-1 text-slate-600">Administra los técnicos que elaboran órdenes de fumigación aérea.</p>
      </div>
      <Button label="Agregar fitosanitario" icon="pi pi-plus" @click="openForm()" />
    </div>

    <Message v-if="usersQuery.isError.value" severity="error" :closable="false" class="mb-4">
      No se pudo cargar el listado. <Button label="Reintentar" text @click="usersQuery.refetch()" />
    </Message>
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <DataTable :value="usersQuery.data.value || []" :loading="usersQuery.isLoading.value" dataKey="id" paginator :rows="10" stripedRows>
        <Column field="name" header="Nombre" sortable />
        <Column field="email" header="Correo electrónico" sortable />
        <Column header="Acciones">
          <template #body="{ data }">
            <Button icon="pi pi-pencil" aria-label="Editar fitosanitario" text rounded @click="openForm(data)" />
            <Button icon="pi pi-user-minus" aria-label="Dar de baja al fitosanitario" severity="danger" text rounded :disabled="deletingId !== null" :loading="deletingId === data.id" @click="confirmDelete(data)" />
          </template>
        </Column>
        <template #empty><div class="py-8 text-center text-slate-500">No hay fitosanitarios registrados.</div></template>
      </DataTable>
    </div>

    <Dialog v-model:visible="visible" modal :header="editing ? 'Editar fitosanitario' : 'Agregar fitosanitario'" class="w-full max-w-lg" :closable="!saving" :closeOnEscape="!saving">
      <form id="fitosanitario-form" class="space-y-4" @submit.prevent="save">
        <Message v-if="globalError" severity="error" :closable="false">{{ globalError }}</Message>
        <div>
          <label for="fito-name" class="mb-2 block font-semibold text-slate-700">Nombre completo</label>
          <InputText id="fito-name" v-model="form.name" class="w-full" required maxlength="255" :invalid="!!errors.name" :disabled="saving" />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>
        <div>
          <label for="fito-email" class="mb-2 block font-semibold text-slate-700">Correo electrónico</label>
          <InputText id="fito-email" v-model="form.email" type="email" class="w-full" required maxlength="255" :invalid="!!errors.email" :disabled="saving" />
          <small v-if="errors.email" class="text-red-500">{{ errors.email }}</small>
        </div>
        <div>
          <label for="fito-password" class="mb-2 block font-semibold text-slate-700">Contraseña</label>
          <Password inputId="fito-password" v-model="form.password" class="w-full" inputClass="w-full" autocomplete="new-password" toggleMask :feedback="false" :required="!editing" :invalid="!!errors.password" :disabled="saving" />
          <p class="mt-1 text-xs text-slate-500">Mínimo 8 caracteres. {{ editing ? 'Deja en blanco para conservar la contraseña actual.' : '' }}</p>
          <small v-if="errors.password" class="text-red-500">{{ errors.password }}</small>
        </div>
        <div>
          <label for="fito-confirm" class="mb-2 block font-semibold text-slate-700">Confirmar contraseña</label>
          <Password inputId="fito-confirm" v-model="form.password_confirmation" class="w-full" inputClass="w-full" autocomplete="new-password" toggleMask :feedback="false" :required="!editing || !!form.password" :invalid="!!errors.password_confirmation" :disabled="saving" />
          <small v-if="errors.password_confirmation" class="text-red-500">{{ errors.password_confirmation }}</small>
        </div>
      </form>
      <template #footer>
        <Button label="Cancelar" severity="secondary" outlined :disabled="saving" @click="visible = false" />
        <Button :label="editing ? 'Guardar' : 'Crear cuenta'" icon="pi pi-check" type="submit" form="fitosanitario-form" :loading="saving" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { fitosanitariosApi, type FitosanitarioInput } from '@/api/fitosanitarios'
import type { User } from '@/types/common'
import { normalizeLaravelErrors } from '@/utils/fumigationOrders'

const queryClient = useQueryClient()
const confirm = useConfirm()
const toast = useToast()
const usersQuery = useQuery({ queryKey: ['fitosanitarios'], queryFn: async () => (await fitosanitariosApi.getAll()).data })
const visible = ref(false)
const editing = ref<User | null>(null)
const saving = ref(false)
const deletingId = ref<number | null>(null)
const errors = ref<Record<string, string>>({})
const globalError = ref('')
const form = reactive({ name: '', email: '', password: '', password_confirmation: '' })

function openForm(user?: User) {
  editing.value = user || null
  Object.assign(form, { name: user?.name || '', email: user?.email || '', password: '', password_confirmation: '' })
  errors.value = {}
  globalError.value = ''
  visible.value = true
}

async function save() {
  if (saving.value) return
  errors.value = {}
  globalError.value = ''
  if ((!editing.value || form.password) && form.password.length < 8) errors.value.password = 'La contraseña debe tener al menos 8 caracteres.'
  if (form.password !== form.password_confirmation) errors.value.password_confirmation = 'Las contraseñas no coinciden.'
  if (Object.keys(errors.value).length) return
  saving.value = true
  try {
    const data: FitosanitarioInput = { name: form.name.trim(), email: form.email.trim() }
    if (form.password) Object.assign(data, { password: form.password, password_confirmation: form.password_confirmation })
    if (editing.value) await fitosanitariosApi.update(editing.value.id, data)
    else await fitosanitariosApi.create(data)
    form.password = ''
    form.password_confirmation = ''
    visible.value = false
    await queryClient.invalidateQueries({ queryKey: ['fitosanitarios'] })
    toast.add({ severity: 'success', summary: 'Cuenta guardada', life: 3000 })
  } catch (error: any) {
    errors.value = normalizeLaravelErrors(error)
    globalError.value = error.response?.data?.message || 'No se pudo guardar la cuenta.'
  } finally { saving.value = false }
}

function confirmDelete(user: User) {
  confirm.require({
    header: 'Dar de baja',
    message: `¿Dar de baja a ${user.name}? Perderá el acceso y sus órdenes se conservarán.`,
    acceptLabel: 'Dar de baja', rejectLabel: 'Cancelar', acceptClass: 'p-button-danger',
    accept: async () => {
      deletingId.value = user.id
      try {
        await fitosanitariosApi.delete(user.id)
        await queryClient.invalidateQueries({ queryKey: ['fitosanitarios'] })
        toast.add({ severity: 'success', summary: 'Cuenta dada de baja', life: 3000 })
      } catch (error: any) {
        toast.add({ severity: 'error', summary: 'No se pudo dar de baja', detail: error.response?.data?.message || 'Inténtalo nuevamente.', life: 5000 })
      } finally { deletingId.value = null }
    },
  })
}
</script>
