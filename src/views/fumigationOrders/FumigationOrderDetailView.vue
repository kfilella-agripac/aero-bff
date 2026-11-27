<template>
  <div class="p-6">
    <div v-if="orderQuery.isLoading.value" class="space-y-4"><Skeleton height="8rem" /><Skeleton height="20rem" /></div>
    <Message v-else-if="orderQuery.isError.value" severity="error" :closable="false">No se pudo cargar la orden solicitada.</Message>
    <template v-else-if="order">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <Button icon="pi pi-arrow-left" severity="secondary" text rounded @click="router.push({ name: 'fumigation-orders' })" />
          <div><h1 class="text-3xl font-bold text-slate-800">Orden #{{ order.code }}</h1><p class="mt-1 text-slate-600">Aplicación {{ dateOnly(order.application_date) }}</p></div>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button label="PDF" icon="pi pi-file-pdf" severity="secondary" outlined :loading="downloading" @click="downloadPdf" />
          <Button v-if="canEdit" label="Editar" icon="pi pi-pencil" outlined @click="router.push({ name: 'fumigation-orders-edit', params: { id: order.id } })" />
          <Button v-if="canEdit" label="Eliminar" icon="pi pi-trash" severity="danger" outlined @click="confirmDelete" />
        </div>
      </div>

      <div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div class="summary-card"><span>Total</span><strong>{{ summary.total_hectares }} ha</strong></div>
        <div class="summary-card"><span>Planificadas</span><strong class="text-blue-600">{{ summary.allocated_hectares }} ha</strong></div>
        <div class="summary-card"><span>Pendientes</span><strong class="text-amber-600">{{ summary.remaining_hectares }} ha</strong></div>
        <div class="summary-card"><span>Estado</span><Tag :severity="statusSeverity" :value="statusLabel" /></div>
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section class="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h2 class="mb-4 text-lg font-bold text-slate-800">Información general</h2>
          <dl class="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
            <Info label="Fecha de orden" :value="dateOnly(order.order_date)" /><Info label="Fecha de aplicación" :value="dateOnly(order.application_date)" />
            <Info label="Propietario" :value="order.owner_name" /><Info label="Finca" :value="order.finca?.name" /><Info label="Ubicación" :value="order.location_name" />
            <Info label="Zona" :value="order.zona?.name" /><Info label="Sector geográfico" :value="order.sector?.name" /><Info label="Sector de finca" :value="order.finca_sector?.name || order.fincaSector?.name" />
            <Info label="Mezcla" :value="mixtureLabel(order.mixture_type)" /><Info label="Galones/ha" :value="String(order.gallons_per_hectare)" />
            <Info label="Ciclo" :value="order.cycle_number ? String(order.cycle_number) : undefined" /><Info label="Frecuencia" :value="order.frequency_days ? `${order.frequency_days} días` : undefined" />
            <Info label="Técnico fitosanitario" :value="order.phytosanitary_name || undefined" /><Info label="Creada por" :value="order.created_by?.name || order.createdBy?.name" />
          </dl>
          <div v-if="order.observations" class="mt-5 rounded-lg bg-slate-50 p-4"><p class="text-xs font-semibold uppercase text-slate-500">Observaciones</p><p class="mt-1 whitespace-pre-line text-slate-700">{{ order.observations }}</p></div>
        </section>
        <section class="rounded-xl border border-slate-200 bg-white p-6">
          <h2 class="mb-4 text-lg font-bold text-slate-800">Firma fitosanitaria</h2>
          <div class="flex min-h-52 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-4">
            <img
              v-if="signatureImageUrl && !signatureLoadFailed"
              :src="signatureImageUrl"
              :alt="`Firma de ${order.phytosanitary_name || 'técnico fitosanitario'}`"
              class="max-h-44 max-w-full object-contain"
              @error="signatureLoadFailed = true"
            />
            <div v-else class="text-center text-slate-400">
              <i class="pi pi-pencil text-3xl"></i>
              <p class="mt-2">{{ signatureLoadFailed ? 'No se pudo cargar la firma' : 'Sin firma registrada' }}</p>
            </div>
          </div>
          <div class="mt-4 border-t border-slate-100 pt-4 text-center">
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Técnico fitosanitario</p>
            <p class="mt-1 font-semibold text-slate-800">{{ order.phytosanitary_name || 'Sin nombre registrado' }}</p>
          </div>
        </section>
      </div>

      <section class="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div class="border-b border-slate-100 p-5"><h2 class="text-lg font-bold text-slate-800">Productos</h2></div>
        <DataTable :value="order.products" dataKey="id" stripedRows>
          <Column field="sequence" header="#" /><Column field="product_name" header="Producto" /><Column field="unit" header="Unidad" />
          <Column field="dose" header="Dosis" /><Column field="hectares" header="Hectáreas" /><Column field="quantity" header="Cantidad definitiva" />
        </DataTable>
      </section>

      <section v-if="canPlan" class="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div><h2 class="text-lg font-bold text-slate-800">Planificaciones vinculadas</h2><p class="text-sm text-slate-500">Los productos se distribuyen proporcionalmente desde esta orden.</p></div>
          <div class="flex gap-2">
            <Button label="Vincular existente" icon="pi pi-link" outlined :disabled="summary.remaining_hectares <= 0" @click="openLinkDialog" />
            <Button label="Crear planificación" icon="pi pi-calendar-plus" :disabled="summary.remaining_hectares <= 0" @click="showCreateSchedule = true" />
          </div>
        </div>
        <DataTable :value="schedules" dataKey="id" stripedRows responsiveLayout="scroll">
          <Column field="scheduled_date" header="Fecha"><template #body="{ data }">{{ dateOnly(data.scheduled_date) }}</template></Column>
          <Column field="pista.name" header="Pista"><template #body="{ data }">{{ data.pista?.name || '-' }}</template></Column>
          <Column field="piloto.name" header="Piloto"><template #body="{ data }">{{ data.piloto?.name || '-' }}</template></Column>
          <Column field="aeronave.name" header="Aeronave"><template #body="{ data }">{{ data.aeronave?.name || '-' }}</template></Column>
          <Column field="hectares" header="Hectáreas" />
          <Column field="approval_status" header="Aprobación"><template #body="{ data }"><Tag :value="data.approval_status" :severity="data.approval_status === 'pending' ? 'warn' : 'success'" /></template></Column>
          <Column header="Productos"><template #body="{ data }"><div v-for="product in data.products || []" :key="product.id" class="text-xs">{{ product.name }}: {{ product.pivot?.quantity }} {{ product.unit }}</div></template></Column>
          <Column header="Acciones"><template #body="{ data }"><Button v-if="canUnlink(data)" icon="pi pi-link-slash" text rounded severity="danger" v-tooltip.top="'Desvincular'" @click="confirmUnlink(data)" /></template></Column>
          <template #empty><div class="py-10 text-center text-slate-500">Esta orden todavía no tiene planificaciones.</div></template>
        </DataTable>
      </section>

      <CreateScheduleDialog v-if="canPlan" v-model:visible="showCreateSchedule" :fumigationOrder="order" @created="refreshOrder" />

      <Dialog v-if="canPlan" v-model:visible="showLinkDialog" modal header="Vincular planificación pendiente" class="w-full max-w-2xl">
        <Message severity="info" :closable="false" class="mb-4">La ubicación se reemplazará con la de la orden y los productos serán generados automáticamente.</Message>
        <div class="space-y-4">
          <div><label class="field-label">Planificación</label><Select v-model="linkForm.schedule_id" :options="candidateOptions" optionLabel="label" optionValue="value" filter class="w-full" :loading="candidatesQuery.isLoading.value" :invalid="!!linkErrors.fumigation_order_id" @change="selectCandidate" /><small v-if="linkErrors.fumigation_order_id" class="text-red-500">{{ linkErrors.fumigation_order_id }}</small></div>
          <div><label class="field-label">Hectáreas</label><InputNumber v-model="linkForm.hectares" :min="0.01" :max="summary.remaining_hectares" :minFractionDigits="2" :maxFractionDigits="2" class="w-full" fluid :invalid="!!linkErrors.hectares" /><small v-if="linkErrors.hectares" class="text-red-500">{{ linkErrors.hectares }}</small></div>
        </div>
        <template #footer><Button label="Cancelar" severity="secondary" outlined @click="showLinkDialog = false" /><Button label="Vincular" icon="pi pi-link" :loading="linking" :disabled="!linkForm.schedule_id || !linkForm.hectares" @click="linkSchedule" /></template>
      </Dialog>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useConfirm } from 'primevue/useconfirm'; import { useToast } from 'primevue/usetoast'
