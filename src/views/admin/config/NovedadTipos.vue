<script setup lang="ts">
import { ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { novedadTiposApi, type NovedadTipo } from '@/api/novedadTipos'
import { useToast } from 'primevue/usetoast'
import { FilterMatchMode } from '@primevue/core/api'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Checkbox from 'primevue/checkbox'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'

const toast = useToast()
const queryClient = useQueryClient()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const { data: novedadTipos, isLoading } = useQuery({
  queryKey: ['novedad-tipos'],
  queryFn: novedadTiposApi.getAll
})

const dialogVisible = ref(false)
const isEditing = ref(false)
const formData = ref<Partial<NovedadTipo>>({
  nombre: '',
  codigo_sap: '',
  justifica_salto_tacometro: false,
  es_bloqueo_vuelo: false,
  descripcion: ''
})

const openNew = () => {
  formData.value = { nombre: '', codigo_sap: '', justifica_salto_tacometro: false, es_bloqueo_vuelo: false, descripcion: '' }
  isEditing.value = false
  dialogVisible.value = true
}

const edit = (item: NovedadTipo) => {
  formData.value = { ...item }
  isEditing.value = true
  dialogVisible.value = true
}

const saveMutation = useMutation({
  mutationFn: (data: Partial<NovedadTipo>) => {
    if (isEditing.value && data.id) {
      return novedadTiposApi.update(data.id, data)
    }
    return novedadTiposApi.create(data)
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['novedad-tipos'] })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Guardado correctamente', life: 3000 })
    dialogVisible.value = false
  },
  onError: () => {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Ocurrió un error al guardar', life: 3000 })
  }
})

const deleteMutation = useMutation({
  mutationFn: novedadTiposApi.delete,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['novedad-tipos'] })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Eliminado correctamente', life: 3000 })
  }
})

const confirmDelete = (item: NovedadTipo) => {
  if (confirm(`¿Estás seguro de eliminar el tipo de novedad "${item.nombre}"?`)) {
    deleteMutation.mutate(item.id!)
  }
}

const onJustificaChange = () => {
  if (formData.value.justifica_salto_tacometro) {
    formData.value.es_bloqueo_vuelo = false
  }
}

const onBloqueoChange = () => {
  if (formData.value.es_bloqueo_vuelo) {
    formData.value.justifica_salto_tacometro = false
  }
}

const save = () => {
  if (!formData.value.nombre) return
  saveMutation.mutate(formData.value)
}
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Tipos de Novedades</h1>
        <p class="text-slate-600 mt-1">Configurar las razones por las que se puede registrar una novedad y sus códigos SAP</p>
      </div>
      <Button label="Nuevo Tipo" icon="pi pi-plus" @click="openNew" class="bg-blue-600 hover:bg-blue-700 border-blue-600" />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable :value="novedadTipos" :loading="isLoading" dataKey="id" :filters="filters" filterDisplay="menu"
        :globalFilterFields="['nombre', 'codigo_sap']" responsiveLayout="scroll" stripedRows class="text-sm" :rows="10" :paginator="true">
        
        <template #header>
          <div class="flex justify-end p-2">
            <IconField iconPosition="left">
              <InputIcon class="pi pi-search" />
              <InputText v-model="filters['global'].value" placeholder="Buscar..." />
            </IconField>
          </div>
        </template>

        <Column field="nombre" header="Nombre" sortable />
        <Column field="codigo_sap" header="Código SAP" sortable>
          <template #body="slotProps">
            <Tag v-if="slotProps.data.codigo_sap" :value="slotProps.data.codigo_sap" severity="secondary" />
            <span v-else class="text-slate-400 italic text-xs">N/A</span>
          </template>
        </Column>
        <Column field="justifica_salto_tacometro" header="Justifica Salto" sortable>
          <template #body="slotProps">
            <Tag :severity="slotProps.data.justifica_salto_tacometro ? 'danger' : 'info'" 
                 :value="slotProps.data.justifica_salto_tacometro ? 'Sí' : 'No'" />
          </template>
        </Column>
        <Column field="es_bloqueo_vuelo" header="Bloqueo de Vuelo" sortable>
          <template #body="slotProps">
            <Tag :severity="slotProps.data.es_bloqueo_vuelo ? 'warn' : 'secondary'" 
                 :value="slotProps.data.es_bloqueo_vuelo ? 'Sí' : 'No'" />
          </template>
        </Column>
        <Column field="descripcion" header="Descripción" />
        <Column :exportable="false" style="min-width:8rem">
          <template #body="slotProps">
            <Button icon="pi pi-pencil" text rounded severity="secondary" @click="edit(slotProps.data)" v-tooltip.top="'Editar'" />
            <Button icon="pi pi-trash" text rounded severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip.top="'Eliminar'" />
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog v-model:visible="dialogVisible" :style="{width: '480px'}" 
            :header="isEditing ? 'Editar Tipo de Novedad' : 'Nuevo Tipo de Novedad'" :modal="true">
      <div class="space-y-4 pt-2">
        <div>
          <label for="nombre" class="block text-sm font-semibold text-slate-700 mb-2">Nombre <span class="text-red-500">*</span></label>
          <InputText id="nombre" v-model.trim="formData.nombre" required autofocus class="w-full" />
        </div>
        <div>
          <label for="codigo_sap" class="block text-sm font-semibold text-slate-700 mb-2">Código SAP (Opcional)</label>
          <InputText id="codigo_sap" v-model.trim="formData.codigo_sap" placeholder="Ej: SAP-MAINT-102" class="w-full" />
        </div>
        <div class="flex items-center pt-2">
          <Checkbox v-model="formData.justifica_salto_tacometro" inputId="justifica" :binary="true" @change="onJustificaChange" />
          <label for="justifica" class="ml-2 text-sm font-semibold text-slate-700">¿Justifica salto de tacómetro?</label>
        </div>
        <div class="flex items-center pt-1">
          <Checkbox v-model="formData.es_bloqueo_vuelo" inputId="es_bloqueo" :binary="true" @change="onBloqueoChange" />
          <label for="es_bloqueo" class="ml-2 text-sm font-semibold text-slate-700">¿Es motivo de Bloqueo de Vuelo?</label>
        </div>
        <div>
          <label for="descripcion" class="block text-sm font-semibold text-slate-700 mb-2">Descripción</label>
          <Textarea id="descripcion" v-model="formData.descripcion" rows="3" class="w-full" />
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end gap-3 mt-4">
          <Button label="Cancelar" severity="secondary" outlined @click="dialogVisible = false"/>
          <Button label="Guardar" icon="pi pi-check" @click="save" :loading="saveMutation.isPending.value" />
        </div>
      </template>
    </Dialog>
  </div>
</template>
