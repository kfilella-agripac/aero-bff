<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="dialogTitle"
    :closable="true"
    :draggable="false"
    class="w-full max-w-4xl"
  >
    <div v-if="loading" class="flex justify-center py-8">
      <i class="pi pi-spin pi-spinner text-4xl text-slate-400"></i>
    </div>

    <div v-else-if="!prevueloData" class="text-center py-8">
      <i class="pi pi-info-circle text-4xl text-slate-400 mb-4 block"></i>
      <p class="text-slate-600">No existe prevuelo para este vuelo</p>
    </div>

    <div v-else class="space-y-6">
      <!-- Basic Info -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="text-sm font-semibold text-slate-700">Fecha</label>
          <p class="text-slate-900">{{ formatDate(prevueloData.scheduled_date) }}</p>
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Estado</label>
          <Tag :severity="getStatusSeverity(prevueloData.status)" :value="prevueloData.status" />
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Aeronave</label>
          <p class="text-slate-900">{{ prevueloData.aircraft_name || '-' }}</p>
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Matrícula</label>
          <p class="text-slate-900">{{ prevueloData.registration || '-' }}</p>
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Piloto</label>
          <p class="text-slate-900">{{ prevueloData.piloto?.name || '-' }}</p>
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Pista</label>
          <p class="text-slate-900">{{ prevueloData.pista || '-' }}</p>
        </div>
      </div>

      <!-- Airworthy -->
      <div class="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
        <i 
          :class="prevueloData.is_airworthy ? 'pi pi-check-circle text-green-600' : 'pi pi-times-circle text-red-600'"
          class="text-xl"
        ></i>
        <span class="font-semibold" :class="prevueloData.is_airworthy ? 'text-green-700' : 'text-red-700'">
          {{ prevueloData.is_airworthy ? 'Aeronave Apta' : 'Aeronave No Apta' }}
        </span>
      </div>

      <!-- Tachometer -->
      <div v-if="prevueloData.tacometro_salida || prevueloData.tacometro_llegada" class="grid grid-cols-2 gap-4">
        <div>
          <label class="text-sm font-semibold text-slate-700">Tacómetro Salida</label>
          <p class="text-slate-900">{{ prevueloData.tacometro_salida || '-' }}</p>
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Tacómetro Llegada</label>
          <p class="text-slate-900">{{ prevueloData.tacometro_llegada || '-' }}</p>
        </div>
      </div>

      <!-- Bitacora -->
      <div v-if="prevueloData.bitacora">
        <label class="text-sm font-semibold text-slate-700 mb-2 block">Bitácora</label>
        <div class="p-3 bg-slate-50 rounded-lg text-slate-900 whitespace-pre-wrap">
          {{ prevueloData.bitacora }}
        </div>
      </div>

      <!-- Observations -->
      <div v-if="prevueloData.observations">
        <label class="text-sm font-semibold text-slate-700 mb-2 block">Observaciones</label>
        <div class="p-3 bg-yellow-50 rounded-lg text-yellow-900 whitespace-pre-wrap">
          {{ prevueloData.observations }}
        </div>
      </div>

      <!-- Cessna Sections -->
      <div v-if="aircraftType === 'cessna'">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Checklist Pre-Vuelo Cessna</h3>
        
        <div class="grid grid-cols-2 gap-3">
          <div v-for="(value, key) in cessnaFields" :key="key" class="flex items-center gap-2 p-2 bg-slate-50 rounded">
            <i 
              :class="prevueloData[key] === 'sat' ? 'pi pi-check text-green-600' : 'pi pi-times text-red-600'"
              class="text-sm"
            ></i>
            <span class="text-sm text-slate-700">{{ value }}</span>
          </div>
        </div>
      </div>

      <!-- Thrush Sections -->
      <div v-if="aircraftType === 'thrush'">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Checklist Pre-Vuelo Thrush</h3>
        
        <div class="grid grid-cols-2 gap-3">
          <div v-for="(value, key) in thrushFields" :key="key" class="flex items-center gap-2 p-2 bg-slate-50 rounded">
            <i 
              :class="prevueloData[key] === 'sat' ? 'pi pi-check text-green-600' : 'pi pi-times text-red-600'"
              class="text-sm"
            ></i>
            <span class="text-sm text-slate-700">{{ value }}</span>
          </div>
        </div>
      </div>

      <!-- Completed At -->
      <div v-if="prevueloData.completed_at" class="text-sm text-slate-500">
        Completado el: {{ formatDateTime(prevueloData.completed_at) }}
      </div>
    </div>

    <template #footer>
      <Button label="Cerrar" @click="visible = false" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { format } from 'date-fns'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

