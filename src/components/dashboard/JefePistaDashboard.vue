<template>
  <div class="space-y-6">
    <!-- Header Summary Card -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span class="px-3 py-1 text-xs font-semibold bg-blue-50 text-blue-600 rounded-full">
            Jefe de Pista
          </span>
          <h2 class="text-2xl font-bold text-slate-800 mt-2">
            Pista asignada: <span class="text-blue-600">{{ pistaName }}</span>
          </h2>
          <p class="text-slate-500 text-sm mt-1">
            Asigne pilotos y aeronaves a los vuelos programados y aprobados de su pista.
          </p>
        </div>
        
        <!-- Date Selector -->
        <div class="flex flex-col gap-2 min-w-[200px]">
          <label class="text-sm font-semibold text-slate-600">
            Filtrar por fecha
          </label>
          <Calendar
            v-model="selectedDate"
            dateFormat="yy-mm-dd"
            showIcon
            class="w-full"
            @update:model-value="refetchSchedules"
          />
        </div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-slate-500 text-sm font-medium">Total Programaciones del Día</p>
          <p class="text-3xl font-extrabold text-slate-800 mt-1">{{ schedules.length }}</p>
        </div>
        <div class="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500">
          <i class="pi pi-calendar text-xl"></i>
        </div>
      </div>

      <div class="bg-amber-50/50 rounded-2xl border border-amber-200/60 p-6 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-amber-700 text-sm font-medium">Pendientes de Asignación</p>
          <p class="text-3xl font-extrabold text-amber-600 mt-1">{{ pendingSchedules.length }}</p>
        </div>
        <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
          <i class="pi pi-exclamation-circle text-xl"></i>
        </div>
      </div>

      <div class="bg-green-50/50 rounded-2xl border border-green-200/60 p-6 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-green-700 text-sm font-medium">Totalmente Asignados</p>
          <p class="text-3xl font-extrabold text-green-600 mt-1">{{ completedAssignments.length }}</p>
        </div>
        <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
          <i class="pi pi-check-circle text-xl"></i>
        </div>
      </div>
    </div>

    <!-- Main Content Split -->
    <div class="grid grid-cols-1 gap-8">
      
      <!-- PENDIENTES DE ASIGNACION -->
      <div>
        <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <span class="w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
          Asignaciones Pendientes
        </h3>
        
        <div v-if="schedulesLoading" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div v-for="i in 2" :key="i" class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-pulse">
            <div class="h-6 bg-slate-200 rounded w-1/3"></div>
            <div class="h-4 bg-slate-200 rounded w-2/3"></div>
            <div class="h-10 bg-slate-200 rounded"></div>
          </div>
        </div>

        <div v-else-if="pendingSchedules.length === 0" class="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          <i class="pi pi-check text-3xl text-green-500 mb-2"></i>
          <p class="text-slate-600 font-semibold">¡Todo listo!</p>
          <p class="text-slate-400 text-sm">No hay vuelos pendientes de asignar para esta fecha.</p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div 
            v-for="schedule in pendingSchedules" 
            :key="schedule.id"
            class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div class="flex items-start justify-between gap-4 mb-4">
              <div>
                <span class="text-xs font-bold text-blue-600 uppercase">{{ schedule.code || `Vuelo #${schedule.id}` }}</span>
                <h4 class="text-base font-bold text-slate-800 mt-1">
                  {{ schedule.finca?.name }}
                </h4>
                <p class="text-xs text-slate-500">
                  Sector: {{ schedule.sector?.name || 'N/A' }} | Hectáreas: {{ schedule.hectares || '0' }}
                </p>
              </div>
              <Tag severity="info" :value="schedule.approval_status" class="uppercase" />
            </div>

            <!-- Notes -->
            <p v-if="schedule.notes" class="text-xs bg-slate-50 p-2.5 rounded-lg text-slate-600 mb-4 italic">
              "{{ schedule.notes }}"
            </p>

            <!-- Assignments Selectors -->
            <div class="space-y-4 pt-2 border-t border-slate-100">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <!-- Aircraft Selector -->
                <div>
                  <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Aeronave</label>
                  <Dropdown
                    v-model="assignments[schedule.id].aeronave_id"
                    :options="aircraftOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Seleccionar..."
                    class="w-full"
                    @change="onAircraftSelected(schedule.id)"
                  />
                </div>

                <!-- Pilot Selector -->
                <div>
                  <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Piloto</label>
                  <Dropdown
                    v-model="assignments[schedule.id].piloto_id"
                    :options="getPilotsForAircraft(schedule.id)"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Seleccionar..."
                    class="w-full"
                    :disabled="!assignments[schedule.id].aeronave_id"
                  />
                </div>
              </div>

              <!-- Action Button -->
              <div class="flex justify-end pt-2">
                <Button
                  label="Confirmar Asignación"
                  icon="pi pi-check"
                  size="small"
                  class="bg-blue-600 hover:bg-blue-700 text-white font-semibold border-none"
                  :loading="assignMutation.isPending && selectedAssignId === schedule.id"
                  :disabled="!assignments[schedule.id].piloto_id || !assignments[schedule.id].aeronave_id"
                  @click="handleAssign(schedule.id)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- YA ASIGNADOS -->
      <div>
        <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <span class="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
          Vuelos Asignados
        </h3>

        <div v-if="schedulesLoading" class="space-y-4">
          <div v-for="i in 2" :key="i" class="bg-white border border-slate-200 rounded-2xl p-6 h-20 animate-pulse"></div>
        </div>

        <div v-else-if="completedAssignments.length === 0" class="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500">
          <p class="text-sm">No hay vuelos asignados para esta fecha.</p>
        </div>

        <div v-else class="space-y-4">
          <div 
            v-for="schedule in completedAssignments" 
            :key="schedule.id"
            class="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-slate-400">{{ schedule.code || `Vuelo #${schedule.id}` }}</span>
                <Tag severity="success" value="Asignado" class="text-[10px] py-0 px-1" />
              </div>
              <h4 class="text-sm font-bold text-slate-800 mt-0.5">
                {{ schedule.finca?.name }} <span class="font-normal text-slate-500">- Sector: {{ schedule.sector?.name || 'N/A' }}</span>
              </h4>
              <p class="text-xs text-slate-500 mt-1">
                Piloto: <span class="font-semibold text-slate-700">{{ schedule.piloto?.name }}</span> | 
                Aeronave: <span class="font-semibold text-slate-700">{{ schedule.aeronave?.name }} ({{ schedule.aeronave?.registration }})</span>
              </p>
            </div>

            <!-- Modificar Asignación Button / Dropdown Toggle -->
            <div class="flex items-center gap-2">
              <Button
                v-if="!showEditor[schedule.id]"
                label="Cambiar"
                icon="pi pi-pencil"
                severity="secondary"
                outlined
                size="small"
                @click="enableEditor(schedule.id)"
              />
              
              <div v-else class="flex flex-col md:flex-row items-end md:items-center gap-3">
                <Dropdown
                  v-model="assignments[schedule.id].aeronave_id"
                  :options="aircraftOptions"
                  optionLabel="label"
                  optionValue="value"
                  placeholder="Aeronave"
                  class="w-40"
                  @change="onAircraftSelected(schedule.id)"
                />
                
                <Dropdown
                  v-model="assignments[schedule.id].piloto_id"
                  :options="getPilotsForAircraft(schedule.id)"
                  optionLabel="label"
                  optionValue="value"
                  placeholder="Piloto"
                  class="w-40"
                  :disabled="!assignments[schedule.id].aeronave_id"
                />

                <div class="flex gap-2">
                  <Button
                    icon="pi pi-check"
                    severity="success"
                    size="small"
                    @click="handleAssign(schedule.id)"
                    :loading="assignMutation.isPending && selectedAssignId === schedule.id"
                  />
                  <Button
                    icon="pi pi-times"
                    severity="secondary"
                    outlined
                    size="small"
                    @click="disableEditor(schedule.id)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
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
import { format } from 'date-fns'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import type { FlightSchedule } from '@/types/schedule'
import type { Pilot } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'

