<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { novedadesApi } from '@/api/novedades'
import type { Novedad } from '@/api/novedades'
import { FilterMatchMode } from '@primevue/core/api'
import { ref } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'

const queryClient = useQueryClient()
const confirm = useConfirm()
const toast = useToast()
const router = useRouter()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const { data: novedades, isLoading } = useQuery({
  queryKey: ['novedades'],
  queryFn: () => novedadesApi.getAll()
})

const deleteMutation = useMutation({
  mutationFn: (id: number) => novedadesApi.delete(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['novedades'] })
    queryClient.invalidateQueries({ queryKey: ['tachometer-jumps'] })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Novedad eliminada', life: 3000 })
  },
  onError: (error: any) => {
    const detail = error?.response?.data?.message || 'No se pudo eliminar la novedad'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 5000 })
  }
})

const confirmDelete = (novedad: Novedad) => {
  confirm.require({
    message: '¿Estás seguro que deseas eliminar esta novedad? Esto también podría deshacer el salto de tacómetro.',
    header: 'Confirmar Eliminación',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => {
      deleteMutation.mutate(novedad.id)
    }
  })
}

const openEdit = (novedad: Novedad) => {
  router.push(`/novedades/editar/${novedad.id}`)
}

const formatDate = (date: string) => {
  const d = new Date(date)
  if (isNaN(d.getTime())) return date
  return d.toLocaleString('es-ES', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Novedades</h1>
        <p class="text-slate-600 mt-1">Registro de novedades de aeronaves y bitácora</p>
      </div>
      <Button label="Registrar Novedad" icon="pi pi-plus" @click="$router.push('/novedades/nuevo')" class="bg-blue-600 hover:bg-blue-700 border-blue-600" />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable :value="novedades" :loading="isLoading" dataKey="id" :filters="filters" filterDisplay="menu"
        :globalFilterFields="['aeronave.registration', 'novedad_tipo.nombre']" responsiveLayout="scroll"
        stripedRows class="text-sm" :rows="10" :paginator="true">
        
        <template #header>
          <div class="flex justify-end p-2">
            <IconField iconPosition="left">
              <InputIcon class="pi pi-search" />
              <InputText v-model="filters['global'].value" placeholder="Buscar..." />
            </IconField>
          </div>
        </template>

        <Column field="fecha" header="Fecha" sortable>
          <template #body="slotProps">
            {{ formatDate(slotProps.data.fecha) }}
          </template>
        </Column>
        <Column field="aeronave.registration" header="Aeronave" sortable>
          <template #body="slotProps">
            {{ slotProps.data.aeronave?.registration }} - {{ slotProps.data.aeronave?.name }}
          </template>
        </Column>
        <Column field="novedad_tipo.nombre" header="Tipo de Novedad" sortable />
        <Column header="Salto Tacómetro">
          <template #body="slotProps">
            <div v-if="slotProps.data.novedad_tipo?.justifica_salto_tacometro">
              <span class="font-bold text-red-500">{{ slotProps.data.tacometro_anterior }}</span>
              <i class="pi pi-arrow-right mx-2 text-gray-400"></i>
              <span class="font-bold text-green-500">{{ slotProps.data.tacometro_nuevo }}</span>
            </div>
            <div v-else>
              <span class="text-gray-400">No aplica</span>
            </div>
          </template>
        </Column>
        <Column field="descripcion" header="Descripción" />
        <Column field="user.name" header="Registrado Por" />
        <Column header="Acciones" :exportable="false" style="min-width: 8rem">
          <template #body="slotProps">
            <Button icon="pi pi-pencil" outlined rounded class="mr-2" @click="openEdit(slotProps.data)" v-tooltip.top="'Editar'" />
            <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip.top="'Eliminar'" />
          </template>
        </Column>
      </DataTable>
    </div>

  </div>
</template>
