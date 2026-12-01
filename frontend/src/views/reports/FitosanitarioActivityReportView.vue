<template>
  <div class="min-w-0 space-y-5 p-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Actividad fitosanitaria</h1>
        <p class="mt-1 text-sm text-slate-500">Órdenes registradas por los fitosanitarios durante cada semana.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button label="Descargar Excel" icon="pi pi-file-excel" outlined :disabled="!report || loading || pendingChanges" :loading="exporting" @click="downloadExcel" />
        <Button v-if="auth.isAdmin" label="Enviar reporte semanal" icon="pi pi-envelope" :disabled="!report || !report.is_complete || loading || pendingChanges" :loading="sending" @click="confirmSend = true" />
      </div>
    </header>

    <div class="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-900">
      Cada lunes a las 08:00 (Ecuador), todos los administradores y jefes de pista reciben el consolidado de la semana anterior, incluidas las órdenes sin pista.
    </div>
    <form class="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4" @submit.prevent="loadReport">
      <label class="grid gap-2 text-sm font-medium text-slate-700">Semana
        <Select v-model="week" :options="weekOptions" optionLabel="label" optionValue="value" filter filterPlaceholder="Buscar semana" emptyFilterMessage="No se encontraron semanas" emptyMessage="No hay semanas disponibles" dropdownIcon="pi pi-calendar" aria-label="Semana del reporte" class="min-w-52" />
      </label>
      <label class="grid min-w-64 gap-2 text-sm font-medium text-slate-700">Fitosanitario
        <Select v-model="technician" :options="options" optionLabel="name" optionValue="id" showClear filter placeholder="Todos los fitosanitarios" />
      </label>
      <Button label="Consultar" type="submit" icon="pi pi-search" :loading="loading" />
      <p v-if="pendingChanges" class="text-sm text-amber-700">Pulse Consultar para aplicar los filtros.</p>
    </form>
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <Message v-if="notice" severity="success" :closable="true" @close="notice = ''">{{ notice }}</Message>
    <div v-if="loading" role="status" class="p-6 text-slate-500">Cargando actividad semanal…</div>

    <template v-if="report && !loading">
      <div class="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
        <span>{{ date(report.period.start) }} al {{ date(report.period.end) }} · {{ !report.is_complete ? 'Semana en curso' : report.is_snapshot ? 'Reporte guardado al momento del envío' : 'Consulta actual' }}</span>
        <span>Generado {{ datetime(report.generated_at) }} · Ecuador</span>
      </div>
      <p v-if="!report.is_complete" class="text-sm text-slate-500">Puede consultar y descargar la actividad registrada hasta ahora. El envío semanal estará disponible al cerrar la semana.</p>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="stat in stats" :key="stat.label" class="rounded-xl border border-slate-200 bg-white p-5"><strong class="text-3xl text-emerald-800">{{ stat.value }}</strong><p class="mt-1 text-sm text-slate-500">{{ stat.label }}</p></div>
      </div>
      <Message v-if="!report.orders.length" severity="info" :closable="false">No se registraron órdenes de fumigación para este período y filtro.</Message>
      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <h2 class="p-4 font-bold text-slate-900">Resumen por fitosanitario</h2>
        <DataTable :value="report.technicians" stripedRows scrollable tableStyle="min-width: 850px">
          <template #empty>Sin fitosanitarios para mostrar.</template>
          <Column field="name" header="Fitosanitario" sortable />
          <Column field="orders_count" header="Órdenes" sortable />
          <Column field="hectares" header="Ha solicitadas" sortable><template #body="{ data }">{{ number(data.hectares) }}</template></Column>
          <Column field="farms_count" header="Fincas distintas" />
          <Column field="last_registered_at" header="Último registro"><template #body="{ data }">{{ data.last_registered_at ? datetime(data.last_registered_at) : 'Sin actividad' }}</template></Column>
          <Column field="unplanned" header="Sin planificar" />
          <Column field="partially_scheduled" header="Parcial" />
          <Column field="fully_scheduled" header="Completa" />
        </DataTable>
      </section>
      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <h2 class="p-4 font-bold text-slate-900">Órdenes de fumigación</h2>
        <DataTable :value="report.orders" paginator :rows="10" :rowsPerPageOptions="[10, 25, 50]" stripedRows scrollable tableStyle="min-width: 1100px" dataKey="id">
          <template #empty>Sin órdenes registradas.</template>
          <Column field="created_at" header="Registro" sortable><template #body="{ data }">{{ datetime(data.created_at) }}</template></Column>
          <Column field="order_date" header="Fecha de orden"><template #body="{ data }">{{ date(data.order_date) }}</template></Column>
          <Column field="application_date" header="Aplicación prevista"><template #body="{ data }">{{ date(data.application_date) }}</template></Column>
          <Column field="phytosanitary_name" header="Fitosanitario" />
          <Column field="finca" header="Finca" />
          <Column field="hectares" header="Ha solicitadas"><template #body="{ data }">{{ number(data.hectares) }}</template></Column>
          <Column field="planning_status" header="Planificación"><template #body="{ data }">{{ planningLabels[data.planning_status as ActivityOrder['planning_status']] }}</template></Column>
          <Column header="Acciones"><template #body="{ data }"><Button icon="pi pi-eye" text rounded aria-label="Ver orden de fumigación" v-tooltip.top="'Ver orden de fumigación'" @click="openOrder(data)" /></template></Column>
        </DataTable>
      </section>
      <p class="text-xs text-slate-500">La semana corresponde a la fecha de registro. Las hectáreas solicitadas no representan hectáreas ejecutadas.</p>
    </template>

    <section class="rounded-xl border border-slate-200 bg-white p-4">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 class="font-bold text-slate-900">Historial de envíos</h2><Button label="Actualizar historial" icon="pi pi-refresh" text :loading="historyLoading" @click="loadHistory(historyPage)" /></div>
      <Message v-if="historyError" severity="error" :closable="false">{{ historyError }}</Message>
      <p v-if="!history.length && !historyLoading" class="text-sm text-slate-500">Todavía no se han generado envíos semanales.</p>
      <details v-for="item in history" :key="item.id" class="border-t border-slate-100 py-3">
        <summary class="cursor-pointer text-sm font-medium text-slate-800">{{ date(item.week_start) }} al {{ date(item.week_end) }} · {{ item.summary.orders_count }} órdenes · {{ item.deliveries.filter(d => d.status === 'sent').length }} / {{ item.deliveries.length }} entregas</summary>
        <div class="my-3 flex flex-wrap gap-2"><Button label="Descargar reporte guardado" icon="pi pi-download" outlined size="small" @click="downloadSnapshot(item)" /><Button v-if="auth.isAdmin" label="Reintentar pendientes" icon="pi pi-refresh" outlined size="small" :loading="sending" @click="retry(item.id)" /></div>
        <p v-if="!item.deliveries.length" class="text-sm text-slate-500">Sin destinatarios disponibles al generar el reporte.</p>
        <div class="overflow-x-auto"><table v-if="item.deliveries.length" class="w-full text-left text-sm"><thead><tr class="bg-slate-50"><th class="p-2">Destinatario</th><th class="p-2">Estado</th><th class="p-2">Intentos</th><th class="p-2">Entregado</th><th class="p-2">Detalle</th></tr></thead><tbody><tr v-for="delivery in item.deliveries" :key="delivery.id" class="border-t border-slate-100"><td class="p-2">{{ delivery.recipient_name }}<span class="block text-xs text-slate-500">{{ delivery.recipient_email }}</span></td><td class="p-2">{{ deliveryLabels[delivery.status] }}</td><td class="p-2">{{ delivery.attempts }}</td><td class="p-2">{{ datetime(delivery.sent_at) }}</td><td class="p-2">{{ delivery.last_error || '—' }}</td></tr></tbody></table></div>
      </details>
      <div v-if="historyLastPage > 1" class="mt-4 flex items-center justify-end gap-3"><Button label="Anterior" text :disabled="historyPage <= 1 || historyLoading" @click="loadHistory(historyPage - 1)" /><span class="text-sm">{{ historyPage }} / {{ historyLastPage }}</span><Button label="Siguiente" text :disabled="historyPage >= historyLastPage || historyLoading" @click="loadHistory(historyPage + 1)" /></div>
    </section>

    <Dialog v-model:visible="confirmSend" modal header="Enviar reporte semanal" :style="{ width: '32rem' }">
      <p>Se enviará el consolidado completo de la semana consultada a todos los administradores y jefes de pista, sin aplicar el filtro de fitosanitario.</p>
      <p class="mt-3 text-sm text-slate-500">Si ya existe un reporte guardado, se conserva su contenido y se reintentan únicamente las entregas pendientes.</p>
      <template #footer><Button label="Cancelar" text @click="confirmSend = false" /><Button label="Enviar" icon="pi pi-envelope" :loading="sending" @click="sendReport" /></template>
    </Dialog>
    <Dialog :visible="selected !== null" modal header="Orden de fumigación" :style="{ width: '64rem', maxWidth: '96vw' }" @update:visible="closeOrder">
      <div v-if="orderLoading" role="status" class="flex h-80 items-center justify-center gap-3 text-slate-500"><i class="pi pi-spin pi-spinner" aria-hidden="true" />Cargando orden de fumigación…</div>
      <div v-else-if="orderError" class="space-y-4 py-6"><Message severity="error" :closable="false">{{ orderError }}</Message><Button label="Reintentar" icon="pi pi-refresh" outlined @click="selected && openOrder(selected)" /></div>
      <FumigationOrderDocument v-else-if="documentOrder" :order="documentOrder" />
      <Message v-if="orderDownloadError" severity="error" :closable="false" class="mt-3">{{ orderDownloadError }}</Message>
      <template #footer><Button label="Cerrar" severity="secondary" text @click="closeOrder" /><Button label="Descargar PDF" icon="pi pi-download" :disabled="!documentOrder" :loading="downloadingOrderPdf" @click="downloadOrderPdf" /></template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import Select from 'primevue/select'
