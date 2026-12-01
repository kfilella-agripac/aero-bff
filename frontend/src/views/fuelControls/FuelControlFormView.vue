<template>
  <div class="mx-auto max-w-[1500px] p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">{{ isEdit ? 'Editar control de combustible' : 'Nuevo control de combustible' }}</h1>
        <p class="mt-1 text-slate-600">OPE-0022 V.03.09.2023 · El consecutivo se asigna al guardar</p>
      </div>
      <Button label="Volver" icon="pi pi-arrow-left" severity="secondary" outlined @click="goBack" />
    </div>

    <div v-if="reportQuery.isLoading.value" class="space-y-4"><Skeleton height="12rem" /><Skeleton height="24rem" /></div>
    <form v-else class="space-y-6" @submit.prevent="submit">
      <Message v-if="globalError" severity="error" :closable="false">{{ globalError }}</Message>

      <section class="rounded-xl border border-slate-200 bg-white p-6">
        <h2 class="mb-5 text-lg font-bold text-slate-800">Datos generales</h2>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <FormField label="Fecha" required :error="errors.report_date"><InputText v-model="form.report_date" type="date" class="w-full" /></FormField>
          <FormField label="Aeronave" required :error="errors.aeronave_id"><Select v-model="form.aeronave_id" :options="aircraftOptions" optionLabel="label" optionValue="value" filter class="w-full" /></FormField>
          <FormField label="Pista" required :error="errors.pista_id"><Select v-model="form.pista_id" :options="runwayOptions" optionLabel="label" optionValue="value" filter class="w-full" /></FormField>
          <FormField label="Combustible" required :error="errors.fuel_type"><Select v-model="form.fuel_type" :options="fuelTypes" optionLabel="label" optionValue="value" class="w-full" /></FormField>
          <FormField label="Piloto" required :error="errors.piloto_id"><Select v-model="form.piloto_id" :options="pilotOptions" optionLabel="label" optionValue="value" filter class="w-full" /></FormField>
          <FormField label="Mecánico" required :error="errors.mecanico_id"><Select v-model="form.mecanico_id" :options="mechanicOptions" optionLabel="label" optionValue="value" filter class="w-full" /></FormField>
          <FormField label="TAC inicial" required :error="errors.tachometer_start"><InputNumber v-model="form.tachometer_start" :min="0" :minFractionDigits="2" :maxFractionDigits="2" fluid /></FormField>
          <FormField label="TAC final" required :error="errors.tachometer_end"><InputNumber v-model="form.tachometer_end" :min="0" :minFractionDigits="2" :maxFractionDigits="2" fluid /></FormField>
          <FormField label="Remanente final (GLS)" required :error="errors.closing_remaining_gallons"><InputNumber v-model="form.closing_remaining_gallons" :min="0" :minFractionDigits="2" :maxFractionDigits="2" fluid /></FormField>
          <div class="rounded-lg bg-slate-50 p-3"><div class="text-xs font-semibold uppercase text-slate-500">Horas</div><div class="text-xl font-bold">{{ decimal(totals.total_hours) }}</div></div>
          <div class="rounded-lg bg-slate-50 p-3"><div class="text-xs font-semibold uppercase text-slate-500">Consumo</div><div class="text-xl font-bold">{{ decimal(totals.consumed_gallons) }} GLS</div></div>
          <div class="rounded-lg bg-slate-50 p-3"><div class="text-xs font-semibold uppercase text-slate-500">Promedio</div><div class="text-xl font-bold">{{ totals.average_consumption_gph == null ? '-' : decimal(totals.average_consumption_gph) + ' GLS/H' }}</div></div>
        </div>
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-4">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h2 class="text-lg font-bold text-slate-800">Vuelos y mediciones</h2><p class="text-sm text-slate-500">El vínculo con Flight es opcional. El balance usa el remanente de la fila siguiente.</p></div>
          <Button label="Agregar fila" icon="pi pi-plus" outlined @click="addEntry" />
        </div>
        <small v-if="errors.entries" class="mb-2 block text-red-500">{{ errors.entries }}</small>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[1350px] border-collapse text-sm">
            <thead><tr class="bg-slate-100 text-left text-xs uppercase text-slate-600">
              <th class="cell w-12">#</th><th class="cell w-44">Flight opcional</th><th class="cell">Salida</th><th class="cell">Llegada</th>
              <th class="cell">Espera min.</th><th class="cell">Remanente A</th><th class="cell">Abastecido B</th>
              <th class="cell">Disponible</th><th class="cell">Consumo</th><th class="cell">Esperado</th><th class="cell">Diferencia</th>
              <th class="cell w-56">Observación / justificación</th><th class="cell w-28"></th>
            </tr></thead>
            <tbody>
              <tr v-for="(entry, index) in form.entries" :key="entryKeys[index]" :class="{ 'bg-amber-50': calculation(index).mismatch }">
                <td class="cell font-bold">{{ index + 1 }}</td>
                <td class="cell">
                  <Select
                    v-model="entry.flight_id"
                    :options="flightOptions(entry.flight_id)"
                    optionLabel="label"
                    optionValue="value"
                    showClear
                    class="w-full"
                    :disabled="!canLoadFlights"
                    :loading="flightsQuery.isFetching.value"
                    @update:modelValue="selectFlight(entry, $event)"
                  />
                  <FieldError :value="entryError(index, 'flight_id')" />
                </td>
                <td class="cell"><InputText v-model="entry.departure_time" type="time" class="w-full" /><FieldError :value="entryError(index, 'departure_time')" /></td>
                <td class="cell"><InputText v-model="entry.arrival_time" type="time" class="w-full" @change="recalculateTimesFrom(index + 1)" /><FieldError :value="entryError(index, 'arrival_time')" /></td>
                <td class="cell"><InputNumber v-model="entry.load_wait_minutes" :min="0" fluid @update:modelValue="updateWait(index, $event)" /><FieldError :value="entryError(index, 'load_wait_minutes')" /></td>
                <td class="cell"><InputNumber v-model="entry.remaining_gallons" :min="0" :maxFractionDigits="2" fluid /><FieldError :value="entryError(index, 'remaining_gallons')" /></td>
                <td class="cell"><InputNumber v-model="entry.supplied_gallons" :min="0" :maxFractionDigits="2" fluid /><FieldError :value="entryError(index, 'supplied_gallons')" /></td>
                <td class="cell font-semibold">{{ decimal(calculation(index).available) }}</td>
                <td class="cell"><InputNumber v-model="entry.consumed_gallons" :min="0" :maxFractionDigits="2" fluid /><FieldError :value="entryError(index, 'consumed_gallons')" /></td>
                <td class="cell font-semibold">{{ decimal(calculation(index).expected) }}</td>
                <td class="cell"><Tag :value="signed(calculation(index).difference)" :severity="calculation(index).mismatch ? 'warn' : 'success'" /></td>
                <td class="cell">
                  <Textarea v-if="entry.load_wait_minutes > 8" v-model="entry.load_wait_reason" rows="2" autoResize class="mb-2 w-full" placeholder="Justificación de espera mayor a 8 minutos (obligatoria)" />
                  <FieldError :value="entryError(index, 'load_wait_reason')" />
                  <Textarea v-model="entry.observations" rows="2" autoResize class="w-full" placeholder="Observaciones" />
                  <Textarea v-if="calculation(index).mismatch" v-model="entry.balance_mismatch_reason" rows="2" autoResize class="mt-2 w-full" placeholder="Justificación obligatoria" />
                  <FieldError :value="entryError(index, 'balance_mismatch_reason')" />
                </td>
                <td class="cell whitespace-nowrap">
                  <Button icon="pi pi-arrow-up" text rounded :disabled="index === 0" @click="move(index, -1)" />
                  <Button icon="pi pi-arrow-down" text rounded :disabled="index === form.entries.length - 1" @click="move(index, 1)" />
                  <Button icon="pi pi-trash" text rounded severity="danger" :disabled="form.entries.length === 1" @click="removeEntry(index)" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div class="summary"><span>Espera</span><strong>{{ totals.load_wait_minutes }} min</strong></div>
          <div class="summary"><span>Espera equivalente</span><strong>{{ decimal(totals.load_wait_gallons) }} GLS</strong></div>
          <div class="summary"><span>Abastecido</span><strong>{{ decimal(totals.supplied_gallons) }} GLS</strong></div>
          <div class="summary"><span>Consumido</span><strong>{{ decimal(totals.consumed_gallons) }} GLS</strong></div>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div class="rounded-xl border border-slate-200 bg-white p-5">
          <h2 class="mb-3 font-bold text-slate-800">Firma del mecánico</h2>
          <SignaturePadField :existingUrl="report?.mechanic_signature_url" @change="mechanicSignature = $event" @remove="removeMechanicSignature = $event" />
          <FieldError :value="errors.mechanic_signature" />
        </div>
        <div class="rounded-xl border border-slate-200 bg-white p-5">
          <h2 class="mb-3 font-bold text-slate-800">Firma del piloto</h2>
          <SignaturePadField :existingUrl="report?.pilot_signature_url" @change="pilotSignature = $event" @remove="removePilotSignature = $event" />
          <FieldError :value="errors.pilot_signature" />
        </div>
      </section>

      <div class="flex justify-end gap-3">
        <Button label="Cancelar" severity="secondary" outlined @click="goBack" />
        <Button type="submit" :label="isEdit ? 'Guardar cambios' : 'Crear control'" icon="pi pi-check" :loading="saving" />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { fuelControlsApi } from '@/api/fuelControls'
