<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm">
      <div>
        <span class="px-2.5 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-600 rounded-full uppercase tracking-wider">
          Rol: Jefe de Pista
        </span>
        <h2 class="text-xl font-bold text-slate-800 mt-1">
          Pista: <span class="text-blue-600">{{ pistaName }}</span>
        </h2>
      </div>
      <div class="text-sm text-slate-500 font-medium">
        {{ format(selectedDate, 'dd MMMM yyyy') }}
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="flex border border-slate-200 bg-white rounded-xl p-1 shadow-sm max-w-md">
      <button
        @click="activeTab = 'summary'"
        class="flex-1 py-2.5 px-4 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2"
        :class="activeTab === 'summary' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'"
      >
        <i class="pi pi-chart-bar"></i>
        <span>Resumen del Día</span>
      </button>
      <button
        @click="activeTab = 'assign'"
        class="flex-1 py-2.5 px-4 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2"
        :class="activeTab === 'assign' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'"
      >
        <i class="pi pi-pencil"></i>
        <span>Asignar Vuelos</span>
        <span 
          v-if="pendingSchedules.length > 0" 
          class="px-1.5 py-0.5 text-[10px] rounded-full font-extrabold"
          :class="activeTab === 'assign' ? 'bg-white text-blue-600' : 'bg-amber-100 text-amber-700'"
        >
          {{ pendingSchedules.length }}
        </span>
      </button>
    </div>

    <!-- PESTAÑA: RESUMEN DEL DIA -->
    <div v-if="activeTab === 'summary'" class="space-y-6">
      
      <!-- Date Selector for Summary -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <span class="text-sm font-semibold text-slate-700">Consultar fecha de operaciones:</span>
        <div class="flex items-center gap-2">
          <Button
            icon="pi pi-chevron-left"
            severity="secondary"
            outlined
            @click="navigateDate(-1)"
            class="w-9 h-9 border-slate-300 text-slate-600 hover:bg-slate-50"
          />
          <Calendar
            v-model="selectedDate"
            dateFormat="yy-mm-dd"
            showIcon
            class="w-40"
            @update:model-value="refetchSchedules"
          />
          <Button
            icon="pi pi-chevron-right"
            severity="secondary"
            outlined
            @click="navigateDate(1)"
            class="w-9 h-9 border-slate-300 text-slate-600 hover:bg-slate-50"
          />
          <Button
            label="Hoy"
            severity="secondary"
            outlined
            @click="goToToday"
            class="h-9 font-bold border-slate-300 text-slate-600 hover:bg-slate-50 text-xs"
          />
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Vuelos del Día</p>
            <p class="text-2xl font-extrabold text-slate-800 mt-1">{{ schedules.length }}</p>
          </div>
          <div class="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
            <i class="pi pi-calendar text-lg"></i>
          </div>
        </div>

        <div class="bg-amber-50/50 rounded-2xl border border-amber-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-amber-700 text-xs font-semibold uppercase tracking-wider">Pendientes de Asignar</p>
            <p class="text-2xl font-extrabold text-amber-600 mt-1">{{ pendingSchedules.length }}</p>
          </div>
          <div class="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
            <i class="pi pi-exclamation-circle text-lg"></i>
          </div>
        </div>

        <div class="bg-green-50/50 rounded-2xl border border-green-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-green-700 text-xs font-semibold uppercase tracking-wider">Vuelos Asignados</p>
            <p class="text-2xl font-extrabold text-green-600 mt-1">{{ completedAssignments.length }}</p>
          </div>
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
            <i class="pi pi-check-circle text-lg"></i>
          </div>
        </div>
      </div>

      <!-- Quick Summary Table -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-800 mb-4">Vista General de Programaciones</h3>
        
        <DataTable
          :value="schedules"
          :loading="schedulesLoading"
          stripedRows
          class="text-xs"
          placeholder="No hay programaciones en este día."
        >
          <Column field="code" header="Código" sortable />
          <Column field="finca.name" header="Cliente / Finca" sortable />
          <Column field="sector.name" header="Sector" />
          <Column header="Piloto Asignado">
            <template #body="{ data }">
              <span v-if="data.piloto" class="font-medium text-slate-800">{{ data.piloto.name }}</span>
              <span v-else class="text-amber-600 font-semibold italic">Pendiente de asignar</span>
            </template>
          </Column>
          <Column header="Aeronave">
            <template #body="{ data }">
              <span v-if="data.aeronave" class="font-medium text-slate-800">{{ data.aeronave.name }} ({{ data.aeronave.registration }})</span>
              <span v-else class="text-amber-600 font-semibold italic">Pendiente de asignar</span>
            </template>
          </Column>
          <Column header="Estado Asignación">
            <template #body="{ data }">
              <Tag 
                :severity="hasActivity(data) ? 'secondary' : (data.piloto_id && data.aeronave_id ? 'success' : 'warning')" 
                :value="hasActivity(data) ? 'Bloqueado (Con Actividad)' : (data.piloto_id && data.aeronave_id ? 'Asignado' : 'Pendiente')"
                :icon="hasActivity(data) ? 'pi pi-lock' : ''"
              />
            </template>
          </Column>
        </DataTable>
      </div>

    </div>

    <!-- PESTAÑA: ASIGNAR VUELOS (PANTALLA DE TRABAJO COMPLETA) -->
    <div v-if="activeTab === 'assign'" class="space-y-6">
      
      <!-- Date Navigator (Compact) -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 class="text-sm font-bold text-slate-700">Selector de Fecha</h3>
          <p class="text-xs text-slate-500 mt-0.5">Use las flechas para saltar rápidamente entre días.</p>
        </div>
        <div class="flex items-center gap-2">
          <Button
            icon="pi pi-chevron-left"
            severity="secondary"
            outlined
            @click="navigateDate(-1)"
            v-tooltip.top="'Día Anterior'"
            class="w-10 h-10 border-slate-300 text-slate-600 hover:bg-slate-50"
          />
          <Calendar
            v-model="selectedDate"
            dateFormat="yy-mm-dd"
            showIcon
            class="w-44"
            @update:model-value="refetchSchedules"
          />
          <Button
            icon="pi pi-chevron-right"
            severity="secondary"
            outlined
            @click="navigateDate(1)"
            v-tooltip.top="'Día Siguiente'"
            class="w-10 h-10 border-slate-300 text-slate-600 hover:bg-slate-50"
          />
          <Button
            label="Hoy"
            severity="secondary"
            outlined
            @click="goToToday"
            class="h-10 font-bold border-slate-300 text-slate-600 hover:bg-slate-50 text-xs"
          />
        </div>
      </div>

      <!-- Unified List of Flight Schedules -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-slate-800 flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-blue-600 rounded-full"></span>
            Lista de Vuelos Planificados del Día
          </h3>
          <span class="text-xs text-slate-500 font-medium">Total: {{ schedules.length }} vuelos</span>
        </div>

        <div v-if="schedulesLoading" class="space-y-4">
          <div v-for="i in 3" :key="i" class="bg-white border border-slate-200 rounded-2xl p-6 h-28 animate-pulse"></div>
        </div>

        <div v-else-if="schedules.length === 0" class="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
          <i class="pi pi-calendar-times text-4xl text-slate-300 mb-2"></i>
          <p class="font-bold">No hay vuelos registrados para esta fecha.</p>
          <p class="text-xs">Consulte a administración o planifique para ver vuelos aquí.</p>
        </div>

        <div v-else class="space-y-4">
          <div 
            v-for="schedule in schedules" 
            :key="schedule.id"
            class="bg-white rounded-xl border border-slate-200 p-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <!-- Flight info -->
            <div class="flex-1 min-w-[250px]">
              <div class="flex items-center gap-2.5">
                <span class="text-xs font-bold text-slate-400">{{ schedule.code || `Vuelo #${schedule.id}` }}</span>
                
                <!-- Assignment indicator status -->
                <Tag 
                  v-if="hasActivity(schedule)"
                  severity="secondary" 
                  value="Bloqueado" 
                  icon="pi pi-lock"
                  class="text-[9px] font-bold"
                />
                <Tag 
                  v-else-if="schedule.piloto_id && schedule.aeronave_id"
                  severity="success" 
                  value="Asignado" 
                  class="text-[9px] font-bold"
                />
                <Tag 
                  v-else
                  severity="warning" 
                  value="Pendiente" 
                  class="text-[9px] font-bold"
                />
              </div>
              <h4 class="text-base font-bold text-slate-800 mt-1">
                {{ schedule.finca?.name }}
              </h4>
              <p class="text-xs text-slate-500 mt-0.5">
                Sector: <span class="font-medium text-slate-700">{{ schedule.sector?.name || 'N/A' }}</span> | 
                Hectáreas: <span class="font-medium text-slate-700">{{ schedule.hectares || '0' }}</span> |
                Status: <span class="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{{ schedule.status }}</span>
              </p>
            </div>

            <!-- Hot Editing / Quick Assignment (Occupies the right side) -->
            <div class="flex flex-wrap items-end gap-4 min-w-[300px]">
              
              <!-- Aircraft Selector -->
              <div class="flex flex-col w-full sm:w-56">
                <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Aeronave</label>
                <Dropdown
                  v-model="assignments[schedule.id].aeronave_id"
                  :options="aircraftOptions"
                  optionLabel="label"
                  optionValue="value"
                  placeholder="Seleccione aeronave..."
                  class="w-full text-xs text-slate-700"
                  :disabled="hasActivity(schedule)"
                  @change="onAircraftSelected(schedule.id)"
                />
              </div>

              <!-- Pilot Selector -->
              <div class="flex flex-col w-full sm:w-56">
                <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Piloto</label>
                <Dropdown
                  v-model="assignments[schedule.id].piloto_id"
                  :options="getPilotsForAircraft(schedule.id)"
                  optionLabel="label"
                  optionValue="value"
                  placeholder="Seleccione piloto..."
                  class="w-full text-xs text-slate-700"
                  :disabled="hasActivity(schedule) || !assignments[schedule.id].aeronave_id"
                />
              </div>

              <!-- Action buttons only visible if selection changed -->
              <div v-if="isChanged(schedule.id) && !hasActivity(schedule)" class="flex gap-2 pb-0.5">
                <Button
                  icon="pi pi-check"
                  severity="success"
                  rounded
                  size="small"
                  v-tooltip.top="'Confirmar cambios'"
                  @click="handleAssign(schedule.id)"
                  :loading="assignMutation.isPending && selectedAssignId === schedule.id"
                />
                <Button
                  icon="pi pi-refresh"
                  severity="secondary"
                  outlined
                  rounded
                  size="small"
                  v-tooltip.top="'Deshacer cambios'"
                  @click="resetAssignment(schedule.id)"
                />
              </div>

              <!-- Info status lock -->
              <div v-if="hasActivity(schedule)" class="flex items-center gap-1.5 pb-1">
                <span class="text-[11px] text-slate-400 italic">Vuelo con actividad</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '@/stores/auth'
