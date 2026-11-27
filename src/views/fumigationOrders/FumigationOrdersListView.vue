<template>
  <div class="p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><h1 class="text-3xl font-bold text-slate-800">Órdenes de fumigación</h1><p class="mt-1 text-slate-600">Gestión y distribución de aplicaciones aéreas</p></div>
      <Button label="Nueva orden" icon="pi pi-plus" @click="router.push({ name: 'fumigation-orders-new' })" />
    </div>

    <section class="mb-4 rounded-xl border border-slate-200 bg-white p-4">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <div class="lg:col-span-2"><label class="filter-label">Buscar</label><InputText v-model="searchInput" class="w-full" placeholder="Código, propietario, finca o técnico" /></div>
        <div><label class="filter-label">Código</label><InputNumber v-model="filters.code" class="w-full" fluid :useGrouping="false" @update:modelValue="applyFilters" /></div>
        <div><label class="filter-label">Estado de planificación</label><Select v-model="filters.planning_status" :options="planningStatuses" optionLabel="label" optionValue="value" showClear class="w-full" @change="applyFilters" /></div>
        <div><label class="filter-label">Orden desde</label><DatePicker v-model="dateFilters.orderFrom" dateFormat="yy-mm-dd" showIcon class="w-full" @update:modelValue="applyDates" /></div>
        <div><label class="filter-label">Orden hasta</label><DatePicker v-model="dateFilters.orderTo" dateFormat="yy-mm-dd" showIcon class="w-full" @update:modelValue="applyDates" /></div>
        <div><label class="filter-label">Aplicación desde</label><DatePicker v-model="dateFilters.applicationFrom" dateFormat="yy-mm-dd" showIcon class="w-full" @update:modelValue="applyDates" /></div>
        <div><label class="filter-label">Aplicación hasta</label><DatePicker v-model="dateFilters.applicationTo" dateFormat="yy-mm-dd" showIcon class="w-full" @update:modelValue="applyDates" /></div>
        <div><label class="filter-label">Cliente</label><Select v-model="filters.cliente_id" :options="clients" optionLabel="label" optionValue="value" filter showClear class="w-full" @change="applyFilters" /></div>
        <div><label class="filter-label">Finca</label><Select v-model="filters.finca_id" :options="farms" optionLabel="label" optionValue="value" filter showClear class="w-full" @change="onFarmFilter" /></div>
        <div><label class="filter-label">Zona</label><Select v-model="filters.zona_id" :options="zones" optionLabel="label" optionValue="value" filter showClear class="w-full" @change="onZoneFilter" /></div>
        <div><label class="filter-label">Sector geográfico</label><Select v-model="filters.sector_id" :options="filteredSectors" optionLabel="label" optionValue="value" filter showClear class="w-full" @change="applyFilters" /></div>
        <div><label class="filter-label">Sector de finca</label><Select v-model="filters.finca_sector_id" :options="fincaSectors" optionLabel="label" optionValue="value" filter showClear class="w-full" @change="applyFilters" /></div>
        <div><label class="filter-label">Producto</label><Select v-model="filters.product_id" :options="products" optionLabel="label" optionValue="value" filter showClear class="w-full" @change="applyFilters" /></div>
        <div v-if="!authStore.isFitosanitario"><label class="filter-label">ID del autor</label><InputNumber v-model="filters.created_by_user_id" class="w-full" fluid :useGrouping="false" @update:modelValue="applyFilters" /></div>
      </div>
      <div class="mt-4 flex justify-end"><Button label="Limpiar filtros" icon="pi pi-filter-slash" text @click="clearFilters" /></div>
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <DataTable
        :value="orders"
        :loading="ordersQuery.isLoading.value || ordersQuery.isFetching.value"
        lazy paginator :first="(filters.page - 1) * filters.per_page" :rows="filters.per_page"
        :totalRecords="pagination.total" :rowsPerPageOptions="[10, 20, 50, 100]"
        :sortField="filters.sort_field" :sortOrder="filters.sort_order === 'asc' ? 1 : -1"
        dataKey="id" stripedRows responsiveLayout="scroll" @page="onPage" @sort="onSort"
      >
        <Column field="code" header="Código" sortable><template #body="{ data }"><span class="font-mono font-bold">{{ data.code }}</span></template></Column>
        <Column field="order_date" header="Fecha orden" sortable><template #body="{ data }">{{ dateOnly(data.order_date) }}</template></Column>
        <Column field="application_date" header="Aplicación" sortable><template #body="{ data }">{{ dateOnly(data.application_date) }}</template></Column>
        <Column field="owner_name" header="Propietario"><template #body="{ data }"><div>{{ data.owner_name }}</div><small class="text-slate-500">{{ data.location_name }}</small></template></Column>
        <Column field="finca" header="Finca" sortable><template #body="{ data }">{{ data.finca?.name || '-' }}</template></Column>
        <Column field="zona" header="Zona / Sector" sortable><template #body="{ data }"><div>{{ data.zona?.name || '-' }}</div><small class="text-slate-500">{{ data.sector?.name || data.finca_sector?.name || data.fincaSector?.name || '-' }}</small></template></Column>
        <Column field="hectares" header="Hectáreas" sortable><template #body="{ data }">{{ Number(data.hectares).toFixed(2) }} ha</template></Column>
        <Column field="phytosanitary_name" header="Técnico"><template #body="{ data }">{{ data.phytosanitary_name || '-' }}</template></Column>
        <Column header="Planificación">
          <template #body="{ data }"><Tag :severity="statusSeverity(data.planning_summary.status)" :value="statusLabel(data.planning_summary.status)" /><small class="mt-1 block text-slate-500">{{ data.planning_summary.allocated_hectares }} / {{ data.planning_summary.total_hectares }} ha</small></template>
        </Column>
        <Column header="Acciones" frozen alignFrozen="right">
          <template #body="{ data }"><div class="flex gap-1">
            <Button icon="pi pi-eye" text rounded v-tooltip.top="'Ver detalle'" @click="openDetail(data.id)" />
            <Button icon="pi pi-file-pdf" text rounded severity="secondary" v-tooltip.top="'Descargar PDF'" :loading="downloadingId === data.id" @click="downloadPdf(data)" />
            <Button v-if="canMutateOrder(data, authStore.user)" icon="pi pi-pencil" text rounded severity="secondary" v-tooltip.top="'Editar'" @click="openEdit(data.id)" />
            <Button v-if="canMutateOrder(data, authStore.user)" icon="pi pi-trash" text rounded severity="danger" v-tooltip.top="'Eliminar'" @click="confirmDelete(data)" />
          </div></template>
        </Column>
        <template #empty><div class="py-12 text-center text-slate-500">No se encontraron órdenes.</div></template>
      </DataTable>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { fumigationOrdersApi } from '@/api/fumigationOrders'
