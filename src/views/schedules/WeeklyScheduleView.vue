<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Horario Semanal</h1>
        <p class="text-slate-600 mt-1">Administrar horarios de vuelo y asignaciones</p>
      </div>
      <div class="flex items-center gap-3">
        <!-- Indicador de estado de la semana -->
        <Tag 
          v-if="planningStatus === 'approved' || planningStatus === 'synced'"
          severity="success" 
          :value="planningStatus === 'synced' ? 'Semana Sincronizada' : 'Semana Aprobada'" 
          icon="pi pi-check-circle" 
          class="p-2 text-sm" 
        />

        <!-- Botón para Aprobar Semana (visible si hay vuelos pendientes por aprobar) -->
        <Button
          v-if="authStore.canApprove && hasPendingSchedules"
          label="Aprobar Semana"
          icon="pi pi-check-square"
          @click="confirmMassApproval"
          :loading="isApprovingMassive"
          class="bg-green-600 hover:bg-green-700 border-green-600"
          v-tooltip.top="'Aprobar vuelos pendientes y notificar por correo'"
        />

        <!-- Botón para Reenviar Correo (visible cuando la semana ya tiene aprobación) -->
        <Button
          v-if="authStore.canApprove && (planningStatus === 'approved' || planningStatus === 'synced')"
          label="Reenviar Correo"
          icon="pi pi-envelope"
          @click="resendApprovalEmail"
          :loading="isSendingEmail"
          severity="info"
          outlined
          v-tooltip.top="'Reenviar correo de aprobación con Excel adjunto'"
        />

        <!-- Botón Excel Por Pista (siempre disponible) -->
        <Button
          label="Excel Por Pista"
          icon="pi pi-file-excel"
          @click="downloadPistaExcel"
          :loading="isDownloadingExcel"
          severity="success"
          outlined
          v-tooltip.top="'Descargar formato simplificado por pista'"
        />

        <Button
          label="Vista de Lista"
          icon="pi pi-list"
          @click="$router.push('/schedules')"
          outlined
        />
        <Button
          label="Crear Vuelo"
          icon="pi pi-plus"
          @click="openCreateDialog"
          class="bg-blue-600 hover:bg-blue-700 border-blue-600"
        />
      </div>
    </div>

    <!-- Rejected Request Banner -->
    <div v-if="latestRequest?.status === 'rejected' && authStore.isJefePlataforma" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-4 shadow-sm">
      <div class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
        <i class="pi pi-times-circle text-red-600 text-xl"></i>
      </div>
      <div class="flex-grow">
        <p class="font-black text-red-900 uppercase">Solicitud de Edición Rechazada</p>
        <p class="text-red-800 text-sm mt-1">
          <span class="font-bold">Motivo del Administrador:</span> "{{ latestRequest.admin_notes || 'Sin observaciones adicionales' }}"
        </p>
        <p class="text-xs text-slate-700 mt-2 italic">
          Rechazado por {{ latestRequest.resolved_by?.name || 'Administrador' }} el {{ formatDateTime(latestRequest.resolved_at) }}
        </p>
      </div>
      <Button 
        label="Nueva Solicitud" 
        icon="pi pi-plus" 
        severity="danger" 
        @click="showUnlockDialog = true"
      />
    </div>

    <!-- Approved Request Banner (Informational) -->
    <div v-if="latestRequest?.status === 'approved' && authStore.isJefePlataforma && planningStatus === 'unlocked'" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-4 shadow-sm">
      <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
        <i class="pi pi-check-circle text-green-600 text-xl"></i>
      </div>
      <div class="flex-grow text-slate-900">
        <p class="font-black text-green-900 uppercase">Solicitud de Edición Aprobada</p>
        <p class="text-green-800 text-sm mt-1">
          <span class="font-bold">Observaciones del Administrador:</span> "{{ latestRequest.admin_notes || 'Vuelos desbloqueados correctamente' }}"
        </p>
        <p class="text-xs text-green-700 mt-2 italic">
          Aprobado por {{ latestRequest.resolved_by?.name || 'Administrador' }} el {{ formatDateTime(latestRequest.resolved_at) }}
        </p>
      </div>
    </div>

    <!-- Justification Banner -->
    <div v-if="planningStatus === 'unlock_requested' && latestRequest" class="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-4">
      <div class="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
        <i class="pi pi-info-circle text-amber-600 text-xl"></i>
      </div>
      <div class="flex-grow">
        <p class="font-bold text-amber-900">Solicitud de Edición Pendiente</p>
        <p class="text-amber-800 text-sm mt-1">
          <span class="font-semibold">Justificación:</span> {{ latestRequest.justification }}
        </p>
        <div v-if="latestRequest.specific_flight_ids && latestRequest.specific_flight_ids.length > 0" class="mt-3 flex flex-col gap-2">
          <p class="text-xs font-semibold text-amber-900 uppercase tracking-wider">Vuelos específicos:</p>
          <div 
            v-for="id in latestRequest.specific_flight_ids" 
            :key="id" 
            class="flex items-center gap-2 p-2 bg-white/50 border border-amber-200 rounded-lg cursor-pointer hover:bg-white transition-colors w-fit group"
            @click="viewFlightDetails(id)"
          >
            <i class="pi pi-calendar text-amber-600"></i>
            <span class="text-sm font-medium text-amber-900">{{ getFlightInfo(id) }}</span>
            <i class="pi pi-external-link text-xs text-amber-400 group-hover:text-amber-600 ml-2"></i>
          </div>
        </div>
        <p class="text-xs text-amber-700 mt-2 italic">
          Solicitado por {{ latestRequest.requested_by?.name || 'Usuario desconocido' }} el {{ formatDateTime(latestRequest.created_at) }}
        </p>
      </div>
      <div class="flex flex-col gap-2">
        <Button 
          v-if="authStore.isAdmin"
          label="Revisar" 
          icon="pi pi-eye" 
          severity="warn" 
          @click="showResolveDialog = true"
        />
        <Button 
          v-if="authStore.isJefePlataforma && latestRequest.status === 'pending'"
          label="Editar Solicitud" 
          icon="pi pi-pencil" 
          severity="warn" 
          outlined
          @click="showUnlockDialog = true"
        />
      </div>
    </div>

    <div v-if="planningStatus === 'unlocked' && (authStore.isAdmin || latestRequest?.status !== 'approved')" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-4">
      <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
        <i class="pi pi-unlock text-green-600 text-xl"></i>
      </div>
      <div>
        <p class="font-bold text-green-900">Semana Desbloqueada</p>
        <p class="text-green-800 text-sm">Ahora puedes editar los vuelos que aún no tienen actividad registrada. Al finalizar, recuerda volver a aprobar la semana.</p>
      </div>
    </div>

    <div class="flex items-center justify-center gap-3 mb-6">
      <Button
        icon="pi pi-chevron-left"
        @click="previousWeek"
        outlined
        rounded
        class="border-slate-300"
      />
      <div class="flex flex-col items-center gap-1">
        <div class="px-6 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
          Semana {{ currentWeek }}
        </div>
        <div class="px-6 py-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800">
          {{ weekRangeLabel }}
        </div>
      </div>
      <Button
        icon="pi pi-chevron-right"
        @click="nextWeek"
        outlined
        rounded
        class="border-slate-300"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div v-if="schedulesQuery.isLoading.value" class="p-6">
        <Skeleton height="400px" borderRadius="12px" />
      </div>
      <div v-else>
        <DataTable
          :value="schedules"
          :rows="20"
          :paginator="true"
          stripedRows
          class="text-sm"
          v-model:expandedRows="expandedRows"
        >
            <Column expander style="width: 3rem" />
            <Column field="scheduled_date" header="Fecha" sortable>
              <template #body="{ data }">
                {{ formatDate(data.scheduled_date) }}
              </template>
            </Column>
            <Column field="pista.name" header="Pista" sortable />
            <Column field="piloto.name" header="Piloto" sortable />
            <Column field="aeronave.name" header="Aeronave" sortable />
            <Column field="finca.name" header="Finca" sortable>
              <template #body="{ data }">
                <div class="flex items-center gap-1">
                  <span>{{ data.finca?.name || '-' }}</span>
                  <span v-if="data.finca_sector" class="text-slate-500 text-xs">
                    ({{ data.finca_sector.name }})
                  </span>
                </div>
              </template>
            </Column>
            <Column field="hectares" header="Hectáreas" sortable>
              <template #body="{ data }">
                {{ data.hectares ? `${data.hectares} has` : '-' }}
              </template>
            </Column>
            <Column header="Prevuelo">
              <template #body="{ data }">
                <div class="cursor-pointer" @click="showPrevueloDetail(data)">
                  <Tag 
                    v-if="data.airworthiness" 
                    :severity="data.airworthiness === 'ok' ? 'success' : 'danger'" 
                    :value="data.airworthiness === 'ok' ? 'Apto' : 'No Apto'" 
                  />
                  <Tag v-else severity="secondary" value="Pendiente" />
                </div>
              </template>
            </Column>
            <Column header="Validación">
              <template #body="{ data }">
                <Button
                  v-if="hasErrors(data)"
                  label="Inválido"
                  severity="danger"
                  icon="pi pi-times"
                  text
                  rounded
                  @click="showValidationDetails(data)"
                  class="cursor-pointer"
                />
                <Tag
                  v-else
                  severity="success"
                  value="Válido"
                  icon="pi pi-check"
                />
              </template>
            </Column>
            <Column field="status" header="Estado">
              <template #body="{ data }">
                <div class="flex flex-col gap-1">
                  <Tag
                    :severity="data.approval_status === 'pending' ? 'warn' : 'success'"
                    :value="data.approval_status === 'pending' ? 'Borrador' : 'Aprobado'"
                    icon="pi pi-shield"
                  />
                  <Tag v-if="data.is_blocked" severity="danger" value="Bloqueado" icon="pi pi-ban" />
                  <Tag
                    v-else
                    :severity="data.status === 'completed' ? 'success' : (data.status === 'cancelled' ? 'danger' : 'info')"
                    :value="data.status === 'scheduled' ? 'Programado' : (data.status === 'completed' ? 'Completado' : (data.status === 'cancelled' ? 'Cancelado' : data.status))"
                    variant="outline"
                  />
                </div>
              </template>
            </Column>
            <Column header="Acciones">
              <template #body="{ data }">
                <div class="flex items-center gap-1">
                  <Button
                    v-if="authStore.canApprove && data.approval_status === 'pending'"
                    icon="pi pi-check"
                    text
                    rounded
                    @click="approveIndividual(data)"
                    severity="success"
                    :disabled="data.is_blocked"
                  />
                  <Button
                    icon="pi pi-file"
                    text
                    rounded
                    @click="$router.push({ name: 'schedule-daily-reports', params: { scheduleId: data.id } })"
                    severity="secondary"
                    v-tooltip.top="'Ver reportes diarios'"
                  />
                  <Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    @click="editSchedule(data)"
                    severity="secondary"
                    :disabled="hasActivity(data) || data.is_blocked"
                    v-tooltip.top="data.is_blocked ? 'Programación bloqueada' : (hasActivity(data) ? 'Vuelo con actividad' : 'Editar horario')"
                  />
                  <Button
                    icon="pi pi-trash"
                    text
                    rounded
                    @click="confirmDelete(data)"
                    severity="danger"
                    :disabled="hasActivity(data) || data.is_blocked"
                    v-tooltip.top="data.is_blocked ? 'Programación bloqueada' : (hasActivity(data) ? 'Vuelo con actividad' : 'Eliminar horario')"
                  />
                  <Button
                    v-if="canManageBlock && !data.is_blocked"
                    icon="pi pi-ban"
                    text
                    rounded
                    @click="openBlockScheduleDialog(data, 'block')"
                    severity="danger"
                    :disabled="hasPreflight(data)"
                    v-tooltip.top="hasPreflight(data) ? 'No se puede bloquear: ya existe un prevuelo' : 'Marcar que el vuelo no se ejecutará'"
                  />
                  <Button
                    v-if="canManageBlock && data.is_blocked"
                    icon="pi pi-lock-open"
                    text
                    rounded
                    @click="openBlockScheduleDialog(data, 'unblock')"
                    severity="secondary"
                    v-tooltip.top="'Desbloquear programación'"
                  />
                </div>
              </template>
            </Column>

            <template #empty>
              <div class="text-center py-12">
                <i class="pi pi-calendar text-6xl text-slate-300 mb-4 block"></i>
                <p class="text-slate-500 font-medium mb-2">No hay horarios para esta semana</p>
                <Button
                  label="Crear Primer Vuelo"
                  icon="pi pi-plus"
                  @click="openCreateDialog"
                  outlined
                />
              </div>
            </template>
            <template #expansion="slotProps">
              <div class="p-4 bg-slate-50 border-b border-slate-200">
                <FlightList
                  :schedule-id="slotProps.data.id"
                  :flights="slotProps.data.flights || []"
                  :approval-status="slotProps.data.approval_status"
                  :is-blocked="slotProps.data.is_blocked"
                  :block-reason="slotProps.data.block_reason"
                  :has-preflight="hasPreflight(slotProps.data)"
                  @updated="schedulesQuery.refetch()"
                />
              </div>
            </template>
          </DataTable>
        </div>
    </div>

    <!-- Create/Edit Schedule Dialog -->
    <CreateScheduleDialog
      v-model:visible="showCreateDialog"
      :schedule="editingSchedule"
      @created="onScheduleCreated"
      @updated="onScheduleUpdated"
      @edit-schedule="onEditSchedule"
    />

    <!-- Pre-flight Details Dialog -->
    <PreFlightDetailDialog
      v-model:visible="showPrevueloDialog"
      :schedule="selectedSchedule"
    />

    <!-- Validation Details Dialog -->
    <Dialog
      v-model:visible="showValidationDialog"
      modal
      header="Detalles de Validación"
      :closable="true"
      :draggable="false"
      class="w-full max-w-lg"
    >
      <div v-if="selectedSchedule" class="space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i class="pi pi-times-circle text-red-600 text-xl"></i>
            <span class="font-semibold text-red-700">Errores Detectados</span>
          </div>
          <Button 
            label="Re-validar" 
            icon="pi pi-refresh" 
            size="small" 
            outlined 
            @click="revalidateSchedule(selectedSchedule)"
            :loading="isValidating"
          />
        </div>

        <div class="space-y-2">
          <div
            v-for="(error, index) in selectedSchedule.validation_errors"
            :key="index"
            class="p-3 rounded-lg bg-red-50 border border-red-200"
          >
            <div class="flex items-start gap-2">
              <i class="pi pi-times text-red-600 text-sm mt-0.5"></i>
              <p class="font-medium text-sm text-red-800">{{ error.message }}</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button label="Cerrar" @click="showValidationDialog = false" />
      </template>
    </Dialog>

    <!-- Request Unlock Dialog -->
    <RequestUnlockDialog
      v-model:visible="showUnlockDialog"
      :week="currentWeek"
      :year="currentYear"
      :schedules="schedules.filter(s => s.approval_status === 'approved' || s.approval_status === 'synced')"
      :existing-request="editableRequest"
      @requested="schedulesQuery.refetch()"
      @updated="schedulesQuery.refetch()"
    />

    <!-- Resolve Unlock Dialog -->
    <ResolveUnlockDialog
      v-model:visible="showResolveDialog"
      :request="latestRequest"
      :schedules="schedules"
      @resolved="schedulesQuery.refetch()"
      @view-flight="viewFlightDetails"
    />

    <!-- Block / Unblock Schedule Dialog -->
    <BlockScheduleDialog
      v-if="showBlockDialog && blockDialogSchedule"
      v-model:visible="showBlockDialog"
      :schedule-id="blockDialogSchedule.id"
      :mode="blockDialogMode"
      @blocked="schedulesQuery.refetch()"
      @unblocked="schedulesQuery.refetch()"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { format } from 'date-fns'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import Skeleton from 'primevue/skeleton'