import { schedulesApi } from '@/api/schedules'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { pistasApi } from '@/api/pistas'
import { useToast } from 'primevue/usetoast'
import { format, addDays } from 'date-fns'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import type { FlightSchedule } from '@/types/schedule'
import type { Pilot } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'

const authStore = useAuthStore()
const toast = useToast()
const queryClient = useQueryClient()

const activeTab = ref('summary')
const selectedDate = ref<Date>(new Date())
const selectedAssignId = ref<number | null>(null)

// Holds temporary assignment selections per schedule ID
const assignments = reactive<Record<number, { piloto_id: number | null, aeronave_id: number | null }>>({})

// Helper to determine if selection differs from saved DB state
function isChanged(scheduleId: number): boolean {
  const schedule = schedules.value.find(s => s.id === scheduleId)
  if (!schedule) return false
  const selection = assignments[scheduleId]
  if (!selection) return false
  
  return selection.piloto_id !== schedule.piloto_id || selection.aeronave_id !== schedule.aeronave_id
}

function resetAssignment(scheduleId: number) {
  const schedule = schedules.value.find(s => s.id === scheduleId)
  if (schedule) {
    assignments[scheduleId] = {
      piloto_id: schedule.piloto_id ?? null,
      aeronave_id: schedule.aeronave_id ?? null
    }
  }
}

