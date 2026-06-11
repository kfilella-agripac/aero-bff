<template>
  <div class="p-6">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-slate-800">Panel de Control</h1>
      <p class="text-slate-600 mt-1">Resumen de operaciones de vuelo</p>
    </div>

    <!-- Statistics Cards -->
    <div v-if="overviewQuery.data.value" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="$router.push('/pilots')"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Total Pilotos</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.total_pilots }}</p>
          </div>
          <div class="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-users text-2xl text-blue-600"></i>
          </div>
        </div>
      </div>

      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="$router.push('/aircraft')"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Total Aeronaves</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.total_aircraft }}</p>
          </div>
          <div class="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-send text-2xl text-green-600"></i>
          </div>
        </div>
      </div>

      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="$router.push('/schedules/weekly')"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Vuelos Esta Semana</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.flights_this_week }}</p>
          </div>
          <div class="w-14 h-14 bg-purple-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-calendar text-2xl text-purple-600"></i>
          </div>
        </div>
      </div>

      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="showAlertsDialog = true"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Alertas Críticas</p>
            <p class="text-3xl font-bold text-red-600">{{ overviewQuery.data.value.critical_alerts }}</p>
          </div>
          <div class="w-14 h-14 bg-red-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-exclamation-triangle text-2xl text-red-600"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Unlock Requests (Admin only) -->
    <div v-if="authStore.isAdmin && unlockRequestsQuery.data.value && unlockRequestsQuery.data.value.length > 0" class="mb-8">
      <div class="bg-white rounded-xl border border-amber-200 overflow-hidden">
        <div class="bg-amber-50 p-4 border-b border-amber-200 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i class="pi pi-unlock text-amber-600 text-xl font-bold"></i>
            <h2 class="text-lg font-bold text-amber-900">Solicitudes de Desbloqueo de Planificación</h2>
          </div>
          <Tag severity="warn" :value="unlockRequestsQuery.data.value.length" rounded />
        </div>
        <div class="divide-y divide-slate-100">
          <div
            v-for="request in unlockRequestsQuery.data.value"
            :key="request.id"
            class="p-6 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <span class="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-xs font-bold">Semana {{ request.week_number }} - {{ request.year }}</span>
                <span class="text-slate-500 text-xs">{{ formatDate(request.unlock_requested_at || '') }}</span>
              </div>
              <p class="text-slate-800 font-semibold mb-1">Solicitado por: {{ request.unlockRequestedBy?.name }}</p>
              <div class="bg-white border border-slate-200 p-3 rounded-lg text-sm text-slate-600 italic">
                "{{ request.unlock_request_justification }}"
              </div>
            </div>
            <div class="flex items-center gap-2 self-end md:self-center">
              <Button
                label="Ver Planificación"
                icon="pi pi-calendar"
                outlined
                size="small"
                @click="$router.push({ name: 'WeeklySchedule', query: { week: request.week_number, year: request.year } })"
              />
              <Button
                label="Aprobar Desbloqueo"
                icon="pi pi-check-circle"
                severity="success"
                size="small"
                @click="approveUnlock(request)"
                :loading="isApprovingUnlock === request.id"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Document Alerts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- Expired Documents -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-slate-800">Documentos Vencidos</h2>
          <Tag severity="danger" :value="expiredQuery.data.value?.total_expired || 0" rounded />
        </div>
        <div v-if="expiredQuery.data.value && expiredQuery.data.value.total_expired > 0" class="space-y-3">
          <div
            v-for="cert in expiredQuery.data.value.medical_certificates"
            :key="'mc-' + cert.pilot_id"
            class="p-4 bg-red-50 rounded-lg border border-red-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ cert.pilot_name }}</p>
                <p class="text-sm text-slate-600">Certificado Médico</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiredQuery.data.value.aircraft_registrations"
            :key="'ar-' + reg.aircraft_id"
            class="p-4 bg-red-50 rounded-lg border border-red-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Matrícula - {{ reg.registration }}</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
        </div>
        <div v-else-if="expiredQuery.data.value" class="text-center py-8 text-slate-500">
          <i class="pi pi-check-circle text-5xl text-green-500 mb-3 block"></i>
          <p class="font-medium">No hay documentos vencidos</p>
        </div>
        <div v-else-if="expiredQuery.isLoading.value" class="space-y-3">
          <Skeleton height="80px" borderRadius="12px" />
          <Skeleton height="80px" borderRadius="12px" />
        </div>
      </div>

      <!-- Expiring Soon -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-slate-800">Por Vencer (30 días)</h2>
          <Tag severity="warn" :value="expiringQuery.data.value?.total_expiring || 0" rounded />
        </div>
        <div v-if="expiringQuery.data.value && expiringQuery.data.value.total_expiring > 0" class="space-y-3">
          <div
            v-for="cert in expiringQuery.data.value.medical_certificates"
            :key="'mc-' + cert.pilot_id"
            class="p-4 bg-amber-50 rounded-lg border border-amber-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ cert.pilot_name }}</p>
                <p class="text-sm text-slate-600">Certificado Médico</p>
              </div>
              <Tag severity="warn" :value="`${Math.round(cert.days_until_expiry)} días`" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiringQuery.data.value.aircraft_registrations"
            :key="'ar-' + reg.aircraft_id"
            class="p-4 bg-amber-50 rounded-lg border border-amber-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Matrícula</p>
              </div>
              <Tag severity="warn" :value="`${Math.round(reg.days_until_expiry)} días`" rounded />
            </div>
          </div>
        </div>
        <div v-else-if="expiringQuery.data.value" class="text-center py-8 text-slate-500">
          <i class="pi pi-check-circle text-5xl text-green-500 mb-3 block"></i>
          <p class="font-medium">No hay documentos por vencer</p>
        </div>
        <div v-else-if="expiringQuery.isLoading.value" class="space-y-3">
          <Skeleton height="80px" borderRadius="12px" />
          <Skeleton height="80px" borderRadius="12px" />
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <button
        @click="$router.push('/schedules/weekly')"
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-calendar text-xl"></i>
        <span>Ver Horario Semanal</span>
      </button>
      <button
        @click="$router.push('/documents')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-file text-xl"></i>
        <span>Ver Todos los Documentos</span>
      </button>
      <button
        @click="$router.push('/pilots')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-users text-xl"></i>
        <span>Administrar Pilotos</span>
      </button>
    </div>

    <!-- Critical Alerts Dialog -->
    <Dialog v-model:visible="showAlertsDialog" modal header="Alertas Críticas" :style="{ width: '500px' }">
      <div class="space-y-4">
        <p class="text-slate-600">Las alertas críticas son documentos que ya han vencido y requieren atención inmediata:</p>
        
        <div v-if="expiredQuery.data.value && expiredQuery.data.value.total_expired > 0" class="space-y-3">
          <div
            v-for="cert in expiredQuery.data.value.medical_certificates"
            :key="'dal-' + cert.pilot_id"
            class="p-3 bg-red-50 rounded-lg border border-red-200"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ cert.pilot_name }}</p>
                <p class="text-sm text-slate-600">Certificado Médico</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiredQuery.data.value.aircraft_registrations"
            :key="'dar-' + reg.aircraft_id"
            class="p-3 bg-red-50 rounded-lg border border-red-200"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Matrícula - {{ reg.registration }}</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
        </div>
        
        <div v-else class="text-center py-4 text-slate-500">
          <i class="pi pi-check-circle text-4xl text-green-500 mb-2 block"></i>
          <p>No hay alertas críticas</p>
        </div>
      </div>
      
      <template #footer>
        <div class="flex justify-between">
          <Button label="Ver Documentos" icon="pi pi-file" @click="$router.push('/documents'); showAlertsDialog = false" />
          <Button label="Cerrar" severity="secondary" outlined @click="showAlertsDialog = false" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useQuery } from '@tanstack/vue-query'