import Textarea from 'primevue/textarea'
import CreateScheduleDialog from '@/components/schedules/CreateScheduleDialog.vue'
import PreFlightDetailDialog from '@/components/schedules/PreFlightDetailDialog.vue'
import RequestUnlockDialog from '@/components/schedules/RequestUnlockDialog.vue'
import ResolveUnlockDialog from '@/components/schedules/ResolveUnlockDialog.vue'
import BlockScheduleDialog from '@/components/schedules/BlockScheduleDialog.vue'
import FlightList from '@/components/flights/FlightList.vue'
import type { FlightSchedule } from '@/types/schedule'

const authStore = useAuthStore()
const toast = useToast()
const confirm = useConfirm()

const showCreateDialog = ref(false)
const editingSchedule = ref<FlightSchedule | undefined>(undefined)
const showValidationDialog = ref(false)
const showPrevueloDialog = ref(false)
const selectedSchedule = ref<FlightSchedule | null>(null)
const expandedRows = ref([])
const isValidating = ref(false)
const isApprovingMassive = ref(false)

// Unlock state
const showUnlockDialog = ref(false)
const showResolveDialog = ref(false)
const unlockJustification = ref('')
const isRequestingUnlock = ref(false)
const isUnlocking = ref(false)

// Block/Unblock state
const canManageBlock = computed(() => authStore.isAdmin || authStore.isJefePlataforma || authStore.isJefePista)
const showBlockDialog = ref(false)
const blockDialogMode = ref<'block' | 'unblock'>('block')
const blockDialogSchedule = ref<FlightSchedule | null>(null)