// Queries
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => (await pilotsApi.getAll()).data,
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => (await aircraftApi.getAll()).data,
})

const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => (await pistasApi.getActive()).data,
})

const schedulesQuery = useQuery({
  queryKey: ['schedules', 'jefe-pista', () => format(selectedDate.value, 'yyyy-MM-dd')],
  queryFn: async () => {
    const formatted = format(selectedDate.value, 'yyyy-MM-dd')
    const response = await schedulesApi.getAll({
      pista_id: authStore.user?.pista_id,
      date: formatted,
    })
    return response.data.data
  },
})

const schedules = computed<FlightSchedule[]>(() => {
  return schedulesQuery.data.value || []
})

const schedulesLoading = computed(() => schedulesQuery.isLoading.value)

const pistaName = computed(() => {
  if (!authStore.user?.pista_id || !pistasQuery.data.value) return 'Cargando...'
  const pista = pistasQuery.data.value.find((p: any) => p.id === authStore.user?.pista_id)
  return pista ? pista.name : 'No asignado'
})

// Populate initial values in assignments reactive object when schedules change
watch(schedules, (newSchedules) => {
  newSchedules.forEach(schedule => {
    if (!assignments[schedule.id] || !isChanged(schedule.id)) {
      assignments[schedule.id] = {
        piloto_id: schedule.piloto_id ?? null,
        aeronave_id: schedule.aeronave_id ?? null
      }
    }
  })
}, { immediate: true, deep: true })

