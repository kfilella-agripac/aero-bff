<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import type { Flight } from '@/types/schedule'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Message from 'primevue/message'
import Tag from 'primevue/tag'
import FlightDialog from './FlightDialog.vue'
import BlockScheduleDialog from '@/components/schedules/BlockScheduleDialog.vue'
import { flightsApi } from '@/api/flights'
import { schedulesApi } from '@/api/schedules'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{
  scheduleId: number
  flights: Flight[]
  approvalStatus: string
  isBlocked?: boolean
  blockReason?: string | null
  novedadTipoName?: string | null
  novedadDocuments?: Array<{ id: number; filename: string; path: string; url?: string; mime_type: string }>
  hasPreflight?: boolean
}>()

const emit = defineEmits(['updated'])
const toast = useToast()
const authStore = useAuthStore()

const showDialog = ref(false)
const selectedFlight = ref<Flight | null>(null)
const loading = ref(false)
const fetchingStatus = ref(false)
const canAddFlights = ref(true)
const isAuthorized = ref(true)
const isApproved = computed(() => props.approvalStatus !== 'pending')
const operationWarnings = ref<string[]>([])

const canManageBlock = computed(() => authStore.isAdmin || authStore.isJefePlataforma || authStore.isJefePista)
const showBlockDialog = ref(false)
const blockDialogMode = ref<'block' | 'unblock'>('block')