function openBlockScheduleDialog(schedule: FlightSchedule, mode: 'block' | 'unblock') {
  blockDialogSchedule.value = schedule
  blockDialogMode.value = mode
  showBlockDialog.value = true
}

function hasPreflight(schedule: FlightSchedule) {
  return !!schedule.prevuelo_cessna || !!schedule.prevuelo_thrush
}

const currentDate = new Date()
const currentWeek = ref(getWeekNumber(currentDate))
const currentYear = ref(currentDate.getFullYear())

const latestRequest = computed(() => schedulesQuery.data.value?.latest_request || null)
const editableRequest = computed(() => {
  // Solo permitimos editar si la solicitud está pendiente
  if (latestRequest.value?.status === 'pending') return latestRequest.value
  return null
})

const planningStatus = computed(() => {
  const status = schedulesQuery.data.value?.planning?.status || 'draft'
  // If there is a pending request, we consider it 'unlock_requested' even if the planning record status isn't updated yet
  if (latestRequest.value?.status === 'pending') return 'unlock_requested'
  return status
})
const isWeekLocked = computed(() => false)

const hasPendingSchedules = computed(() => {
  return schedules.value.some(s => s.approval_status === 'pending')
})

function getFlightInfo(id: number) {
  const flight = schedules.value.find(s => s.id === id)
  if (!flight) return `ID: ${id}`
  const dateStr = format(new Date(flight.scheduled_date), 'dd/MM')
  return `${dateStr} - ${flight.piloto?.name} (${flight.aeronave?.name})`
}

