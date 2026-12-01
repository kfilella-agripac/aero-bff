<template>
  <div class="p-6">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-slate-800">Panel de Control</h1>
      <p class="text-slate-600 mt-1">
        {{ authStore.isAdmin ? 'Resumen administrativo y alertas de documentos' : 'Seguimiento operativo y cumplimiento de hectáreas' }}
      </p>
    </div>

    <!-- Admin Dashboard -->
    <div v-if="authStore.isAdmin">
      <!-- Statistics Cards (Admin) -->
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
      <div v-if="unlockRequestsQuery.data.value && unlockRequestsQuery.data.value.length > 0" class="mb-8">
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
                  @click="$router.push({ name: 'schedules-weekly', query: { week: request.week_number, year: request.year } })"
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

      <!-- Quick Actions (Admin) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          @click="$router.push('/schedules/weekly')"
          class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
        >
          <i class="pi pi-calendar text-xl"></i>
          <span>Planificación Semanal</span>
        </button>
        <button
          @click="$router.push('/documents')"
          class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
        >
          <i class="pi pi-file text-xl"></i>
          <span>Gestión de Documentos</span>
        </button>
        <button
          @click="$router.push('/pilots')"
          class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
        >
          <i class="pi pi-users text-xl"></i>
          <span>Administrar Pilotos</span>
        </button>
      </div>
    </div>

    <!-- Pilot Tachometer Limits (Only for Pilots) -->
    <div v-if="authStore.isPilot" class="mb-8">
      <div v-if="tachometerLimitsQuery.isLoading.value" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton height="160px" borderRadius="12px" />
        <Skeleton height="160px" borderRadius="12px" />
        <Skeleton height="160px" borderRadius="12px" />
      </div>
      <div v-else-if="tachometerLimitsQuery.data.value" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Daily Limit -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-slate-700">Límite Diario</h3>
            <i class="pi pi-clock text-blue-500"></i>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end">
              <span class="text-2xl font-bold text-slate-800">{{ tachometerLimitsQuery.data.value.usage.daily.toFixed(2) }}</span>
              <span class="text-sm text-slate-500">/ {{ tachometerLimitsQuery.data.value.limits.daily.toFixed(2) }} hrs</span>
            </div>
            <ProgressBar 
              :value="calculatePercentage(tachometerLimitsQuery.data.value.usage.daily, tachometerLimitsQuery.data.value.limits.daily)"
              :showValue="false"
              :class="getProgressClass(tachometerLimitsQuery.data.value.usage.daily, tachometerLimitsQuery.data.value.limits.daily)"
            />
            <p class="text-xs text-slate-500 text-right">
              Restante: {{ tachometerLimitsQuery.data.value.remaining.daily.toFixed(2) }} hrs
            </p>
          </div>
        </div>

        <!-- Monthly Limit -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-slate-700">Límite Mensual</h3>
            <i class="pi pi-calendar text-purple-500"></i>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end">
              <span class="text-2xl font-bold text-slate-800">{{ tachometerLimitsQuery.data.value.usage.monthly.toFixed(2) }}</span>
              <span class="text-sm text-slate-500">/ {{ tachometerLimitsQuery.data.value.limits.monthly.toFixed(2) }} hrs</span>
            </div>
            <ProgressBar 
              :value="calculatePercentage(tachometerLimitsQuery.data.value.usage.monthly, tachometerLimitsQuery.data.value.limits.monthly)"
              :showValue="false"
              :class="getProgressClass(tachometerLimitsQuery.data.value.usage.monthly, tachometerLimitsQuery.data.value.limits.monthly)"
            />
            <p class="text-xs text-slate-500 text-right">
              Restante: {{ tachometerLimitsQuery.data.value.remaining.monthly.toFixed(2) }} hrs
            </p>
          </div>
        </div>

        <!-- Yearly Limit -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-slate-700">Límite Anual</h3>
            <i class="pi pi-chart-line text-green-500"></i>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end">
              <span class="text-2xl font-bold text-slate-800">{{ tachometerLimitsQuery.data.value.usage.yearly.toFixed(2) }}</span>
              <span class="text-sm text-slate-500">/ {{ tachometerLimitsQuery.data.value.limits.yearly.toFixed(2) }} hrs</span>
            </div>
            <ProgressBar 
              :value="calculatePercentage(tachometerLimitsQuery.data.value.usage.yearly, tachometerLimitsQuery.data.value.limits.yearly)"
              :showValue="false"
              :class="getProgressClass(tachometerLimitsQuery.data.value.usage.yearly, tachometerLimitsQuery.data.value.limits.yearly)"
            />
            <p class="text-xs text-slate-500 text-right">
              Restante: {{ tachometerLimitsQuery.data.value.remaining.yearly.toFixed(2) }} hrs
            </p>
          </div>
        </div>
      </div>
    </div>   

    <!-- Jefe de Pista Dashboard (Unificado con todas las facultades de plataforma y pista) -->
    <div v-else-if="authStore.isJefePista" class="space-y-8">
      <!-- Main KPIs (Hectares and Weekly Progress) -->
      <div v-if="overviewQuery.data.value" class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <!-- Hectares Progress Card -->
        <div class="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-xl font-bold text-slate-800">Cumplimiento de Hectáreas</h2>
              <p class="text-slate-500">Progreso de la semana actual</p>
            </div>
            <div class="text-right">
              <span class="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {{ Math.round((overviewQuery.data.value.hectares_completed_week / (overviewQuery.data.value.hectares_planned_week || 1)) * 100) }}% Completado
              </span>
            </div>
          </div>
          
          <div class="flex flex-col md:flex-row items-center gap-8">
            <div class="flex-1 w-full">
              <div class="space-y-6">
                <div>
                  <div class="flex justify-between mb-2">
                    <span class="text-slate-600 font-medium">Hectáreas Completadas</span>
                    <span class="text-slate-800 font-bold">{{ overviewQuery.data.value.hectares_completed_week }} ha</span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                    <div 
                      class="bg-blue-600 h-full rounded-full transition-all duration-1000"
                      :style="{ width: `${Math.min(100, (overviewQuery.data.value.hectares_completed_week / (overviewQuery.data.value.hectares_planned_week || 1)) * 100)}%` }"
                    ></div>
                  </div>
                </div>
                <div>
                  <div class="flex justify-between mb-2">
                    <span class="text-slate-600 font-medium">Meta Planificada (Semana)</span>
                    <span class="text-slate-800 font-bold">{{ overviewQuery.data.value.hectares_planned_week }} ha</span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-2"></div>
                </div>
              </div>
            </div>
            
            <div class="w-px h-24 bg-slate-100 hidden md:block"></div>
            
            <div class="grid grid-cols-2 gap-4 w-full md:w-auto">
              <div class="text-center p-4 bg-slate-50 rounded-xl">
                <p class="text-xs text-slate-500 uppercase font-bold mb-1">Pendiente</p>
                <p class="text-xl font-bold text-slate-800">
                  {{ Math.max(0, overviewQuery.data.value.hectares_planned_week - overviewQuery.data.value.hectares_completed_week).toFixed(1) }}
                </p>
                <p class="text-[10px] text-slate-400 italic">Hectáreas</p>
              </div>
              <div class="text-center p-4 bg-blue-50 rounded-xl">
                <p class="text-xs text-blue-600 uppercase font-bold mb-1">Vuelos</p>
                <p class="text-xl font-bold text-blue-700">{{ overviewQuery.data.value.flights_this_week }}</p>
                <p class="text-[10px] text-blue-400 italic">Programados</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Weekly Flights Stats Card -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-center">
          <h2 class="text-lg font-bold text-slate-800 mb-4">Estado de la Semana</h2>
          <div class="space-y-4">
            <div class="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
              <div class="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                <i class="pi pi-calendar"></i>
              </div>
              <div>
                <p class="text-xs text-slate-500 font-bold uppercase">Total Vuelos</p>
                <p class="text-lg font-bold text-slate-800">{{ overviewQuery.data.value.flights_this_week }}</p>
              </div>
            </div>
            <div class="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
              <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                <i class="pi pi-check-circle"></i>
              </div>
              <div>
                <p class="text-xs text-green-600 font-bold uppercase">Completados</p>
                <p class="text-lg font-bold text-slate-800">
                  {{ overviewQuery.data.value.flights_completed_week }} 
                  <span class="text-xs text-slate-400 font-normal">({{ overviewQuery.data.value.flights_completed_today }} hoy)</span>
                </p>
              </div>
            </div>
          </div>
          <Button 
            label="Ver Planificación" 
            icon="pi pi-external-link" 
            class="mt-6 w-full" 
            outlined
            @click="$router.push('/schedules/weekly')"
          />
        </div>
      </div>

      <!-- Today's Operations Section -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <i class="pi pi-clock text-blue-600"></i>
          Operaciones de Hoy
        </h2>
        
        <div v-if="overviewQuery.data.value" class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white p-6 rounded-xl border-l-4 border-blue-500 shadow-sm border-y border-r border-slate-200">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-slate-500 font-bold text-xs uppercase mb-1">Programados</p>
                <p class="text-3xl font-black text-slate-800">{{ overviewQuery.data.value.flights_today_scheduled }}</p>
              </div>
              <i class="pi pi-calendar-plus text-3xl text-blue-200"></i>
            </div>
          </div>
          
          <div class="bg-white p-6 rounded-xl border-l-4 border-amber-500 shadow-sm border-y border-r border-slate-200">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-amber-600 font-bold text-xs uppercase mb-1">En Progreso</p>
                <p class="text-3xl font-black text-slate-800">{{ overviewQuery.data.value.flights_today_in_progress }}</p>
              </div>
              <i class="pi pi-spin pi-spinner text-3xl text-amber-200"></i>
            </div>
          </div>
          
          <div class="bg-white p-6 rounded-xl border-l-4 border-green-500 shadow-sm border-y border-r border-slate-200">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-green-600 font-bold text-xs uppercase mb-1">Finalizados</p>
                <p class="text-3xl font-black text-slate-800">{{ overviewQuery.data.value.flights_today_completed }}</p>
              </div>
              <i class="pi pi-check-circle text-3xl text-green-200"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions (Jefe) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          @click="$router.push('/schedules/weekly')"
          class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 px-8 rounded-2xl flex items-center justify-between transition-all duration-300 hover:shadow-xl group"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <i class="pi pi-calendar text-2xl"></i>
            </div>
            <div class="text-left">
              <p class="text-lg">Planificar Semana</p>
              <p class="text-blue-100 text-xs font-normal">Gestionar itinerarios de vuelo</p>
            </div>
          </div>
          <i class="pi pi-arrow-right transition-transform group-hover:translate-x-2"></i>
        </button>
        
        <button
          @click="$router.push('/asignar-vuelos')"
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-6 px-8 rounded-2xl flex items-center justify-between transition-all duration-300 hover:shadow-xl group"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <i class="pi pi-pencil text-2xl"></i>
            </div>
            <div class="text-left">
              <p class="text-lg">Asignar Vuelos</p>
              <p class="text-indigo-100 text-xs font-normal">Pilotos y aeronaves</p>
            </div>
          </div>
          <i class="pi pi-arrow-right transition-transform group-hover:translate-x-2"></i>
        </button>

        <button
          @click="$router.push('/bitacora')"
          class="bg-slate-800 hover:bg-slate-900 text-white font-bold py-6 px-8 rounded-2xl flex items-center justify-between transition-all duration-300 hover:shadow-xl group"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <i class="pi pi-book text-2xl text-slate-400"></i>
            </div>
            <div class="text-left">
              <p class="text-lg">Ver Bitácora Diaria</p>
              <p class="text-slate-400 text-xs font-normal">Consultar registros de hoy</p>
            </div>
          </div>
          <i class="pi pi-arrow-right transition-transform group-hover:translate-x-2"></i>
        </button>
      </div>

      <!-- Detalle Operativo por Pistas -->
      <JefePistaDashboard />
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
import { pilotsApi } from '@/api/pilots'
import { schedulesApi } from '@/api/schedules'
import { useToast } from 'primevue/usetoast'
import { format } from 'date-fns'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import JefePistaDashboard from '@/components/dashboard/JefePistaDashboard.vue'
import Skeleton from 'primevue/skeleton'
import Dialog from 'primevue/dialog'
import type { WeeklyPlanning } from '@/types/schedule'
import ProgressBar from 'primevue/progressbar'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()
const showAlertsDialog = ref(false)
const isApprovingUnlock = ref<number | null>(null)

