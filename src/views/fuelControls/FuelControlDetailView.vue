<template>
  <div class="mx-auto max-w-7xl p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">{{ report?.report_number || 'Control de combustible' }}</h1>
        <p class="mt-1 text-slate-600">OPE-0022 V.03.09.2023</p>
      </div>
      <div class="flex gap-2">
        <Button label="Volver" icon="pi pi-arrow-left" severity="secondary" outlined @click="router.push({ name: 'fuel-controls' })" />
        <Button v-if="report && !report.deleted_at" label="PDF" icon="pi pi-file-pdf" severity="secondary" :loading="downloading" @click="downloadPdf" />
        <Button v-if="report && !report.deleted_at" label="Editar" icon="pi pi-pencil" @click="router.push({ name: 'fuel-controls-edit', params: { id: report.id } })" />
      </div>
    </div>

    <div v-if="query.isLoading.value" class="space-y-4"><Skeleton height="12rem" /><Skeleton height="24rem" /></div>
    <Message v-else-if="query.isError.value" severity="error" :closable="false">No se pudo cargar el control.</Message>
    <template v-else-if="report">
      <Message v-if="report.modified_after_signature" severity="warn" :closable="false" class="mb-4">Este control fue modificado después de incorporarse una firma.</Message>
      <section class="mb-5 rounded-xl border border-slate-200 bg-white p-6">
        <div class="grid grid-cols-2 gap-5 md:grid-cols-4">
          <Info label="Fecha" :value="report.report_date.slice(0, 10)" />
          <Info label="Combustible" :value="report.fuel_type.toUpperCase()" />
          <Info label="Aeronave" :value="(report.aeronave?.name || '') + ' · ' + report.aeronave?.registration" />
          <Info label="Pista" :value="report.pista?.name" />
          <Info label="Piloto" :value="report.piloto?.name" />
          <Info label="Mecánico" :value="report.mecanico?.name" />
          <Info label="TAC inicial" :value="decimal(report.tachometer_start)" />
          <Info label="TAC final" :value="decimal(report.tachometer_end)" />
        </div>
      </section>

      <section class="mb-5 grid grid-cols-2 gap-3 md:grid-cols-6">
        <Metric label="Horas" :value="decimal(report.totals.total_hours)" />
        <Metric label="Espera" :value="report.totals.load_wait_minutes + ' min'" />
        <Metric label="Espera equivalente" :value="decimal(report.totals.load_wait_gallons) + ' GLS'" />
        <Metric label="Abastecido" :value="decimal(report.totals.supplied_gallons) + ' GLS'" />
        <Metric label="Consumido" :value="decimal(report.totals.consumed_gallons) + ' GLS'" />
        <Metric label="Promedio" :value="report.totals.average_consumption_gph == null ? '-' : decimal(report.totals.average_consumption_gph) + ' GLS/H'" />
      </section>

      <section class="mb-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <DataTable :value="report.entries" dataKey="id" stripedRows responsiveLayout="scroll">
          <Column field="row_number" header="#" />
          <Column header="Flight"><template #body="{ data }">{{ data.flight ? 'Vuelo ' + data.flight.flight_number : '-' }}</template></Column>
          <Column header="Horario"><template #body="{ data }">{{ data.departure_time.slice(0, 5) }} – {{ data.arrival_time.slice(0, 5) }}</template></Column>
          <Column field="load_wait_minutes" header="Espera min." />
          <Column header="Remanente"><template #body="{ data }">{{ decimal(data.remaining_gallons) }}</template></Column>
          <Column header="Abastecido"><template #body="{ data }">{{ decimal(data.supplied_gallons) }}</template></Column>
          <Column header="Disponible"><template #body="{ data }">{{ decimal(data.available_gallons) }}</template></Column>
          <Column header="Consumo"><template #body="{ data }">{{ decimal(data.consumed_gallons) }}</template></Column>
          <Column header="Esperado"><template #body="{ data }">{{ decimal(data.expected_consumption_gallons) }}</template></Column>
          <Column header="Diferencia"><template #body="{ data }"><Tag :value="signed(data.balance_difference_gallons)" :severity="data.has_balance_mismatch ? 'warn' : 'success'" /></template></Column>
          <Column header="Observaciones"><template #body="{ data }"><div>{{ data.observations || '-' }}</div><small v-if="data.load_wait_reason" class="mt-1 block">Justificación de espera: {{ data.load_wait_reason }}</small><small v-if="data.has_balance_mismatch" class="mt-1 block font-semibold text-amber-700">Ajuste: {{ data.balance_mismatch_reason }}</small></template></Column>
        </DataTable>
        <div class="border-t border-slate-200 p-4 text-sm"><strong>Remanente final:</strong> {{ decimal(report.closing_remaining_gallons) }} GLS</div>
      </section>

      <section class="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <SignatureCard title="Firma del mecánico" :name="report.mecanico?.name" :url="report.mechanic_signature_url || undefined" :signedAt="report.mechanic_signed_at || undefined" :uploadedBy="report.mechanic_signature_by?.name" />
        <SignatureCard title="Firma del piloto" :name="report.piloto?.name" :url="report.pilot_signature_url || undefined" :signedAt="report.pilot_signed_at || undefined" :uploadedBy="report.pilot_signature_by?.name" />
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        Creado por {{ report.created_by?.name || 'N/A' }} · Última actualización por {{ report.updated_by?.name || 'N/A' }} el {{ new Date(report.updated_at).toLocaleString() }}
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { useToast } from 'primevue/usetoast'
import { fuelControlsApi } from '@/api/fuelControls'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'