const props = defineProps<{
  visible: boolean
  scheduleId: number | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const loading = ref(false)
const prevueloData = ref<any>(null)
const aircraftType = ref<string>('')

const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const dialogTitle = computed(() => {
  if (aircraftType.value === 'thrush') {
    return 'Pre-Vuelo Thrush'
  } else if (aircraftType.value === 'cessna') {
    return 'Pre-Vuelo Cessna'
  }
  return 'Pre-Vuelo'
})

const cessnaFields: Record<string, string> = {
  acc_checklist_seal: 'Sello Checklist',
  airworthiness_cert: 'Cert. Aeronavegabilidad',
  insurance_cert_valid: 'Seguro Vigente',
  radio_cert_valid: 'Cert. Radio',
  registration_cert: 'Cert. Registro',
  parking_brake_set: 'Freno Parking',
  control_lock_released: 'Cerradura Control',
  magneto_switches_off: 'Magetos Off',
  master_switch_off: 'Master Switch Off',
  fuel_shutoff_valve_on: 'Válvula Combustible',
  cockpit_items_secured: 'Objetos Cabin',
  control_system_clear: 'Sistema Control',
  static_source_check: 'Fuente Estática',
  tail_wheel_inflation: 'Inflado Rueda Cola',
  control_surface_movement: 'Movimiento Superficies',
  fuel_strainer_drain: 'Drenaje Filtro',
  fuel_reservoir_drain: 'Drenaje Reservorio',
  spray_left_boom_security: 'Seguridad Boom Izq',
  pitot_tube_cover_remove: 'Cubierta Pitot',
  fuel_left_tank_vent_opening_check: 'Vent Tanque Izq',
  stall_warning_vane_check: 'Alerta Stall',
  fuel_left_quantity: 'Cant. Combustible Izq',
  fuel_left_filler_cap_secured: 'Tapa Tanque Izq',
  fuel_left_tank_sump_drain: 'Drenaje Tanque Izq',
  left_wheel_tire_inflation: 'Inflado Rueda Izq',
  hydraulic_reservoir: 'Reservorio Hidráulico',
  agriculture_equipment_security_check: 'Equipo Agrícola',
  engine_oil_dipstick_check: 'Nivel Aceite',
  engine_oil_filler_cap: 'Tapa Aceite',
  inductor_air_inlet: 'Entrada Aire',
  engine_cooling_air_inlet: 'Enfriamiento Motor',
  propeller_spinner_check: 'Hélice',
  right_wheel_tire_inflation: 'Inflado Rueda Der',
  fuel_right_quantity: 'Cant. Combustible Der',
  fuel_right_filler_cap_secured: 'Tapa Tanque Der',
  fuel_right_tank_sump_drain: 'Drenaje Tanque Der',
  fuel_right_tank_vent_opening_check: 'Vent Tanque Der',
  aileron_movement_security_check: 'Movimiento Alerón',
  spray_right_boom_security: 'Boom Der',
}

const thrushFields: Record<string, string> = {
  control_lock: 'Cerradura Control',
  ignition_switch: 'Switch Ignición',
  power_level: 'Nivel Potencia',
  fuel_level: 'Nivel Combustible',
  fuel_valve: 'Válvula Combustible',
  parking_brake: 'Freno Parking',
  battery_switch: 'Switch Batería',
  fuel_quantity: 'Cant. Combustible',
  battery_switch_two: 'Batería 2',
  elevator_trim: 'Trim Elevador',
  oil_quantity: 'Nivel Aceite',
  wing_flap: 'Flap',
  spray_boom: 'Boom Pulverización',
  aileron: 'Alerón',
  aileron_hinges: 'Bisagras Alerón',
  wing_tip: 'Punta Ala',
  wing_leading_edge: 'Borde Ataque',
  wing_tie_down: 'Sujeción Ala',
  wing_fuel_quantity: 'Combustible Ala',
  oil_cooler: 'Enfriador Aceite',
  accessory_section: 'Sección Accesorios',
  air_filter: 'Filtro Aire',
  main_wheel_tire: 'Rueda Principal',
  left_wing_sump: 'Drenaje Ala Izq',
  header_tank_sump: 'Drenaje Tanque Header',
  left_fuel_vent_sump: 'Drenaje Vent Izq',
  firewall_fuel_filter: 'Filtro Combustible',
  firewall_fuel_filter_bypass: 'Bypass Filtro',
  fuel_vent: 'Vent Combustible',
  engine: 'Motor',
  propeller_spinner: 'Hélice',
  propeller_blades: 'Palas Hélice',
  wheel_chocks: 'Calzas',
  pitot_mast: 'Mástil Pitot',
  wing_tie_down_two: 'Sujeción Ala 2',
  battery_vent: 'Vent Batería',
  static_port_opening: 'Puerto Estático',
  rudder_gust_lock: 'Lock Timón',
  empennage: 'Empenaje',
  struts: 'Tirantes',
  tail_wheel_tire: 'Rueda Cola',
  tail_wheel_spring: 'Resorte Rueda Cola',
  tail_wheel_assembly: 'Ensamblaje Rueda Cola',
  rudder_and_elevator: 'Timón y Elevador',
  elevator_trim_tabs: 'Tabs Trim',
  tail_te_down: 'Sujeción Cola',
  static_port_opening_two: 'Puerto Estático 2',
  rear_cockpit: 'Cabina Trasera',
  rear_cockpit_door: 'Puerta Cabina Trasera',
}

async function loadPrevuelo() {
  if (!props.scheduleId) {
    prevueloData.value = null
    return
  }

  loading.value = true
  try {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    const token = localStorage.getItem('auth_token')
    
    const response = await fetch(`${baseUrl}/flight-schedules/${props.scheduleId}/prevuelo`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
    
    const data = await response.json()
    aircraftType.value = data.aircraft_type || ''
    prevueloData.value = data.prevuelo
  } catch (error) {
    console.error('Failed to load prevuelo:', error)
    prevueloData.value = null
  } finally {
    loading.value = false
  }
}

watch(() => props.visible, (newVal) => {
  if (newVal && props.scheduleId) {
    loadPrevuelo()
  }
})

watch(() => props.scheduleId, (newVal) => {
  if (newVal && props.visible) {
    loadPrevuelo()
  }
})

function formatDate(dateString: string) {
  if (!dateString) return '-'
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

function formatDateTime(dateString: string) {
  if (!dateString) return '-'
  const datePart = dateString.includes('T') ? dateString.split('T')[0] : dateString.split(' ')[0]
  const timePart = dateString.includes('T') ? dateString.split('T')[1]?.split('.')[0] : dateString.split(' ')[1]
  const [year, month, day] = datePart.split('-').map(Number)
  const [hour, minute] = timePart ? timePart.split(':').map(Number) : [0, 0]
  return format(new Date(year, month - 1, day, hour, minute), 'MMM dd, yyyy HH:mm')
}

function getStatusSeverity(status: string) {
  const severityMap: Record<string, string> = {
    completed: 'success',
    pending: 'warn',
    cancelled: 'danger',
  }
  return severityMap[status] || 'info'
}
</script>