function resolveDocumentUrl(doc: { path: string; url?: string }): string {
  if (doc.url) return doc.url
  const prefix = import.meta.env.VITE_S3_PUBLIC_URL || ''
  if (doc.path.startsWith('http')) return doc.path
  return `${prefix}/${doc.path}`.replace(/\/+/g, '/').replace(/^https:\//, 'https://')
}

function openBlockDialog() {
  blockDialogMode.value = 'block'
  showBlockDialog.value = true
}

function openUnblockDialog() {
  blockDialogMode.value = 'unblock'
  showBlockDialog.value = true
}

onMounted(async () => {
  await checkStatus()
})

async function checkStatus() {
  fetchingStatus.value = true
  try {
    const [tacoResponse, opResponse] = await Promise.all([
      flightsApi.latestTacometer(props.scheduleId),
      schedulesApi.getOperationStatus(props.scheduleId)
    ])

    if (tacoResponse.data.success) {
      canAddFlights.value = tacoResponse.data.data.can_add_flights
    }

    isAuthorized.value = opResponse.data.is_authorized
    operationWarnings.value = opResponse.data.warnings
  } catch (error) {
    console.error('Error checking flight schedule status:', error)
  } finally {
    fetchingStatus.value = false
  }
}

function formatDuration(decimal: number): string {
  if (!decimal || decimal < 0) return '00:00'
  const totalMinutes = Math.round(decimal * 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
}

function minutesToHHmm(minutes: number): string {
  if (minutes === undefined || minutes === null || minutes < 0) return '00:00'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

function openCreate() {
  selectedFlight.value = null
  showDialog.value = true
}

function openEdit(flight: Flight) {
  selectedFlight.value = flight
  showDialog.value = true
}

async function confirmDelete(flight: Flight) {
  if (!confirm('¿Está seguro de eliminar este vuelo?')) return
  
  loading.value = true
  try {
    await flightsApi.delete(flight.id)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Vuelo eliminado correctamente',
      life: 3000
    })
    emit('updated')
  } catch (error) {
    console.error(error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo eliminar el vuelo',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mt-4">
    <div v-if="isBlocked" class="mb-4">
      <Message severity="error" icon="pi pi-ban" :closable="false">
        <div class="flex items-center justify-between gap-3">
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-2">
              <span class="font-bold text-red-800">Vuelo Bloqueado: no se ejecutará.</span>
              <Tag v-if="novedadTipoName" severity="danger" :value="novedadTipoName" />
            </div>
            <span v-if="blockReason" class="text-sm text-slate-700 font-medium">{{ blockReason }}</span>
            <div v-if="novedadDocuments && novedadDocuments.length > 0" class="mt-2 flex flex-wrap items-center gap-2">
              <span class="text-xs font-bold text-slate-600">Adjuntos:</span>
              <a
                v-for="doc in novedadDocuments"
                :key="doc.id"
                :href="resolveDocumentUrl(doc)"
                target="_blank"
                class="text-xs text-blue-600 hover:underline flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-200"
              >
                <i class="pi pi-paperclip text-[10px]"></i>
                {{ doc.filename }}
              </a>
            </div>
          </div>
          <Button
            v-if="canManageBlock"
            label="Desbloquear"
            icon="pi pi-lock-open"
            size="small"
            severity="secondary"
            outlined
            @click="openUnblockDialog"
          />
        </div>
      </Message>
    </div>

    <div v-if="!isApproved" class="mb-4">
      <Message severity="info" icon="pi pi-lock" :closable="false">
        <span class="font-bold">Planificación en Borrador:</span>
        No se pueden registrar vuelos hasta que la planificación semanal sea aprobada por un administrador.
      </Message>
    </div>

    <div v-if="isApproved && !isAuthorized" class="mb-4">
      <Message severity="warn" icon="pi pi-exclamation-triangle" :closable="false">
        <div class="flex flex-col gap-1">
          <span class="font-bold">Advertencia de Operación:</span>
          <ul class="list-disc list-inside m-0 text-sm">
            <li v-for="w in operationWarnings" :key="w">{{ w }}</li>
          </ul>
        </div>
      </Message>
    </div>

    <div class="flex items-center justify-between mb-4">
      <div class="flex flex-col">
        <h3 class="text-lg font-semibold text-slate-800">Vuelos de la Jornada</h3>
        <p v-if="!canAddFlights && !fetchingStatus" class="text-amber-600 text-xs font-medium flex items-center gap-1">
          <i class="pi pi-lock text-[10px]"></i>
          Bloqueado: existen registros de vuelo en programaciones posteriores.
        </p>
      </div>
      <div class="flex gap-2">
        <Button
          v-if="canManageBlock && !isBlocked"
          label="Vuelo no se Ejecutará"
          icon="pi pi-ban"
          size="small"
          severity="danger"
          outlined
          @click="openBlockDialog"
          :disabled="hasPreflight"
          v-tooltip.top="hasPreflight ? 'No se puede bloquear: ya existe un prevuelo asociado' : ''"
        />
        <Button
          label="Agregar Vuelo"
          icon="pi pi-plus"
          size="small"
          severity="info"
          @click="openCreate"
          :disabled="!canAddFlights || !isAuthorized || !isApproved || fetchingStatus || isBlocked"
          :loading="fetchingStatus"
        />
      </div>
    </div>

    <DataTable :value="flights" stripedRows size="small" class="text-sm" sortField="tacometro_salida" :sortOrder="1">
      <Column field="flight_number" header="#" style="width: 50px" />
      <Column field="tacometro_salida" header="Taco. Salida" sortable />
      <Column field="tacometro_llegada" header="Taco. Llegada" sortable />
      <Column field="hectares" header="Hectáreas">
        <template #body="{ data }">
          {{ data.hectares || '-' }}
        </template>
      </Column>
      <Column header="Duración">
        <template #body="{ data }">
          {{ data.duration ? minutesToHHmm(data.duration) : formatDuration(data.tacometro_llegada - data.tacometro_salida) }}
        </template>
      </Column>
      <Column field="notes" header="Notas" />
      <Column header="Acciones" style="width: 100px">
        <template #body="{ data }">
          <div class="flex gap-2">
            <Button
              icon="pi pi-pencil"
              text
              rounded
              size="small"
              @click="openEdit(data)"
              :disabled="!canAddFlights || !isApproved || isBlocked"
            />
            <Button
              icon="pi pi-trash"
              text
              rounded
              size="small"
              severity="danger"
              @click="confirmDelete(data)"
              :disabled="!canAddFlights || !isApproved || isBlocked"
            />
          </div>
        </template>
      </Column>
      <template #empty>
        <div class="text-center p-4 text-slate-500">
          No hay vuelos registrados para esta jornada.
        </div>
      </template>
    </DataTable>

    <FlightDialog
      v-if="showDialog"
      v-model:visible="showDialog"
      :schedule-id="scheduleId"
      :flight="selectedFlight"
      @saved="emit('updated')"
    />

    <BlockScheduleDialog
      v-if="showBlockDialog"
      v-model:visible="showBlockDialog"
      :schedule-id="scheduleId"
      :mode="blockDialogMode"
      @blocked="emit('updated')"
      @unblocked="emit('updated')"
    />
  </div>
</template>