const Info = defineComponent({ props: { label: String, value: [String, Number] }, setup: props => () => h('div', [h('div', { class: 'text-xs font-semibold uppercase text-slate-500' }, props.label), h('div', { class: 'mt-1 font-semibold text-slate-800' }, String(props.value || '-'))]) })
const Metric = defineComponent({ props: { label: String, value: String }, setup: props => () => h('div', { class: 'rounded-xl border border-slate-200 bg-white p-4' }, [h('div', { class: 'text-xs font-semibold uppercase text-slate-500' }, props.label), h('div', { class: 'mt-1 text-lg font-bold text-slate-800' }, props.value)]) })
const SignatureCard = defineComponent({
  props: { title: String, name: String, url: String, signedAt: String, uploadedBy: String },
  setup: props => () => h('div', { class: 'rounded-xl border border-slate-200 bg-white p-5 text-center' }, [
    h('h2', { class: 'mb-3 font-bold text-slate-800' }, props.title),
    props.url ? h('img', { src: props.url, class: 'mx-auto max-h-28 max-w-full', alt: props.title }) : h('div', { class: 'py-8 text-slate-400' }, 'Sin firma'),
    h('div', { class: 'mt-3 border-t border-slate-300 pt-2 font-semibold' }, props.name || '-'),
    props.signedAt ? h('small', { class: 'text-slate-500' }, new Date(props.signedAt).toLocaleString()) : null,
    props.uploadedBy ? h('small', { class: 'block text-slate-500' }, 'Incorporada por ' + props.uploadedBy) : null,
  ]),
})

const route = useRoute()
const router = useRouter()
const toast = useToast()
const id = computed(() => Number(route.params.id))
const downloading = ref(false)
const query = useQuery({
  queryKey: computed(() => ['fuel-control', id.value]),
  queryFn: async () => (await fuelControlsApi.getById(id.value)).data,
  staleTime: 0,
})
const report = computed(() => query.data.value)
function decimal(value: unknown) { return Number(value || 0).toFixed(2) }
function signed(value: unknown) { const number = Number(value || 0); return (number > 0 ? '+' : '') + decimal(number) }
async function downloadPdf() {
  if (!report.value) return
  downloading.value = true
  try {
    const response = await fuelControlsApi.downloadPdf(report.value.id)
    const url = URL.createObjectURL(response.data); const link = document.createElement('a')
    link.href = url; link.download = 'control_combustible_' + report.value.report_number + '.pdf'; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  } catch { toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo descargar el PDF.', life: 4000 }) }
  finally { downloading.value = false }
}
</script>
