<template>
  <div class="rounded-xl bg-slate-100 p-3 sm:p-5">
    <article class="mx-auto max-w-4xl rounded-sm border border-slate-300 bg-white p-5 text-slate-800 shadow-sm sm:p-8" aria-label="Orden de fumigación aérea">
      <header class="mb-6 grid items-center gap-4 border-b-2 border-emerald-800 pb-5 sm:grid-cols-[1fr_2fr_1fr]">
        <div class="text-lg font-bold text-emerald-900">Agripac S. A.</div>
        <h2 class="text-xl font-bold leading-tight sm:text-center">ORDEN DE<br class="hidden sm:block" /> FUMIGACIÓN AÉREA</h2>
        <div class="text-sm sm:text-right"><span class="block text-xs uppercase tracking-wide text-slate-500">Aplicación</span><strong>Semana {{ applicationWeek }}</strong></div>
      </header>

      <dl class="grid gap-x-6 text-sm sm:grid-cols-2">
        <div v-for="field in fields" :key="field.label" class="flex flex-wrap gap-x-2 border-b border-dotted border-slate-300 py-2.5"><dt class="font-semibold">{{ field.label }}:</dt><dd class="min-w-0 break-words">{{ field.value || '—' }}</dd></div>
      </dl>

      <p class="my-6 text-sm leading-7">
        El Departamento Técnico de Agripac S. A. recomienda la fumigación aérea para el día
        <strong>{{ formattedDate(order.application_date) }}</strong>, a un galonaje de
        <strong>{{ decimal(order.gallons_per_hectare) }} gal/ha</strong> en
        <strong>{{ mixtures[order.mixture_type] }}</strong>, correspondiente al ciclo N.º
        <strong>{{ order.cycle_number ?? '—' }}</strong>, con una frecuencia de
        <strong>{{ order.frequency_days ?? '—' }}</strong> días.
      </p>

      <section aria-labelledby="order-mixing-instructions">
        <h3 id="order-mixing-instructions" class="text-sm font-bold underline underline-offset-4">INSTRUCCIÓN A SEGUIR:</h3>
        <p class="mb-3 mt-2 text-sm text-slate-600">El orden para el proceso de mezcla de los productos será el siguiente:</p>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[540px] border-collapse text-sm">
            <thead><tr class="bg-emerald-50"><th class="document-cell" scope="col">N.º</th><th class="document-cell text-left" scope="col">Producto</th><th class="document-cell text-right" scope="col">Dosis/ha</th><th class="document-cell text-right" scope="col">Ha</th><th class="document-cell" scope="col">Unidad</th><th class="document-cell text-right" scope="col">Total</th></tr></thead>
            <tbody><tr v-for="product in orderedProducts" :key="product.sequence"><td class="document-cell text-center">{{ product.sequence }}</td><td class="document-cell font-medium">{{ product.product_name }}</td><td class="document-cell text-right tabular-nums">{{ decimal(product.dose, 3) }}</td><td class="document-cell text-right tabular-nums">{{ decimal(product.hectares) }}</td><td class="document-cell text-center">{{ product.unit }}</td><td class="document-cell text-right tabular-nums">{{ decimal(product.quantity) }}</td></tr><tr v-if="!orderedProducts.length"><td colspan="6" class="document-cell py-5 text-center text-slate-500">Sin productos registrados.</td></tr></tbody>
          </table>
        </div>
      </section>

      <section class="mt-6 min-h-28 border-b border-slate-300 pb-4">
        <h3 class="mb-2 text-sm font-bold">Observaciones:</h3>
        <p class="whitespace-pre-wrap break-words text-sm leading-6">{{ order.observations || 'Sin observaciones.' }}</p>
      </section>

      <div class="mt-8 grid gap-8 text-sm sm:grid-cols-2">
        <section>
          <div class="flex h-28 items-center justify-center">
            <img v-if="signatureUrl && !signatureFailed" :src="signatureUrl" alt="Firma del técnico fitosanitario" class="max-h-28 max-w-full object-contain" @error="signatureFailed = true" />
            <span v-else class="text-xs text-slate-400">{{ signatureFailed ? 'No se pudo cargar la firma.' : 'Sin firma registrada.' }}</span>
          </div>
          <h3 class="border-t border-slate-500 pt-2 text-xs font-bold">TÉCNICO FITOSANITARIO · AGRIPAC</h3>
          <p class="mt-2">Nombre: {{ order.phytosanitary_name || 'Sin nombre registrado' }}</p>
        </section>
        <section>
          <div class="hidden h-28 sm:block" aria-hidden="true" />
          <h3 class="border-t border-slate-500 pt-2 text-xs font-bold">RECIBIDO POR</h3>
          <p class="mt-2">Nombre: <span class="inline-block w-40 border-b border-slate-300" /></p>
          <p class="mt-2">Cargo: <span class="inline-block w-44 border-b border-slate-300" /></p>
        </section>
      </div>
      <footer class="mt-6 border-t border-slate-100 pt-3 text-right text-xs text-slate-500">Planificación: {{ decimal(order.planning_summary.allocated_hectares) }} de {{ decimal(order.planning_summary.total_hectares) }} ha asignadas.</footer>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getISOWeek } from 'date-fns'
import type { FumigationOrder } from '@/types/fumigationOrder'
import { dateOnly, parseLocalDate, resolveApiAssetUrl } from '@/utils/fumigationOrders'

const props = defineProps<{ order: FumigationOrder }>()
const mixtures = { suspension: 'suspensión', emulsion: 'emulsión', water: 'agua', foliar: 'foliar' }
const decimal = (value: number | string, digits = 2) => Number(value).toLocaleString('es-EC', { minimumFractionDigits: digits, maximumFractionDigits: digits })
const formattedDate = (value: string) => dateOnly(value).split('-').reverse().join('/')
const applicationWeek = computed(() => {
  const day = parseLocalDate(props.order.application_date)
  return day ? getISOWeek(day) : '—'
})
const fields = computed(() => [
  { label: 'Fecha de orden', value: formattedDate(props.order.order_date) },
  { label: 'Propietario', value: props.order.owner_name },
  { label: 'Finca', value: props.order.finca?.name },
  { label: 'Ubicación', value: props.order.location_name },
  { label: 'Hectáreas', value: decimal(props.order.hectares) },
  { label: 'Zona', value: props.order.zona?.name },
  { label: 'Sector geográfico', value: props.order.sector?.name },
  { label: 'Sector de finca', value: (props.order.finca_sector ?? props.order.fincaSector)?.name },
])
const orderedProducts = computed(() => [...props.order.products].sort((a, b) => a.sequence - b.sequence))
const signatureUrl = computed(() => resolveApiAssetUrl(props.order.phytosanitary_signature_url))
const signatureFailed = ref(false)
watch(signatureUrl, () => { signatureFailed.value = false })
</script>

<style scoped>
.document-cell { border: 1px solid #cbd5e1; padding: 0.65rem 0.75rem; }
</style>