import { useAuthStore } from '@/stores/auth'
import { fumigationOrdersApi } from '@/api/fumigationOrders'
import FumigationOrderDocument from '@/components/fumigationOrders/FumigationOrderDocument.vue'
import type { FumigationOrder } from '@/types/fumigationOrder'
import { fitosanitarioReportsApi as api, type ActivityFilters, type ActivityHistory, type ActivityOrder, type ActivityReport } from '@/api/fitosanitarioReports'
import { activityWeekFilters, activityWeekOptions, currentActivityWeek } from '@/utils/activityWeek'

const auth = useAuthStore()
const maxWeek = currentActivityWeek()
const weekOptions = activityWeekOptions(maxWeek)
const week = ref(maxWeek)
const technician = ref<number | null>(null)
const report = ref<ActivityReport | null>(null)
const applied = ref<ActivityFilters | null>(null)
const options = ref<{ id: number; name: string }[]>([])
const selected = ref<ActivityOrder | null>(null)
const documentOrder = ref<FumigationOrder | null>(null)
const orderLoading = ref(false), orderError = ref(''), downloadingOrderPdf = ref(false)
const orderDownloadError = ref('')
let orderRequest = 0
const loading = ref(false), exporting = ref(false), sending = ref(false), confirmSend = ref(false)
const error = ref(''), notice = ref(''), historyError = ref(''), historyLoading = ref(false)
const history = ref<ActivityHistory[]>([]), historyPage = ref(1), historyLastPage = ref(1)
const planningLabels = { unplanned: 'Sin planificar', partially_scheduled: 'Parcial', fully_scheduled: 'Completa' }
const deliveryLabels = { pending: 'Pendiente', sent: 'Entregado', failed: 'Fallido', skipped: 'Omitido' }
const filters = () => ({ ...activityWeekFilters(week.value), ...(technician.value ? { phytosanitary_user_id: technician.value } : {}) })
const pendingChanges = computed(() => {
  try { return applied.value !== null && JSON.stringify(filters()) !== JSON.stringify(applied.value) }
  catch { return true }
})
const number = (value: number) => value.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const date = (value: string) => value.split('-').reverse().join('/')
const datetime = (value: string | null) => value ? new Date(value).toLocaleString('es-EC', { timeZone: 'America/Guayaquil' }) : '—'
const stats = computed(() => report.value ? [
  { label: 'Órdenes registradas', value: report.value.summary.orders_count },
  { label: 'Ha solicitadas', value: number(report.value.summary.hectares) },
  { label: 'Técnicos con actividad', value: report.value.summary.active_technicians },
  { label: 'Fincas distintas', value: report.value.summary.farms_count },
] : [])