import { fumigationOrdersApi } from '@/api/fumigationOrders'; import { schedulesApi } from '@/api/schedules'; import { useAuthStore } from '@/stores/auth'
import { canMutateOrder, dateOnly, normalizeLaravelErrors, resolveApiAssetUrl } from '@/utils/fumigationOrders'
import type { FlightSchedule } from '@/types/schedule'; import type { MixtureType } from '@/types/fumigationOrder'
import Button from 'primevue/button'; import Column from 'primevue/column'; import DataTable from 'primevue/datatable'; import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'; import Message from 'primevue/message'; import Select from 'primevue/select'; import Skeleton from 'primevue/skeleton'; import Tag from 'primevue/tag'
import CreateScheduleDialog from '@/components/schedules/CreateScheduleDialog.vue'

const Info = defineComponent({ props: { label: String, value: String }, setup(props) { return () => h('div', [h('dt', { class: 'text-xs font-semibold uppercase text-slate-500' }, props.label), h('dd', { class: 'mt-1 font-medium text-slate-800' }, props.value || '-')]) } })
const route = useRoute(); const router = useRouter(); const authStore = useAuthStore(); const confirm = useConfirm(); const toast = useToast(); const queryClient = useQueryClient()
const id = computed(() => Number(route.params.id)); const downloading = ref(false); const showCreateSchedule = ref(false); const showLinkDialog = ref(false); const linking = ref(false)
const linkErrors = ref<Record<string, string>>({}); const linkForm = reactive({ schedule_id: null as number | null, hectares: null as number | null })
const orderQuery = useQuery({ queryKey: ['fumigation-order', id], queryFn: async () => (await fumigationOrdersApi.getById(id.value)).data })
const order = computed(() => orderQuery.data.value); const summary = computed(() => order.value!.planning_summary)
const signatureImageUrl = computed(() => resolveApiAssetUrl(order.value?.phytosanitary_signature_url))
const signatureLoadFailed = ref(false)
watch(signatureImageUrl, () => { signatureLoadFailed.value = false })
const schedules = computed(() => order.value?.flight_schedules || order.value?.flightSchedules || [])
const canPlan = computed(() => authStore.isAdmin || authStore.isJefePista)
const canEdit = computed(() => !!order.value && canMutateOrder(order.value, authStore.user))
const statusLabel = computed(() => ({ unplanned: 'Sin planificar', partially_scheduled: 'Parcialmente planificada', fully_scheduled: 'Completamente planificada' })[summary.value.status])
const statusSeverity = computed(() => summary.value.status === 'fully_scheduled' ? 'success' : summary.value.status === 'partially_scheduled' ? 'warn' : 'secondary')