onMounted(() => {
  // If user is not admin or jefe_pista, they shouldn't be here
  if (!authStore.isAdmin && !authStore.isJefePista) {
    router.push('/login')
  }
})

const overviewQuery = useQuery({
  queryKey: ['dashboard', 'overview'],
  queryFn: async () => {
    const response = await dashboardApi.getOverview()
    return response.data
  },
  enabled: computed(() => authStore.isAdmin || authStore.isJefePista),
  staleTime: 0,
  gcTime: 0,
})

const expiredQuery = useQuery({
  queryKey: ['dashboard', 'expired'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiredDocuments()
    return response.data
  },
  enabled: computed(() => authStore.isAdmin),
  staleTime: 0,
  gcTime: 0,
})

const expiringQuery = useQuery({
  queryKey: ['dashboard', 'expiring'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiringSoon(30)
    return response.data
  },
  enabled: computed(() => authStore.isAdmin),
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
// Pilot specific data
const pilotDataQuery = useQuery({
  queryKey: ['pilot', 'me'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data.find(p => p.user_id === authStore.user?.id)
  },
  enabled: computed(() => authStore.isPilot),
})

const tachometerLimitsQuery = useQuery({
  queryKey: ['pilot', 'tachometer-limits', computed(() => pilotDataQuery.data.value?.id)],
  queryFn: async () => {
    if (!pilotDataQuery.data.value?.id) return null
    const response = await pilotsApi.getTachometerLimits(pilotDataQuery.data.value.id)
    return response.data
  },
  enabled: computed(() => !!pilotDataQuery.data.value?.id),
})

function calculatePercentage(usage: number, limit: number) {
  if (!limit) return 0
  return Math.min(Math.round((usage / limit) * 100), 100)
}

function getProgressClass(usage: number, limit: number) {
  const percentage = (usage / limit) * 100
  if (percentage >= 90) return 'tachometer-critical'
  if (percentage >= 75) return 'tachometer-warning'
  return 'tachometer-normal'
}
</script>

<style scoped>
:deep(.tachometer-critical .p-progressbar-value) {
  background: #ef4444;
}
:deep(.tachometer-warning .p-progressbar-value) {
  background: #f59e0b;
}
:deep(.tachometer-normal .p-progressbar-value) {
  background: #3b82f6;
}
</style>