function closeOrder() {
  orderRequest++
  selected.value = null
  documentOrder.value = null
  orderLoading.value = false; orderError.value = ''; downloadingOrderPdf.value = false
  orderDownloadError.value = ''
}

async function openOrder(order: ActivityOrder) {
  closeOrder()
  selected.value = order
  const request = orderRequest
  orderLoading.value = true
  try {
    const { data } = await fumigationOrdersApi.getById(order.id)
    if (request !== orderRequest) return
    documentOrder.value = data
  } catch (failure) {
    if (request !== orderRequest) return
    const status = (failure as { response?: { status?: number } }).response?.status
    orderError.value = status === 404 ? 'La orden ya no está disponible.' : 'No se pudo cargar la orden. Vuelve a intentarlo.'
  } finally {
    if (request === orderRequest) orderLoading.value = false
  }
}

async function downloadOrderPdf() {
  if (!documentOrder.value || downloadingOrderPdf.value) return
  const request = orderRequest
  downloadingOrderPdf.value = true
  orderDownloadError.value = ''
  try {
    const { data } = await fumigationOrdersApi.downloadPdf(documentOrder.value.id)
    if (request === orderRequest) save(data, 'orden_fumigacion.pdf')
  } catch {
    if (request === orderRequest) orderDownloadError.value = 'No se pudo descargar el PDF de la orden.'
  } finally {
    if (request === orderRequest) downloadingOrderPdf.value = false
  }
}