const candidatesQuery = useQuery({
  queryKey: ['schedules', 'link-candidates', id],
  enabled: computed(() => canPlan.value && showLinkDialog.value && !!order.value),
  queryFn: async () => (await schedulesApi.getAll({
    linkable_for_fumigation_order_id: order.value!.id,
    per_page: 100,
  })).data,
})
const candidates = computed<FlightSchedule[]>(() => {
  const currentOrder = order.value
  if (!currentOrder) return []
  const response = candidatesQuery.data.value as any; const list = response?.data || response || []
  return list.filter((s: any) => !s.fumigation_order_id
    && s.finca_id === currentOrder.finca_id
    && dateOnly(s.scheduled_date) >= dateOnly(currentOrder.order_date)
    && !s.flights?.length && !s.prevuelo_cessna && !s.prevuelo_thrush && !s.vuelo_dia)
})
const candidateOptions = computed(() => candidates.value.map(s => ({ value: s.id, label: `${dateOnly(s.scheduled_date)} · ${s.code || `Planificación ${s.id}`} · ${s.finca?.name || 'Sin finca'} · ${s.hectares || 0} ha` })))
function mixtureLabel(value: MixtureType) { return ({ suspension: 'Suspensión', emulsion: 'Emulsión', water: 'Agua', foliar: 'Foliar' })[value] }
function canUnlink(schedule: FlightSchedule) { return schedule.approval_status === 'pending' && !schedule.flights?.length && !schedule.prevuelo_cessna && !schedule.prevuelo_thrush }
function openLinkDialog() { linkForm.schedule_id = null; linkForm.hectares = null; linkErrors.value = {}; showLinkDialog.value = true }
function selectCandidate() { const selected = candidates.value.find(s => s.id === linkForm.schedule_id); linkForm.hectares = Math.min(Number(selected?.hectares || 0), summary.value.remaining_hectares) || summary.value.remaining_hectares }
async function refreshOrder() { await queryClient.invalidateQueries({ queryKey: ['fumigation-order', id] }); await orderQuery.refetch() }