const pendingSchedules = computed(() => {
  return schedules.value.filter(s => {
    const isApprovedOrSynced = s.approval_status === 'approved' || s.approval_status === 'synced'
    const isPendingAssign = isApprovedOrSynced && (!s.piloto_id || !s.aeronave_id)
    return isPendingAssign && s.status === 'scheduled'
  })
})

const completedAssignments = computed(() => {
  return schedules.value.filter(s => {
    const isApprovedOrSynced = s.approval_status === 'approved' || s.approval_status === 'synced'
    const isAssigned = isApprovedOrSynced && s.piloto_id && s.aeronave_id
    return isAssigned
  })
})

// Options computed mapping
const aircraftOptions = computed(() => {
  if (!aircraftQuery.data.value) return []
  return aircraftQuery.data.value
    .filter((a: Aircraft) => {
      if (!a.registration_expiry_date || a.registration_status !== 'active') return false
      return new Date(a.registration_expiry_date) > new Date()
    })
    .map((a: Aircraft) => ({
      value: a.id,
      label: `${a.name} (${a.registration})`,
      type: a.aircraft_type
    }))
})

function onAircraftSelected(scheduleId: number) {
  assignments[scheduleId].piloto_id = null
}

function getPilotsForAircraft(scheduleId: number) {
  const aeronaveId = assignments[scheduleId]?.aeronave_id
  if (!aeronaveId || !pilotsQuery.data.value || !aircraftQuery.data.value) return []

  const aircraft = aircraftQuery.data.value.find((a: Aircraft) => a.id === aeronaveId)
  if (!aircraft) return []

  const aircraftType = aircraft.aircraft_type
  const schedule = schedules.value.find(s => s.id === scheduleId)

  return pilotsQuery.data.value
    .map((p: Pilot) => {
      const hasLicense = p.licenses?.some(l => l.aircraft_type === aircraftType)
      const hasMedical = p.medical_certificates?.some(c => new Date(c.expiry_date) >= new Date())
      
      // Permitir que aparezca el piloto que actualmente está asignado en la base de datos
      const isCurrentlyAssigned = schedule && schedule.piloto_id === p.id

      return { value: p.id, label: p.name, valid: (hasLicense && hasMedical) || isCurrentlyAssigned }
    })
    .filter(p => p.valid)
}

function refetchSchedules() {
  schedulesQuery.refetch()
}

function navigateDate(days: number) {
  selectedDate.value = addDays(selectedDate.value, days)
  refetchSchedules()
}

function goToToday() {
  selectedDate.value = new Date()
  refetchSchedules()
}

function hasActivity(schedule: FlightSchedule): boolean {
  const hasFlights = !!(schedule.flights && schedule.flights.length > 0)
  const hasPrevueloCessna = !!schedule.prevuelo_cessna
  const hasPrevueloThrush = !!schedule.prevuelo_thrush
  return hasFlights || hasPrevueloCessna || hasPrevueloThrush
}

// Assignment Mutation
const assignMutation = useMutation({
  mutationFn: async ({ id, piloto_id, aeronave_id }: { id: number, piloto_id: number | null, aeronave_id: number | null }) => {
    return (await schedulesApi.assign(id, { piloto_id, aeronave_id })).data
  },
  onSuccess: (data, variables) => {
    toast.add({
      severity: 'success',
      summary: 'Asignación Confirmada',
      detail: data.message || 'Se asignó correctamente piloto y aeronave al vuelo.',
      life: 3000
    })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
  },
  onError: (error: any) => {
    const message = error.response?.data?.message || 'Error al guardar la asignación'
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 5000
    })
    resetAssignment(variables.id)
  }
})

function handleAssign(scheduleId: number) {
  const selection = assignments[scheduleId]
  if (!selection || !selection.piloto_id || !selection.aeronave_id) return

  selectedAssignId.value = scheduleId
  assignMutation.mutate({
    id: scheduleId,
    piloto_id: selection.piloto_id,
    aeronave_id: selection.aeronave_id
  })
}
</script>