function message(failure: unknown): string {
  const e = failure as { response?: { data?: { errors?: Record<string, string[]>; message?: string } }; message?: string }
  return Object.values(e.response?.data?.errors ?? {}).flat().join(' ') || e.response?.data?.message || e.message || 'No se pudo completar la operación.'
}

async function loadReport() {
  if (loading.value) return
  loading.value = true; error.value = ''; closeOrder()
  try {
    const requested = filters()
    const { data } = await api.get(requested)
    report.value = data.data; options.value = data.data.technician_options; applied.value = requested
  } catch (failure) { report.value = null; error.value = message(failure) }
  finally { loading.value = false }
}

async function loadHistory(page = 1) {
  if (historyLoading.value) return
  historyLoading.value = true; historyError.value = ''
  try {
    const { data } = await api.history(page)
    history.value = data.data; historyPage.value = data.current_page; historyLastPage.value = data.last_page
  } catch (failure) { historyError.value = message(failure) }
  finally { historyLoading.value = false }
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function downloadExcel() {
  if (!applied.value) return
  exporting.value = true; error.value = ''
  try {
    const requested = { ...applied.value }
    const { data } = await api.excel(requested)
    const suffix = requested.phytosanitary_user_id ? `_tecnico_${requested.phytosanitary_user_id}` : ''
    save(data, `actividad_fitosanitaria_${requested.year}_S${String(requested.week).padStart(2, '0')}${suffix}.xlsx`)
  } catch (failure) { error.value = message(failure) }
  finally { exporting.value = false }
}

async function downloadSnapshot(item: ActivityHistory) {
  error.value = ''
  try { const { data } = await api.snapshotExcel(item.id); save(data, `actividad_fitosanitaria_${item.week_start}.xlsx`) }
  catch (failure) { error.value = message(failure) }
}

async function sendReport() {
  if (!applied.value || !report.value?.is_complete || pendingChanges.value || sending.value) return
  sending.value = true; error.value = ''; notice.value = ''
  try {
    const { year, week: number } = applied.value
    const { data } = await api.send({ year, week: number })
    notice.value = data.message; confirmSend.value = false
    await loadHistory(1)
  } catch (failure) { error.value = message(failure) }
  finally { sending.value = false }
}

async function retry(id: number) {
  if (sending.value) return
  sending.value = true; error.value = ''; notice.value = ''
  try { const { data } = await api.retry(id); notice.value = data.message; await loadHistory(historyPage.value) }
  catch (failure) { error.value = message(failure) }
  finally { sending.value = false }
}

onMounted(() => { loadReport(); loadHistory() })
onUnmounted(closeOrder)
</script>