async function linkSchedule() {
  if (!order.value || !linkForm.schedule_id || !linkForm.hectares) return
  linking.value = true; linkErrors.value = {}
  try { await schedulesApi.update(linkForm.schedule_id, { fumigation_order_id: order.value.id, finca_id: order.value.finca_id, zona_id: order.value.zona_id, sector_id: order.value.sector_id, finca_sector_id: order.value.finca_sector_id, hectares: linkForm.hectares }); showLinkDialog.value = false; await refreshOrder(); await queryClient.invalidateQueries({ queryKey: ['schedules'] }); toast.add({ severity: 'success', summary: 'Vinculada', detail: 'La planificación fue vinculada correctamente.', life: 3000 }) }
  catch (error: any) { linkErrors.value = normalizeLaravelErrors(error); toast.add({ severity: 'error', summary: 'No se pudo vincular', detail: error.response?.data?.message || 'Revisa los datos de la planificación.', life: 5000 }) }
  finally { linking.value = false }
}
function confirmUnlink(schedule: FlightSchedule) { confirm.require({ header: 'Desvincular planificación', message: 'Se eliminarán los productos generados desde la orden. ¿Deseas continuar?', rejectLabel: 'Cancelar', acceptLabel: 'Desvincular', accept: async () => { try { await schedulesApi.update(schedule.id, { fumigation_order_id: null }); await refreshOrder(); await queryClient.invalidateQueries({ queryKey: ['schedules'] }); toast.add({ severity: 'success', summary: 'Desvinculada', detail: 'La planificación quedó desvinculada.', life: 3000 }) } catch (error: any) { toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.errors?.fumigation_order_id?.[0] || error.response?.data?.message || 'No se pudo desvincular.', life: 5000 }) } } }) }
async function downloadPdf() { if (!order.value) return; downloading.value = true; try { const response = await fumigationOrdersApi.downloadPdf(order.value.id); const url = URL.createObjectURL(response.data); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `orden_fumigacion_${order.value.code}.pdf`; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 60000) } catch { toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo descargar el PDF.', life: 4000 }) } finally { downloading.value = false } }
function confirmDelete() { if (!order.value) return; confirm.require({ header: 'Eliminar orden', message: `¿Eliminar la orden ${order.value.code}?`, rejectLabel: 'Cancelar', acceptLabel: 'Eliminar', acceptClass: 'p-button-danger', accept: async () => { try { await fumigationOrdersApi.delete(order.value!.id); await queryClient.invalidateQueries({ queryKey: ['fumigation-orders'] }); router.push({ name: 'fumigation-orders' }) } catch (error: any) { toast.add({ severity: 'error', summary: 'No se pudo eliminar', detail: error.response?.data?.code === 'ORDER_HAS_SCHEDULES' ? 'Primero debes desvincular sus planificaciones.' : error.response?.data?.message || 'Ocurrió un error.', life: 5000 }) } } }) }
</script>

<style scoped>.summary-card { display:flex; min-height:7rem; flex-direction:column; justify-content:space-between; border:1px solid #e2e8f0; border-radius:.75rem; background:white; padding:1rem; } .summary-card span,.field-label { font-size:.8rem; font-weight:600; color:#64748b; } .summary-card strong { font-size:1.35rem; }</style>