import { aircraftApi } from '@/api/aircraft'
import { pistasApi } from '@/api/pistas'
import { pilotsApi } from '@/api/pilots'
import { mecanicoApi } from '@/api/mecanico'
import { emptyFuelEntry, entryCalculation, fuelControlTotals, normalizeFuelErrors, recalculateFuelTimes } from '@/utils/fuelControls'
import type { FuelControlEntry, FuelControlPayload, FuelControlReport } from '@/types/fuelControl'
import SignaturePadField from '@/components/fumigationOrders/SignaturePadField.vue'
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'

const FormField = defineComponent({
  props: { label: String, required: Boolean, error: String },
  setup: (props, { slots }) => () => h('label', { class: 'block' }, [
    h('span', { class: 'mb-2 block text-sm font-semibold text-slate-700' }, props.label + (props.required ? ' *' : '')),
    slots.default?.(), props.error ? h('small', { class: 'mt-1 block text-red-500' }, props.error) : null,
  ]),
})
const FieldError = defineComponent({ props: { value: String }, setup: props => () => props.value ? h('small', { class: 'mt-1 block text-red-500' }, props.value) : null })

const route = useRoute()
const router = useRouter()
const toast = useToast()
const confirm = useConfirm()
const queryClient = useQueryClient()
const reportId = computed(() => Number(route.params.id) || 0)
const isEdit = computed(() => reportId.value > 0)
const hydrated = ref(false)
const saving = ref(false)
const errors = ref<Record<string, string>>({})
const globalError = ref('')
const mechanicSignature = ref<string>()
const pilotSignature = ref<string>()
const removeMechanicSignature = ref(false)
const removePilotSignature = ref(false)
let nextKey = 2
const entryKeys = ref([1])
const form = reactive<FuelControlPayload>({
  report_date: new Date().toISOString().slice(0, 10), aeronave_id: null, pista_id: null, piloto_id: null, mecanico_id: null,
  fuel_type: 'avgas', tachometer_start: null, tachometer_end: null, closing_remaining_gallons: null, entries: [emptyFuelEntry()],
})