function viewFlightDetails(id: number) {
  const flight = schedules.value.find(s => s.id === id)
  if (flight) {
    editSchedule(flight)
  }
}

function hasActivity(schedule: FlightSchedule) {
  return (schedule.flights?.length || 0) > 0 || !!schedule.prevuelo_cessna || !!schedule.prevuelo_thrush
}

const weekRangeLabel = computed(() => {
  // Get the first day of the week (Monday)
  const now = new Date(currentYear.value, 0, 1)
  const dayOfWeek = now.getDay()
  const mondayOffset = dayOfWeek <= 4 ? 1 - dayOfWeek : 8 - dayOfWeek
  
  const monday = new Date(currentYear.value, 0, 1 + mondayOffset + (currentWeek.value - 1) * 7)
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 6)
  
  return `${format(monday, 'MMM d')} - ${format(sunday, 'MMM d, yyyy')}`
})

const schedulesQuery = useQuery({
  queryKey: computed(() => ['schedules', 'weekly', currentYear.value, currentWeek.value]),
  queryFn: async () => {
    const response = await schedulesApi.getWeekly(currentYear.value, currentWeek.value)
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const schedules = computed(() => {
  const data = schedulesQuery.data.value?.schedules
  if (!data) return []
  // Handle case where backend returns object instead of array
  const list = (Array.isArray(data) ? data : Object.values(data)) as FlightSchedule[]
  
  // Sort by date then by id
  return [...list].sort((a, b) => {
    const dateA = new Date(a.scheduled_date).getTime()
    const dateB = new Date(b.scheduled_date).getTime()
    if (dateA !== dateB) return dateA - dateB
    return a.id - b.id
  })
})

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

function previousWeek() {
  currentWeek.value--
  if (currentWeek.value < 1) {
    currentWeek.value = 52
    currentYear.value--
  }
}

function nextWeek() {
  currentWeek.value++
  if (currentWeek.value > 52) {
    currentWeek.value = 1
    currentYear.value++
  }
}

function formatDate(dateString: string) {
  // Extract just the date portion (YYYY-MM-DD) to avoid timezone shifts
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

function hasErrors(schedule: FlightSchedule) {
  return schedule.validation_errors?.some(e => e.severity === 'error')
}

function showValidationDetails(schedule: FlightSchedule) {
  selectedSchedule.value = schedule
  showValidationDialog.value = true
}

async function revalidateSchedule(schedule: FlightSchedule) {
  isValidating.value = true
  try {
    const response = await schedulesApi.validate(schedule.id)
    // Update local state in the dialog
    if (selectedSchedule.value && selectedSchedule.value.id === schedule.id) {
      selectedSchedule.value.validation_errors = response.data.errors
    }
    // Refresh the whole table to update the "Válido/Inválido" indicators
    await schedulesQuery.refetch()
  } catch (error) {
    console.error('Error revalidating:', error)
  } finally {
    isValidating.value = false
  }
}

function showPrevueloDetail(schedule: FlightSchedule) {
  selectedSchedule.value = schedule
  showPrevueloDialog.value = true
}

function openCreateDialog() {
  editingSchedule.value = undefined
  showCreateDialog.value = true
}

function editSchedule(schedule: FlightSchedule) {
  editingSchedule.value = schedule
  showCreateDialog.value = true
}

function formatDateTime(dateString: string) {
  return format(new Date(dateString), 'MMM dd, yyyy HH:mm')
}

function confirmDelete(schedule: FlightSchedule) {
  confirm.require({
    message: '¿Estás seguro de que deseas eliminar este vuelo programado?',
    header: 'Confirmar Eliminación',
    icon: 'pi pi-trash',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await schedulesApi.delete(schedule.id)
        toast.add({
          severity: 'success',
          summary: 'Eliminado',
          detail: 'Vuelo eliminado correctamente.',
          life: 3000
        })
        schedulesQuery.refetch()
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el vuelo.',
          life: 3000
        })
      }
    }
  })
}

