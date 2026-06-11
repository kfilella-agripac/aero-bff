<template>
  <form @submit.prevent="$emit('submit')" class="space-y-4">
    <!-- Code -->
    <div>
      <label for="code" class="block text-sm font-semibold text-slate-700 mb-2">
        Código de Solicitud
      </label>
      <InputText
        id="code"
        v-model="modelValue.code"
        placeholder="ej. RQ-2026-001"
        class="w-full"
        :disabled="disabled"
      />
    </div>

    <!-- Date Selection -->
    <div>
      <label for="date" class="block text-sm font-semibold text-slate-700 mb-2">
        Fecha de Vuelo <span class="text-red-500">*</span>
      </label>
      <Calendar
        id="date"
        v-model="modelValue.scheduled_date"
        dateFormat="yy-mm-dd"
        :minDate="isEditMode ? undefined : new Date()"
        showIcon
        class="w-full"
        :invalid="!!errors.scheduled_date"
        :disabled="disabled"
      />
      <small v-if="errors.scheduled_date" class="text-red-500">{{ errors.scheduled_date }}</small>
    </div>

    <!-- Pilot Selection -->
    <div>
      <label for="pilot" class="block text-sm font-semibold text-slate-700 mb-2">
        Piloto <span class="text-red-500">*</span>
      </label>
      <Dropdown
        id="pilot"
        v-model="modelValue.piloto_id"
        :options="validPilotsForAircraft"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar piloto"
        class="w-full"
        :loading="loadingStates.pilots"
        :invalid="!!errors.piloto_id"
        :disabled="disabled || !modelValue.aeronave_id"
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-user text-blue-600"></i>
            <span>{{ getPilotLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">
            {{ modelValue.aeronave_id ? 'Seleccionar piloto' : 'Seleccionar aeronave primero' }}
          </span>
        </template>
        <template #option="{ option }">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-2">
              <i class="pi pi-user text-blue-600"></i>
              <span>{{ option.label }}</span>
            </div>
            <Tag v-if="option.valid" severity="success" value="Válido" icon="pi pi-check" rounded />
            <Tag v-else severity="danger" value="Inválido" icon="pi pi-times" rounded />
          </div>
        </template>
      </Dropdown>
      <small v-if="errors.piloto_id" class="text-red-500">{{ errors.piloto_id }}</small>
    </div>

    <!-- Aircraft Selection -->
    <div>
      <label for="aircraft" class="block text-sm font-semibold text-slate-700 mb-2">
        Aeronave <span class="text-red-500">*</span>
      </label>
      <Dropdown
        id="aircraft"
        v-model="modelValue.aeronave_id"
        :options="validAircraftOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar aeronave"
        class="w-full"
        :loading="loadingStates.aircraft"
        :invalid="!!errors.aeronave_id"
        :disabled="disabled"
        @change="$emit('aircraft-change')"
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-send text-green-600"></i>
            <span>{{ getAircraftLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">Seleccionar aeronave</span>
        </template>
        <template #option="{ option }">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-2">
              <i class="pi pi-send text-green-600"></i>
              <div>
                <div>{{ option.label }}</div>
                <small class="text-slate-500">{{ option.type }} - {{ option.registration }}</small>
              </div>
            </div>
            <Tag v-if="option.valid" severity="success" value="Válida" icon="pi pi-check" rounded />
            <Tag v-else severity="danger" value="Vencida" icon="pi pi-times" rounded />
          </div>
        </template>
      </Dropdown>
      <small v-if="errors.aeronave_id" class="text-red-500">{{ errors.aeronave_id }}</small>
    </div>

    <!-- Pista (Runway) -->
    <div>
      <label for="pista" class="block text-sm font-semibold text-slate-700 mb-2">
        Pista <span class="text-red-500">*</span>
      </label>
      <Dropdown
        id="pista"
        v-model="modelValue.pista_id"
        :options="pistaOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar pista"
        class="w-full"
        :loading="loadingStates.pistas"
        :invalid="!!errors.pista_id"
        :disabled="disabled"
        filter
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-map text-purple-600"></i>
            <span>{{ getPistaLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">Seleccionar pista</span>
        </template>
      </Dropdown>
      <small v-if="errors.pista_id" class="text-red-500">{{ errors.pista_id }}</small>
    </div>

    <!-- Farm Selection -->
    <div>
      <label for="farm" class="block text-sm font-semibold text-slate-700 mb-2">
        Finca <span class="text-red-500">*</span>
      </label>
      <Dropdown
        id="farm"
        v-model="modelValue.finca_id"
        :options="farmOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar finca"
        class="w-full"
        :loading="loadingStates.farms"
        :invalid="!!errors.finca_id"
        :disabled="disabled"
        filter
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-map-marker text-orange-600"></i>
            <span>{{ getFarmLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">Seleccionar finca</span>
        </template>
      </Dropdown>
      <small v-if="errors.finca_id" class="text-red-500">{{ errors.finca_id }}</small>
    </div>

    <!-- Finca Sector (optional) -->
    <div v-if="modelValue.finca_id">
      <label for="fincaSector" class="block text-sm font-semibold text-slate-700 mb-2">
        Sector de Finca (Opcional)
      </label>
      <Dropdown
        id="fincaSector"
        v-model="modelValue.finca_sector_id"
        :options="fincaSectorOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar sector"
        class="w-full"
        :loading="loadingStates.sectors"
        :disabled="disabled"
        showClear
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-map text-teal-600"></i>
            <span>{{ getFincaSectorLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">Seleccionar sector (opcional)</span>
        </template>
        <template #option="{ option }">
          <div class="flex items-center justify-between w-full">
            <span>{{ option.label }}</span>
            <span v-if="option.has" class="text-xs text-slate-500 ml-2">{{ option.has }} has</span>
          </div>
        </template>
      </Dropdown>
    </div>

    <!-- Hectares -->
    <div>
      <label for="hectares" class="block text-sm font-semibold text-slate-700 mb-2">
        Hectáreas
      </label>
      <InputNumber
        id="hectares"
        v-model="modelValue.hectares"
        :min="0"
        placeholder="0.00"
        class="w-full"
        suffix=" has"
        :disabled="disabled"
      />
      <small class="text-slate-500">
        {{ selectedFincaSector?.has ? `Sector: ${selectedFincaSector.has} has` : selectedFarm?.has ? `Finca: ${selectedFarm.has} has` : '' }}
      </small>
    </div>

    <!-- Zona (optional) -->
    <div>
      <label for="zona" class="block text-sm font-semibold text-slate-700 mb-2">
        Zona (Opcional)
      </label>
      <Dropdown
        id="zona"
        v-model="modelValue.zona_id"
        :options="zonaOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar zona"
        class="w-full"
        :loading="loadingStates.zonas"
        :disabled="disabled"
        showClear
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-globe text-indigo-600"></i>
            <span>{{ getZonaLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">Seleccionar zona (opcional)</span>
        </template>
      </Dropdown>
    </div>

    <!-- Notes -->
    <div>
      <label for="notes" class="block text-sm font-semibold text-slate-700 mb-2">
        Notas (Opcional)
      </label>
      <Textarea
        id="notes"
        v-model="modelValue.notes"
        rows="3"
        placeholder="Agregar notas adicionales..."
        class="w-full"
        :disabled="disabled"
      />
    </div>

    <!-- Validation Summary -->
    <div v-if="validationSummary && !disabled" class="mt-4">
      <Message v-if="!validationSummary.canCreate" severity="error" :closable="false">
        <div class="space-y-1">
          <p class="font-semibold">No se puede crear el vuelo - errores de validación:</p>
          <ul class="list-disc list-inside text-sm">
            <li v-for="(error, idx) in validationSummary.errors" :key="idx">{{ error }}</li>
          </ul>
        </div>
      </Message>
      <Message v-else severity="success" :closable="false">
        <div class="flex items-center gap-2">
          <i class="pi pi-check-circle"></i>
          <span class="font-semibold">Listo para crear vuelo - ¡todas las validaciones pasaron!</span>
        </div>
      </Message>
    </div>
  </form>
</template>

<script setup lang="ts">
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'
import Message from 'primevue/message'

const props = defineProps<{
  modelValue: any
  errors: Record<string, string>
  disabled: boolean
  isEditMode: boolean
  validAircraftOptions: any[]
  validPilotsForAircraft: any[]
  pistaOptions: any[]
  farmOptions: any[]
  fincaSectorOptions: any[]
  zonaOptions: any[]
  selectedAircraft: any
  selectedFarm: any
  selectedFincaSector: any
  validationSummary: any
  loadingStates: any
}>()

defineEmits(['submit', 'aircraft-change'])

function getPilotLabel(pilotId: number) {
  return props.validPilotsForAircraft.find((p: any) => p.value === pilotId)?.label || ''
}

function getAircraftLabel(aircraftId: number) {
  return props.validAircraftOptions.find((a: any) => a.value === aircraftId)?.label || ''
}

function getFarmLabel(farmId: number) {
  return props.farmOptions.find((f: any) => f.value === farmId)?.label || ''
}

function getPistaLabel(pistaId: number) {
  return props.pistaOptions.find((p: any) => p.value === pistaId)?.label || ''
}

function getZonaLabel(zonaId: number) {
  return props.zonaOptions.find((z: any) => z.value === zonaId)?.label || ''
}

function getFincaSectorLabel(sectorId: number) {
  return props.fincaSectorOptions.find((s: any) => s.value === sectorId)?.label || ''
}
</script>
