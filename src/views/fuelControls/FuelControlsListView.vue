<template>
  <div class="p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Control diario de combustible</h1>
        <p class="mt-1 text-slate-600">Registros operativos OPE-0022</p>
      </div>
      <Button label="Nuevo control" icon="pi pi-plus" @click="router.push({ name: 'fuel-controls-new' })" />
    </div>

    <section class="mb-4 rounded-xl border border-slate-200 bg-white p-4">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label class="field">Número<InputText v-model="filters.report_number" placeholder="COMB-000001" @input="applyFilters" /></label>
        <label class="field">Desde<InputText v-model="filters.date_from" type="date" @change="applyFilters" /></label>
        <label class="field">Hasta<InputText v-model="filters.date_to" type="date" @change="applyFilters" /></label>
        <label class="field">Combustible<Select v-model="filters.fuel_type" :options="fuelTypes" optionLabel="label" optionValue="value" showClear @change="applyFilters" /></label>
        <label class="field">Aeronave<Select v-model="filters.aeronave_id" :options="aircraftOptions" optionLabel="label" optionValue="value" filter showClear @change="applyFilters" /></label>
        <label class="field">Pista<Select v-model="filters.pista_id" :options="runwayOptions" optionLabel="label" optionValue="value" filter showClear @change="applyFilters" /></label>
        <label class="field">Piloto<Select v-model="filters.piloto_id" :options="pilotOptions" optionLabel="label" optionValue="value" filter showClear @change="applyFilters" /></label>
        <label v-if="authStore.isAdmin" class="mt-7 flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Checkbox v-model="filters.with_trashed" binary @change="applyFilters" /> Incluir eliminados
        </label>
      </div>
      <div class="mt-3 flex justify-end"><Button label="Limpiar filtros" icon="pi pi-filter-slash" text @click="clearFilters" /></div>
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <DataTable
        :value="reports"
        :loading="query.isLoading.value || query.isFetching.value"
        lazy paginator dataKey="id" stripedRows responsiveLayout="scroll"
        :first="((filters.page || 1) - 1) * (filters.per_page || 20)"
        :rows="filters.per_page" :totalRecords="pagination.total"
        :rowsPerPageOptions="[10, 20, 50, 100]" @page="onPage"
      >
        <Column field="report_number" header="Número"><template #body="{ data }"><span class="font-mono font-bold">{{ data.report_number }}</span></template></Column>
        <Column field="report_date" header="Fecha"><template #body="{ data }">{{ dateOnly(data.report_date) }}</template></Column>
        <Column header="Aeronave"><template #body="{ data }"><div>{{ data.aeronave?.name || data.aeronave?.model }}</div><small class="text-slate-500">{{ data.aeronave?.registration }}</small></template></Column>
        <Column header="Pista"><template #body="{ data }">{{ data.pista?.name }}</template></Column>
        <Column header="Responsables"><template #body="{ data }"><div>{{ data.piloto?.name }}</div><small class="text-slate-500">{{ data.mecanico?.name }}</small></template></Column>
        <Column header="Tipo"><template #body="{ data }"><Tag :value="data.fuel_type.toUpperCase()" :severity="data.fuel_type === 'jp1' ? 'warn' : 'info'" /></template></Column>
        <Column header="Consumo"><template #body="{ data }">{{ decimal(data.totals?.consumed_gallons) }} GLS</template></Column>
        <Column header="Promedio"><template #body="{ data }">{{ data.totals?.average_consumption_gph == null ? '-' : decimal(data.totals.average_consumption_gph) + ' GLS/H' }}</template></Column>
        <Column header="Estado"><template #body="{ data }"><Tag v-if="data.deleted_at" value="Eliminado" severity="danger" /><Tag v-else-if="data.modified_after_signature" value="Modificado tras firma" severity="warn" /><Tag v-else value="Activo" severity="success" /></template></Column>
        <Column header="Acciones" frozen alignFrozen="right">
          <template #body="{ data }"><div class="flex gap-1">
            <Button v-if="!data.deleted_at" icon="pi pi-eye" text rounded v-tooltip.top="'Ver'" @click="open(data.id)" />
            <Button v-if="!data.deleted_at" icon="pi pi-file-pdf" text rounded severity="secondary" v-tooltip.top="'PDF'" @click="download(data)" />
            <Button v-if="!data.deleted_at" icon="pi pi-pencil" text rounded severity="secondary" v-tooltip.top="'Editar'" @click="edit(data.id)" />
            <Button v-if="authStore.isAdmin && !data.deleted_at" icon="pi pi-trash" text rounded severity="danger" v-tooltip.top="'Eliminar'" @click="remove(data)" />
            <Button v-if="authStore.isAdmin && data.deleted_at" icon="pi pi-refresh" text rounded severity="success" v-tooltip.top="'Restaurar'" @click="confirmRestore(data)" />
          </div></template>
        </Column>
        <template #empty><div class="py-12 text-center text-slate-500">No se encontraron controles de combustible.</div></template>
      </DataTable>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { fuelControlsApi } from '@/api/fuelControls'