function onScheduleCreated() {
  showCreateDialog.value = false
  editingSchedule.value = undefined
  schedulesQuery.refetch()
}

function onEditSchedule(schedule: FlightSchedule) {
  editingSchedule.value = schedule
  showCreateDialog.value = true
}

function onScheduleUpdated() {
  showCreateDialog.value = false
  editingSchedule.value = undefined
  schedulesQuery.refetch()
}

async function approveIndividual(schedule: FlightSchedule) {
  confirm.require({
    message: '¿Estás seguro de que deseas aprobar este vuelo?',
    header: 'Confirmar Aprobación',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true
    },
    acceptProps: {
        label: 'Aprobar',
        severity: 'success'
    },
    accept: async () => {
      try {
        await schedulesApi.confirmApproval(schedule.id)
        toast.add({
          severity: 'success',
          summary: 'Aprobado',
          detail: 'Vuelo aprobado correctamente',
          life: 3000
        })
        schedulesQuery.refetch()
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo aprobar el vuelo',
          life: 3000
        })
      }
    }
  })
}

async function confirmMassApproval() {
  confirm.require({
    message: 'Se aprobarán todos los vuelos pendientes de esta semana y se enviará un correo con el PDF de la planificación. ¿Deseas continuar?',
    header: 'Aprobar Semana Completa',
    icon: 'pi pi-envelope',
    rejectProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true
    },
    acceptProps: {
        label: 'Aprobar y Notificar',
        severity: 'success'
    },
    accept: async () => {
      approveMassive()
    }
  })
}

