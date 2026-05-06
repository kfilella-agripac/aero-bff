<template>
  <Dialog
    v-model:visible="isVisible"
    :header="`Detalle de Pre-vuelo: ${schedule?.aeronave?.name || ''}`"
    modal
    :style="{ width: '90vw', maxWidth: '800px' }"
    :closable="true"
  >
    <div v-if="isLoading" class="flex justify-center py-8">
      <ProgressSpinner />
    </div>

    <div v-else-if="prevueloData" class="space-y-6">
      <!-- Resumen General -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <p class="text-xs text-slate-500 uppercase font-bold mb-1">Estado General</p>
          <Tag 
            :severity="prevueloData.is_airworthy ? 'success' : 'danger'" 
            :value="prevueloData.is_airworthy ? 'APTO PARA VUELO' : 'NO APTO'"
            class="text-sm"
          />
        </div>
        <div class="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <p class="text-xs text-slate-500 uppercase font-bold mb-1">Tacómetro Salida</p>
          <p class="text-lg font-mono font-bold">{{ prevueloData.tacometro_salida || '-' }}</p>
        </div>
        <div class="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <p class="text-xs text-slate-500 uppercase font-bold mb-1">Pista</p>
          <p class="font-medium">{{ prevueloData.pista || '-' }}</p>
        </div>
      </div>

      <!-- Checklist -->
      <div>
        <h3 class="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
          <i class="pi pi-list"></i>
          Inspección de Checklist ({{ aircraftType === 'thrush' ? 'Thrush' : 'Cessna' }})
        </h3>
        
        <div class="border border-slate-200 rounded-xl overflow-hidden">
          <DataTable :value="checklistItems" stripedRows class="text-sm">
            <Column field="label" header="Ítem / Inspección" />
            <Column field="status" header="Estado" style="width: 150px">
              <template #body="{ data }">
                <Tag 
                  :severity="data.status === 'sat' ? 'success' : (data.status === 'no_sat' ? 'danger' : 'secondary')" 
                  :value="data.status === 'sat' ? 'SAT' : (data.status === 'no_sat' ? 'NO SAT' : 'N/A')"
                />
              </template>
            </Column>
          </DataTable>
        </div>
      </div>

      <!-- Observaciones -->
      <div v-if="prevueloData.observations" class="p-4 rounded-lg bg-amber-50 border border-amber-200">
        <p class="text-xs text-amber-600 uppercase font-bold mb-1">Observaciones / Novedades</p>
        <p class="text-amber-900">{{ prevueloData.observations }}</p>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <i class="pi pi-info-circle text-4xl text-slate-300 mb-3"></i>
      <p class="text-slate-500">No se encontraron datos de pre-vuelo para este programa.</p>
    </div>

    <template #footer>
      <Button label="Cerrar" @click="handleClose" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import apiClient from '@/api/apiClient'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import ProgressSpinner from 'primevue/progressspinner'
import type { FlightSchedule } from '@/types/schedule'