import { clientesApi } from '@/api/clientes'
import { fincasApi } from '@/api/fincas'
import { zonaApi } from '@/api/zonas'
import { sectorsApi } from '@/api/sectors'
import { fincaSectorsApi } from '@/api/fincaSectors'
import { productsApi } from '@/api/products'
import { useAuthStore } from '@/stores/auth'
import { canMutateOrder, dateOnly, filtersToQuery, parseLocalDate, queryToFilters } from '@/utils/fumigationOrders'
import type { FumigationOrder, FumigationOrderFilters, PlanningStatus } from '@/types/fumigationOrder'
import Button from 'primevue/button'; import Column from 'primevue/column'; import DataTable from 'primevue/datatable'
import DatePicker from 'primevue/datepicker'; import InputNumber from 'primevue/inputnumber'; import InputText from 'primevue/inputtext'
import Select from 'primevue/select'; import Tag from 'primevue/tag'

const route = useRoute(); const router = useRouter(); const authStore = useAuthStore(); const confirm = useConfirm(); const toast = useToast(); const queryClient = useQueryClient()
const initial = queryToFilters(route.query)
const filters = reactive<FumigationOrderFilters>({ ...initial })
const searchInput = ref(filters.search || '')
const dateFilters = reactive({ orderFrom: parseLocalDate(filters.order_date_from), orderTo: parseLocalDate(filters.order_date_to), applicationFrom: parseLocalDate(filters.application_date_from), applicationTo: parseLocalDate(filters.application_date_to) })
const downloadingId = ref<number | null>(null)
let searchTimer: ReturnType<typeof setTimeout> | undefined