const authStore = useAuthStore()
const toast = useToast()
const queryClient = useQueryClient()

const selectedDate = ref<Date>(new Date())
const selectedAssignId = ref<number | null>(null)

// UI visibility states per schedule ID
const showEditor = reactive<Record<number, boolean>>({})

// Holds temporary assignment selections per schedule ID
const assignments = reactive<Record<number, { piloto_id: number | null, aeronave_id: number | null }>>({})

function enableEditor(scheduleId: number) {
  showEditor[scheduleId] = true
}

function disableEditor(scheduleId: number) {
  showEditor[scheduleId] = false
  // Revert back selections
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
  staleTime: 0,
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => (await aircraftApi.getAll()).data,
  staleTime: 0,
})

const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => (await pistasApi.getActive()).data,
  staleTime: 0,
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
  staleTime: 0,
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
    if (!assignments[schedule.id]) {
      assignments[schedule.id] = {
        piloto_id: schedule.piloto_id ?? null,
        aeronave_id: schedule.aeronave_id ?? null
      }
    }
  })
}, { immediate: true })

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

  return pilotsQuery.data.value
    .map((p: Pilot) => {
      const hasLicense = p.licenses?.some(l => l.aircraft_type === aircraftType)
      const hasMedical = p.medical_certificates?.some(c => new Date(c.expiry_date) >= new Date())
      return { value: p.id, label: p.name, valid: hasLicense && hasMedical }
    })
    .filter(p => p.valid)
}

function refetchSchedules() {
  schedulesQuery.refetch()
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
    disableEditor(variables.id)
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