import { dashboardApi } from '@/api/dashboard'
import { schedulesApi } from '@/api/schedules'
import { useToast } from 'primevue/usetoast'
import { format } from 'date-fns'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import Dialog from 'primevue/dialog'
import type { WeeklyPlanning } from '@/types/schedule'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()
const showAlertsDialog = ref(false)
const isApprovingUnlock = ref<number | null>(null)

onMounted(() => {
  // If user is not admin or jefe_plataforma, they shouldn't be here
  if (!authStore.isAdmin && !authStore.isJefePlataforma) {
    router.push('/login')
  }
})

const overviewQuery = useQuery({
  queryKey: ['dashboard', 'overview'],
  queryFn: async () => {
    const response = await dashboardApi.getOverview()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const expiredQuery = useQuery({
  queryKey: ['dashboard', 'expired'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiredDocuments()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const expiringQuery = useQuery({
  queryKey: ['dashboard', 'expiring'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiringSoon(30)
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const unlockRequestsQuery = useQuery({
  queryKey: ['dashboard', 'unlock-requests'],
  queryFn: async () => {
    if (!authStore.isAdmin) return []
    const response = await schedulesApi.getUnlockRequests()
    return response.data
  },
  enabled: computed(() => authStore.isAdmin),
  staleTime: 0,
  gcTime: 0,
})

function formatDate(dateString: string) {
  if (!dateString) return ''
  return format(new Date(dateString), 'MMM dd, yyyy HH:mm')
}

async function approveUnlock(request: WeeklyPlanning) {
  isApprovingUnlock.value = request.id
  try {
    await schedulesApi.unlockWeek(request.year, request.week_number)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Semana desbloqueada correctamente.',
      life: 3000
    })
    unlockRequestsQuery.refetch()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo desbloquear la semana.',
      life: 3000
    })
  } finally {
    isApprovingUnlock.value = null
  }
}
</script>