const props = defineProps<{
  visible: boolean
  schedule: FlightSchedule | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const prevueloQuery = useQuery({
  queryKey: computed(() => ['prevuelo', props.schedule?.id]),
  queryFn: async () => {
    if (!props.schedule?.id) return null
    const response = await apiClient.get(`/flight-schedules/${props.schedule.id}/prevuelo`)
    return response.data
  },
  enabled: computed(() => !!props.schedule?.id && props.visible)
})

const isLoading = computed(() => prevueloQuery.isLoading.value)
const prevueloData = computed(() => prevueloQuery.data.value?.prevuelo)
const aircraftType = computed(() => prevueloQuery.data.value?.aircraft_type)

const cessnaLabels: Record<string, string> = {
  acc_checklist_seal: 'Lista de chequeo con sello ACC',
  airworthiness_cert: 'Certificado Aeronavegabilidad',
  insurance_cert_valid: 'Certificado Seguros vigente',
  radio_cert_valid: 'Certificado Radios vigente',
  registration_cert: 'Certificado Matrícula',
  parking_brake_set: 'Freno de parqueo configurado',
  control_lock_released: 'Control Lock (Release)',
  magneto_switches_off: 'Magneto Switches (Off)',
  master_switch_off: 'Master Switch (Off)',
  fuel_shutoff_valve_on: 'Fuel Shutoff Valve (On)',
  cockpit_items_secured: 'Cabina asegurada',
  control_system_clear: 'Sistemas de control libres',
  static_source_check: 'Static Source Check',
  tail_wheel_inflation: 'Inflado rueda cola',
  control_surface_movement: 'Movimiento superficies control',
  fuel_strainer_drain: 'Drenaje Strainer combustible',
  fuel_reservoir_drain: 'Drenaje Reservorio combustible',
  spray_left_boom_security: 'Seguridad Boom Izquierdo',
  pitot_tube_cover_remove: 'Pitot Tube Cover (Remove)',
  fuel_left_tank_vent_opening_check: 'Ventilación tanque IZQ',
  stall_warning_vane_check: 'Stall Warning Vane',
  fuel_left_quantity: 'Cantidad combustible IZQ',
  fuel_left_filler_cap_secured: 'Tapa combustible IZQ segura',
  fuel_left_tank_sump_drain: 'Drenaje Sump IZQ',
  left_wheel_tire_inflation: 'Inflado rueda principal IZQ',
  hydraulic_reservoir: 'Reservorio Hidráulico',
  agriculture_equipment_security_check: 'Seguridad equipo agrícola',
  engine_oil_dipstick_check: 'Nivel aceite motor',
  engine_oil_filler_cap: 'Tapa aceite motor',
  inductor_air_inlet: 'Entrada aire inductor',
  engine_cooling_air_inlet: 'Entrada aire enfriamiento',
  propeller_spinner_check: 'Hélice y Spinner',
  right_wheel_tire_inflation: 'Inflado rueda principal DER',
  fuel_right_quantity: 'Cantidad combustible DER',
  fuel_right_filler_cap_secured: 'Tapa combustible DER segura',
  fuel_right_tank_sump_drain: 'Drenaje Sump DER',
  fuel_right_tank_vent_opening_check: 'Ventilación tanque DER',
  aileron_movement_security_check: 'Seguridad movimiento alerón',
  spray_right_boom_security: 'Seguridad Boom Derecho'
}

const thrushLabels: Record<string, string> = {
  control_lock: 'Control Lock (Remove)',
  ignition_switch: 'Ignition Switch (Off)',
  power_level: 'Power Level (Forward Idle)',
  fuel_level: 'Fuel Level (Cut Off)',
  fuel_valve: 'Fuel Valve (On)',
  parking_brake: 'Parking Brake (Test/Set)',
  battery_switch: 'Battery Switch (On)',
  fuel_quantity: 'Fuel Quantity (Check)',
  battery_switch_two: 'Battery Switch 2 (On)',
  elevator_trim: 'Elevator Trim (Set for T.O.)',
  oil_quantity: 'Oil Quantity (Check)',
  wing_flap: 'Wing Flap (Check)',
  spray_boom: 'Spray Boom (Check)',
  aileron: 'Aileron (Check)',
  aileron_hinges: 'Aileron Hinges (Check)',
  wing_tip: 'Wing Tip (Check)',
  wing_leading_edge: 'Wing Leading Edge (Check)',
  wing_tie_down: 'Wing Tie Down (Remove)',
  wing_fuel_quantity: 'Fuel Quantity Visually',
  oil_cooler: 'Oil Cooler (Check)',
  accessory_section: 'Accessory Section',
  air_filter: 'Air Filter (Check)',
  main_wheel_tire: 'Main Wheel Tire (Check)',
  left_wing_sump: 'Left Wing Sump (Drain)',
  header_tank_sump: 'Header Tank Sump (Drain)',
  left_fuel_vent_sump: 'Left Fuel Vent Sump (Drain)',
  firewall_fuel_filter: 'Firewall Fuel Filter (Drain)',
  firewall_fuel_filter_bypass: 'Firewall Fuel Filter Bypass',
  fuel_vent: 'Fuel Vent (Check)',
  engine: 'Engine (Check)',
  propeller_spinner: 'Propeller Spinner (Check)',
  propeller_blades: 'Propeller Blades (Check)',
  wheel_chocks: 'Wheel Chocks (Remove)',
  pitot_mast: 'Pitot Mast (Check)',
  wing_tie_down_two: 'Wing Tie Down 2 (Remove)',
  battery_vent: 'Battery Vent (Check)',
  static_port_opening: 'Static Port Opening 1',
  static_port_opening_two: 'Static Port Opening 2',
  rear_cockpit: 'Rear Cockpit (Check)',
  rear_cockpit_door: 'Rear Cockpit Door (Closed)',
  empennage: 'Empennage (Condition)',
  struts: 'Struts (Condition)',
  tail_wheel_tire: 'Tail Wheel Tire (Check)',
  tail_wheel_spring: 'Tail Wheel Spring',
  tail_wheel_assembly: 'Tail Wheel Assembly',
  rudder_and_elevator: 'Rudder and Elevator',
  rudder_gust_lock: 'Rudder Gust Lock (Remove)',
  elevator_trim_tabs: 'Elevator Trim Tabs',
  tail_te_down: 'Tail Tie-Down (Remove)'
}

const checklistItems = computed(() => {
  if (!prevueloData.value) return []
  
  const labels = aircraftType.value === 'thrush' ? thrushLabels : cessnaLabels
  const items: { label: string; status: string }[] = []

  Object.entries(labels).forEach(([field, label]) => {
    if (prevueloData.value[field] !== undefined) {
      items.push({
        label,
        status: prevueloData.value[field]
      })
    }
  })

  return items
})

function handleClose() {
  isVisible.value = false
}
</script>