async function approveMassive() {
  isApprovingMassive.value = true
  try {
    const response = await schedulesApi.approveWeek(currentYear.value, currentWeek.value)
    toast.add({
      severity: 'success',
      summary: 'Semana Aprobada',
      detail: response.data.message,
      life: 5000
    })
    schedulesQuery.refetch()
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Error al aprobar la semana',
      life: 5000
    })
  } finally {
    isApprovingMassive.value = false
  }
}

const isSendingEmail = ref(false)
const isDownloadingExcel = ref(false)

async function resendApprovalEmail() {
  try {
    isSendingEmail.value = true
    const response = await schedulesApi.sendApprovalEmail(currentYear.value, currentWeek.value)
    toast.add({
      severity: 'success',
      summary: 'Correo Enviado',
      detail: response.data.message || 'El correo de aprobación ha sido enviado.',
      life: 4000
    })
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error al enviar correo',
      detail: error.response?.data?.message || 'No se pudo enviar el correo de aprobación.',
      life: 5000
    })
  } finally {
    isSendingEmail.value = false
  }
}

async function downloadPistaExcel() {
  try {
    isDownloadingExcel.value = true
    const response = await schedulesApi.downloadPistaExcel(currentYear.value, currentWeek.value)
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `planificacion_semanal_pistas_${currentYear.value}_w${currentWeek.value}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.add({
      severity: 'success',
      summary: 'Descarga Iniciada',
      detail: 'El archivo Excel se ha descargado correctamente.',
      life: 3000
    })
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error al descargar',
      detail: 'No se pudo generar el archivo Excel.',
      life: 5000
    })
  } finally {
    isDownloadingExcel.value = false
  }
}
</script>