const clientsQuery = useQuery({ queryKey: ['clientes'], queryFn: async () => (await clientesApi.getAll()).data })
const farmsQuery = useQuery({ queryKey: ['farms'], queryFn: async () => (await fincasApi.getAll()).data })
const zonesQuery = useQuery({ queryKey: ['zonas'], queryFn: async () => (await zonaApi.getAll()).data })
const sectorsQuery = useQuery({ queryKey: ['sectors'], queryFn: async () => (await sectorsApi.getAll()).data })
const productsQuery = useQuery({ queryKey: ['products'], queryFn: async () => (await productsApi.getAll()).data })
const fincaSectorsQuery = useQuery({ queryKey: ['finca-sectors-filter', computed(() => filters.finca_id)], enabled: computed(() => !!filters.finca_id), queryFn: async () => (await fincaSectorsApi.getForFinca(filters.finca_id!)).data })
const clients = computed(() => (clientsQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const farms = computed(() => (farmsQuery.data.value || []).filter(x => !filters.cliente_id || x.cliente_id === filters.cliente_id).map(x => ({ value: x.id, label: x.name })))
const zones = computed(() => (zonesQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const filteredSectors = computed(() => (sectorsQuery.data.value || []).filter(x => !filters.zona_id || x.zona_id === filters.zona_id).map(x => ({ value: x.id, label: x.name })))
const fincaSectors = computed(() => (fincaSectorsQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const products = computed(() => { const data = productsQuery.data.value; const list = !data ? [] : Array.isArray(data) ? data : data.data; return list.map(x => ({ value: x.id, label: x.name })) })
const planningStatuses = [{ label: 'Sin planificar', value: 'unplanned' }, { label: 'Parcial', value: 'partially_scheduled' }, { label: 'Completa', value: 'fully_scheduled' }]

const ordersQuery = useQuery({ queryKey: ['fumigation-orders', computed(() => ({ ...filters }))], queryFn: async () => (await fumigationOrdersApi.getAll(filters)).data })
const orders = computed(() => ordersQuery.data.value?.data || [])
const pagination = computed(() => ({ total: ordersQuery.data.value?.total || 0 }))

watch(searchInput, value => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { filters.search = value.trim() || undefined; applyFilters() }, 350) })
function syncUrl() { router.replace({ query: filtersToQuery(filters) }) }
function applyFilters() { filters.page = 1; syncUrl() }
function applyDates() { filters.order_date_from = dateOnly(dateFilters.orderFrom) || undefined; filters.order_date_to = dateOnly(dateFilters.orderTo) || undefined; filters.application_date_from = dateOnly(dateFilters.applicationFrom) || undefined; filters.application_date_to = dateOnly(dateFilters.applicationTo) || undefined; applyFilters() }
function onFarmFilter() { filters.finca_sector_id = undefined; applyFilters() }
function onZoneFilter() { filters.sector_id = undefined; applyFilters() }
function onPage(event: any) { filters.page = event.page + 1; filters.per_page = event.rows; syncUrl() }
function onSort(event: any) { filters.sort_field = event.sortField; filters.sort_order = event.sortOrder === 1 ? 'asc' : 'desc'; filters.page = 1; syncUrl() }
function clearFilters() { Object.assign(filters, queryToFilters({})); searchInput.value = ''; Object.assign(dateFilters, { orderFrom: null, orderTo: null, applicationFrom: null, applicationTo: null }); syncUrl() }
function openDetail(id: number) { router.push({ name: 'fumigation-orders-detail', params: { id } }) }
function openEdit(id: number) { router.push({ name: 'fumigation-orders-edit', params: { id } }) }
function statusLabel(value: PlanningStatus) { return ({ unplanned: 'Sin planificar', partially_scheduled: 'Parcial', fully_scheduled: 'Completa' })[value] }
function statusSeverity(value: PlanningStatus) { return value === 'fully_scheduled' ? 'success' : value === 'partially_scheduled' ? 'warn' : 'secondary' }

async function downloadPdf(order: FumigationOrder) {
  downloadingId.value = order.id
  try { const response = await fumigationOrdersApi.downloadPdf(order.id); const url = URL.createObjectURL(response.data); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `orden_fumigacion_${order.code}.pdf`; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 60000) }
  catch { toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo descargar el PDF.', life: 4000 }) }
  finally { downloadingId.value = null }
}
function confirmDelete(order: FumigationOrder) {
  confirm.require({ header: 'Eliminar orden', message: `¿Eliminar la orden ${order.code}?`, icon: 'pi pi-exclamation-triangle', rejectLabel: 'Cancelar', acceptLabel: 'Eliminar', acceptClass: 'p-button-danger', accept: async () => {
    try { await fumigationOrdersApi.delete(order.id); await queryClient.invalidateQueries({ queryKey: ['fumigation-orders'] }); toast.add({ severity: 'success', summary: 'Eliminada', detail: 'La orden fue eliminada.', life: 3000 }) }
    catch (error: any) { toast.add({ severity: 'error', summary: 'No se pudo eliminar', detail: error.response?.data?.code === 'ORDER_HAS_SCHEDULES' ? 'La orden tiene planificaciones vinculadas.' : error.response?.data?.message || 'Ocurrió un error.', life: 5000 }) }
  } })
}
</script>

<style scoped>.filter-label { display: block; margin-bottom: .4rem; font-size: .8rem; font-weight: 600; color: #475569; }</style>