import { aircraftApi } from '@/api/aircraft'
import { pistasApi } from '@/api/pistas'
import { pilotsApi } from '@/api/pilots'
import { useAuthStore } from '@/stores/auth'
import type { FuelControlFilters, FuelControlReport } from '@/types/fuelControl'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'

const router = useRouter()
const authStore = useAuthStore()
const confirm = useConfirm()
const toast = useToast()
const queryClient = useQueryClient()
const filters = reactive<FuelControlFilters>({ page: 1, per_page: 20 })
let debounce: ReturnType<typeof setTimeout> | undefined

const aircraftQuery = useQuery({ queryKey: ['aircraft-fuel-options'], queryFn: async () => (await aircraftApi.getAll()).data })
const runwayQuery = useQuery({ queryKey: ['runway-fuel-options'], queryFn: async () => (await pistasApi.getActive()).data })
const pilotQuery = useQuery({ queryKey: ['pilot-fuel-options'], queryFn: async () => (await pilotsApi.getAll()).data })
const aircraftOptions = computed(() => (aircraftQuery.data.value || []).map(x => ({ value: x.id, label: (x.name || x.model) + ' · ' + x.registration })))
const runwayOptions = computed(() => (runwayQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const pilotOptions = computed(() => (pilotQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const fuelTypes = [{ value: 'avgas', label: 'AVGas' }, { value: 'jp1', label: 'JP1' }]
const query = useQuery({ queryKey: ['fuel-controls', computed(() => ({ ...filters }))], queryFn: async () => (await fuelControlsApi.getAll(filters)).data })
const reports = computed(() => query.data.value?.data || [])
const pagination = computed(() => ({ total: query.data.value?.total || 0 }))

function applyFilters(event?: any) {
  filters.page = 1
  if (event?.type === 'input') {
    clearTimeout(debounce)
    debounce = setTimeout(() => query.refetch(), 300)
  }
}
function clearFilters() { Object.assign(filters, { page: 1, per_page: 20, report_number: undefined, date_from: undefined, date_to: undefined, fuel_type: undefined, aeronave_id: undefined, pista_id: undefined, piloto_id: undefined, with_trashed: false }) }
function onPage(event: any) { filters.page = event.page + 1; filters.per_page = event.rows }
function open(id: number) { router.push({ name: 'fuel-controls-detail', params: { id } }) }
function edit(id: number) { router.push({ name: 'fuel-controls-edit', params: { id } }) }
function dateOnly(value: string) { return value?.slice(0, 10) || '-' }
function decimal(value: unknown) { return Number(value || 0).toFixed(2) }
async function download(report: FuelControlReport) {
  try {
    const response = await fuelControlsApi.downloadPdf(report.id)
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url; link.download = 'control_combustible_' + report.report_number + '.pdf'; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  } catch { toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo descargar el PDF.', life: 4000 }) }
}
function remove(report: FuelControlReport) {
  confirm.require({ header: 'Eliminar control', message: '¿Eliminar ' + report.report_number + '? Podrá restaurarse después.', rejectLabel: 'Cancelar', acceptLabel: 'Eliminar', acceptClass: 'p-button-danger', accept: async () => {
    await fuelControlsApi.delete(report.id); await queryClient.invalidateQueries({ queryKey: ['fuel-controls'] })
    toast.add({ severity: 'success', summary: 'Eliminado', detail: 'El control fue eliminado.', life: 3000 })
  } })
}
function confirmRestore(report: FuelControlReport) {
  confirm.require({ header: 'Restaurar control', message: '¿Restaurar ' + report.report_number + '?', rejectLabel: 'Cancelar', acceptLabel: 'Restaurar', accept: async () => {
    await fuelControlsApi.restore(report.id); await queryClient.invalidateQueries({ queryKey: ['fuel-controls'] })
    toast.add({ severity: 'success', summary: 'Restaurado', detail: 'El control fue restaurado.', life: 3000 })
  } })
}
</script>

<style scoped>
.field { display: flex; flex-direction: column; gap: .4rem; font-size: .8rem; font-weight: 600; color: #475569; }
</style>