const reportQuery = useQuery({
  queryKey: computed(() => ['fuel-control', reportId.value]),
  enabled: isEdit,
  queryFn: async () => (await fuelControlsApi.getById(reportId.value)).data,
})
const report = computed(() => reportQuery.data.value)
const aircraftQuery = useQuery({ queryKey: ['aircraft-fuel-options'], queryFn: async () => (await aircraftApi.getAll()).data })
const runwayQuery = useQuery({ queryKey: ['runway-fuel-options'], queryFn: async () => (await pistasApi.getActive()).data })
const pilotQuery = useQuery({ queryKey: ['pilot-fuel-options'], queryFn: async () => (await pilotsApi.getAll()).data })
const mechanicQuery = useQuery({ queryKey: ['mechanic-fuel-options'], queryFn: async () => (await mecanicoApi.getAll()).data })
const aircraftOptions = computed(() => (aircraftQuery.data.value || []).map(x => ({ value: x.id, label: (x.name || x.model) + ' · ' + x.registration })))
const runwayOptions = computed(() => (runwayQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const pilotOptions = computed(() => (pilotQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const mechanicOptions = computed(() => (mechanicQuery.data.value || []).map(x => ({ value: x.id, label: x.name })))
const fuelTypes = [{ value: 'avgas', label: 'AVGas' }, { value: 'jp1', label: 'JP1' }]
const canLoadFlights = computed(() => !!form.report_date && !!form.aeronave_id && !!form.pista_id && !!form.piloto_id)
const flightsQuery = useQuery({
  queryKey: computed(() => ['eligible-fuel-flights', form.report_date, form.aeronave_id, form.pista_id, form.piloto_id, reportId.value]),
  enabled: canLoadFlights,
  queryFn: async () => (await fuelControlsApi.eligibleFlights({
    report_date: form.report_date, aeronave_id: form.aeronave_id!, pista_id: form.pista_id!, piloto_id: form.piloto_id!,
    report_id: isEdit.value ? reportId.value : undefined,
  })).data,
})
const totals = computed(() => fuelControlTotals(form))

watch(report, value => { if (value && !hydrated.value) hydrate(value) }, { immediate: true })
watch(() => [form.report_date, form.aeronave_id, form.pista_id, form.piloto_id] as const, (filters, previousFilters) => {
  if (hydrated.value || !previousFilters || filters.every((value, index) => value === previousFilters[index])) return

  form.entries.forEach(entry => {
    if (entry.flight_id) {
      entry.flight_id = null
      entry.departure_time = ''
      entry.arrival_time = ''
    }
  })
})
watch(() => form.aeronave_id, (id, old) => {
  if (!id || id === old || hydrated.value) return
  const aircraft = aircraftQuery.data.value?.find(x => x.id === id)
  if (aircraft) {
    form.fuel_type = aircraft.aircraft_type === 'thrush' ? 'jp1' : 'avgas'
    form.tachometer_start = Number(aircraft.tacometro)
    form.tachometer_end = Number(aircraft.tacometro)
  }
})

function hydrate(value: FuelControlReport) {
  hydrated.value = true
  form.report_date = value.report_date.slice(0, 10)
  form.aeronave_id = value.aeronave_id; form.pista_id = value.pista_id; form.piloto_id = value.piloto_id; form.mecanico_id = value.mecanico_id
  form.fuel_type = value.fuel_type; form.tachometer_start = Number(value.tachometer_start); form.tachometer_end = Number(value.tachometer_end)
  form.closing_remaining_gallons = Number(value.closing_remaining_gallons)
  form.entries = value.entries.map(entry => ({
    ...entry, departure_time: entry.departure_time.slice(0, 5), arrival_time: entry.arrival_time.slice(0, 5),
    load_wait_minutes: Number(entry.load_wait_minutes), remaining_gallons: Number(entry.remaining_gallons),
    supplied_gallons: Number(entry.supplied_gallons), consumed_gallons: Number(entry.consumed_gallons),
  }))
  entryKeys.value = form.entries.map(() => nextKey++)
  setTimeout(() => { hydrated.value = false }, 0)
}
function calculation(index: number) { return entryCalculation(form.entries, index, form.closing_remaining_gallons) }
function addEntry() { form.entries.push(emptyFuelEntry()); entryKeys.value.push(nextKey++) }
function removeEntry(index: number) { form.entries.splice(index, 1); entryKeys.value.splice(index, 1); recalculateTimesFrom(index) }
function move(index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= form.entries.length) return
  const entry = form.entries.splice(index, 1)[0]; form.entries.splice(target, 0, entry)
  const key = entryKeys.value.splice(index, 1)[0]; entryKeys.value.splice(target, 0, key)
  recalculateTimesFrom(Math.min(index, target))
}
function flightOptions(current: number | null) {
  const selectedElsewhere = new Set(form.entries.map(x => x.flight_id).filter(id => id && id !== current))
  return (flightsQuery.data.value || []).filter(x => !selectedElsewhere.has(x.id)).map(x => ({
    value: x.id,
    label: 'Vuelo ' + x.flight_number
      + (x.departure_time && x.arrival_time ? ' · ' + x.departure_time + '–' + x.arrival_time : '')
      + ' · TAC ' + x.tacometro_salida + '–' + x.tacometro_llegada,
  }))
}
function selectFlight(entry: FuelControlEntry, flightId: number | null) {
  entry.flight_id = flightId
  if (!flightId) return

  const flight = flightsQuery.data.value?.find(candidate => candidate.id === flightId)
  if (!flight) return
  if (flight.departure_time) entry.departure_time = flight.departure_time
  if (flight.arrival_time) entry.arrival_time = flight.arrival_time
  const index = form.entries.indexOf(entry)
  recalculateTimesFrom(index)
}
function updateWait(index: number, value: number | null) {
  form.entries[index].load_wait_minutes = Number(value || 0)
  recalculateTimesFrom(index)
}
function recalculateTimesFrom(index: number) {
  recalculateFuelTimes(form.entries, index, flightsQuery.data.value || [])
}
function entryError(index: number, field: string) { return errors.value['entries.' + index + '.' + field] }
function decimal(value: unknown) { return Number(value || 0).toFixed(2) }
function signed(value: number) { return (value > 0 ? '+' : '') + decimal(value) }
function goBack() { router.push(isEdit.value ? { name: 'fuel-controls-detail', params: { id: reportId.value } } : { name: 'fuel-controls' }) }

function submit() {
  errors.value = {}; globalError.value = ''
  form.entries.forEach((entry, index) => { if (calculation(index).mismatch && !entry.balance_mismatch_reason?.trim()) errors.value['entries.' + index + '.balance_mismatch_reason'] = 'Justifique el descuadre.' })
  form.entries.forEach((entry, index) => { if (entry.load_wait_minutes > 8 && !entry.load_wait_reason?.trim()) errors.value['entries.' + index + '.load_wait_reason'] = 'Justifique la espera mayor a 8 minutos.' })
  if (Object.keys(errors.value).length) { globalError.value = 'Revise las justificaciones obligatorias.'; return }
  const replacesSignature = !!report.value && (
    (!!report.value.mechanic_signature_url && !!mechanicSignature.value)
    || (!!report.value.pilot_signature_url && !!pilotSignature.value)
  )
  if (replacesSignature) {
    confirm.require({
      header: 'Reemplazar firma',
      message: 'Se reemplazará permanentemente una firma existente. ¿Desea guardar los cambios?',
      rejectLabel: 'Cancelar',
      acceptLabel: 'Reemplazar y guardar',
      accept: persist,
    })
    return
  }
  void persist()
}

async function persist() {
  saving.value = true
  try {
    const payload: FuelControlPayload = {
      ...form, entries: form.entries.map(entry => ({ ...entry })),
      mechanic_signature: mechanicSignature.value, pilot_signature: pilotSignature.value,
      remove_mechanic_signature: removeMechanicSignature.value, remove_pilot_signature: removePilotSignature.value,
      expected_revision: isEdit.value ? report.value?.content_revision : undefined,
    }
    const response = isEdit.value ? await fuelControlsApi.update(reportId.value, payload) : await fuelControlsApi.create(payload)
    queryClient.setQueryData(['fuel-control', response.data.id], response.data)
    await queryClient.invalidateQueries({ queryKey: ['fuel-controls'] })
    await queryClient.invalidateQueries({ queryKey: ['eligible-fuel-flights'] })
    toast.add({ severity: 'success', summary: 'Guardado', detail: 'El control de combustible fue guardado.', life: 3000 })
    await router.push({ name: 'fuel-controls-detail', params: { id: response.data.id } })
  } catch (error: any) {
    if (error?.response?.status === 409 && error?.response?.data?.code === 'FUEL_CONTROL_STALE') {
      globalError.value = 'Otro usuario modificó este control. Recargue la página antes de volver a guardar.'
      return
    }
    errors.value = normalizeFuelErrors(error)
    globalError.value = error?.response?.data?.message || 'No se pudo guardar el control. Revise los datos.'
  } finally { saving.value = false }
}
</script>

<style scoped>
.cell { border: 1px solid #e2e8f0; padding: .5rem; vertical-align: top; }
.summary { display: flex; flex-direction: column; border-radius: .5rem; background: #f8fafc; padding: .75rem; }
.summary span { font-size: .75rem; text-transform: uppercase; color: #64748b; }
</style>
