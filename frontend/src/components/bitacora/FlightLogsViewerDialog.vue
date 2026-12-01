<script setup lang="ts">
import { computed } from 'vue'
import Dialog from 'primevue/dialog'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import type { Flight } from '@/types/schedule'

const props = defineProps<{
  visible: boolean
  flights: Flight[]
  pilotName?: string
  aircraftName?: string
}>()

const emit = defineEmits(['update:visible'])

const sortedFlights = computed(() => {
  return [...props.flights].sort((a, b) => (a.tacometro_salida || 0) - (b.tacometro_salida || 0))
})

function formatDuration(minutes: number) {
  if (!minutes) return '0 min'
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`
}

function formatNumber(val: any) {
  if (val === null || val === undefined) return '-'
  const num = typeof val === 'string' ? parseFloat(val) : val
  return isNaN(num) ? '-' : num.toFixed(2)
}
</script>

<template>
  <Dialog
    :visible="visible"
    @update:visible="emit('update:visible', $event)"
    modal
    header="Detalle de Vuelos (Piernas)"
    :style="{ width: '600px' }"
    :draggable="false"
  >
    <div class="mb-4 flex flex-col gap-1">
      <div class="flex items-center gap-2">
        <span class="text-slate-500 text-sm font-medium">Piloto:</span>
        <span class="text-blue-700 font-bold">{{ pilotName || '-' }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-slate-500 text-sm font-medium">Aeronave:</span>
        <span class="text-slate-800 font-bold">{{ aircraftName || '-' }}</span>
      </div>
    </div>

    <DataTable :value="sortedFlights" stripedRows size="small" class="text-sm">
      <Column field="flight_number" header="#" style="width: 50px"></Column>
      <Column header="Tacómetro Salida">
        <template #body="{ data }">
          <span class="font-mono">{{ formatNumber(data.tacometro_salida) }}</span>
        </template>
      </Column>
      <Column header="Tacómetro Llegada">
        <template #body="{ data }">
          <span class="font-mono">{{ formatNumber(data.tacometro_llegada) }}</span>
        </template>
      </Column>
      <Column header="Duración">
        <template #body="{ data }">
          {{ formatDuration(data.duration) }}
        </template>
      </Column>
      <Column header="Hectáreas">
        <template #body="{ data }">
          {{ formatNumber(data.hectares) }} has
        </template>
      </Column>
      
      <template #empty>
        <div class="text-center py-6 text-slate-400 italic">
          No hay registros de vuelo para esta jornada.
        </div>
      </template>
    </DataTable>

    <template #footer>
      <Button label="Cerrar" icon="pi pi-times" @click="emit('update:visible', false)" severity="secondary" text />
    </template>
  </Dialog>
</template>
