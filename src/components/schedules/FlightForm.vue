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
        Piloto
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
        :disabled="disabled"
      >
        <template #value="{ value }">
          <div v-if="value" class="flex items-center gap-2">
            <i class="pi pi-user text-blue-600"></i>
            <span>{{ getPilotLabel(value) }}</span>
          </div>
          <span v-else class="text-slate-400">
            Seleccionar piloto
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
        Aeronave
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
        :disabled="disabled || locationLocked"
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

    <div v-if="modelValue.zona_id">
      <label for="sector" class="block text-sm font-semibold text-slate-700 mb-2">Sector geográfico (Opcional)</label>
      <Dropdown
        id="sector" v-model="modelValue.sector_id" :options="sectorOptions"
        optionLabel="label" optionValue="value" placeholder="Seleccionar sector"
        class="w-full" showClear filter :invalid="!!errors.sector_id"
        :disabled="disabled || locationLocked"
      />
      <small v-if="errors.sector_id" class="text-red-500">{{ errors.sector_id }}</small>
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
        :disabled="disabled || locationLocked"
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
        :max="maxHectares"
        placeholder="0.00"
        class="w-full"
        suffix=" has"
        :disabled="disabled"
      />
      <small v-if="errors.hectares" class="text-red-500 block">{{ errors.hectares }}</small>
      <small class="text-slate-500">
        {{ selectedFincaSector?.has ? `Sector: ${selectedFincaSector.has} has` : selectedFarm?.has ? `Finca: ${selectedFarm.has} has` : '' }}
      </small>
    </div>

    <!-- Estimated Tachometer Hours -->
    <div class="mt-4">
      <label for="estimated_hours" class="block text-sm font-semibold text-slate-700 mb-2">
        Horas de Tacómetro Estimadas
      </label>
      <InputNumber
        id="estimated_hours"
        v-model="modelValue.estimated_tachometer_hours"
        :min="0"
        :minFractionDigits="2"
        :maxFractionDigits="2"
        placeholder="0.00"
        class="w-full"
        suffix=" hrs"
      />
      <small class="text-slate-500 block mt-1">
        Utilizado para validar límites de vuelo del piloto antes de la ejecución.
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
        :disabled="disabled || locationLocked"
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

    <!-- Products and Doses -->
    <div v-if="!isEditMode && !hideProducts" class="mt-6 border-t border-slate-200 pt-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
          <i class="pi pi-box text-blue-600"></i>
          Productos y Dosis (Opcional)
        </h3>
        <Button 
          type="button" 
          label="Añadir Producto" 
          icon="pi pi-plus" 
          size="small" 
          outlined 
          @click="addProduct"
          :disabled="disabled"
        />
      </div>

      <div ref="productsList" class="space-y-4">
        <div v-if="!modelValue.products || modelValue.products.length === 0" class="text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-300">
          <p class="text-slate-500 text-sm">No se han registrado productos para este vuelo.</p>
        </div>

        <div 
          v-for="(product, index) in modelValue.products" 
          :key="index"
          class="p-4 bg-slate-50 rounded-xl border border-slate-200 relative group overflow-hidden"
        >
          <Button 
            type="button" 
            icon="pi pi-trash" 
            severity="danger" 
            text 
            rounded 
            class="absolute top-2 right-2" 
            @click="removeProduct(index)"
            :disabled="disabled"
          />
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 pr-10">
            <div class="min-w-0">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Producto</label>
              <Dropdown
                v-model="product.product_id"
                :options="productsOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar..."
                class="w-full min-w-0"
                filter
                :disabled="disabled"
              />
            </div>
            <div class="min-w-0">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Dosis (L/has)</label>
              <InputNumber
                v-model="product.dose"
                :min="0"
                :minFractionDigits="4"
                :maxFractionDigits="6"
                class="w-full min-w-0"
                inputClass="w-full min-w-0"
                fluid
                @input="(e: InputNumberInputEvent) => updateProductQuantity(index, 'dose', e.value)"
                :disabled="disabled"
              />
            </div>
            <div class="min-w-0">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Hectáreas</label>
              <InputNumber
                v-model="product.hectares"
                :min="0"
                class="w-full min-w-0"
                inputClass="w-full min-w-0"
                fluid
                @input="(e: InputNumberInputEvent) => updateProductQuantity(index, 'hectares', e.value)"
                :disabled="disabled"
              />
            </div>
            <div class="min-w-0">
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Total (L/KG)</label>
              <InputNumber
                v-model="product.quantity"
                disabled
                :minFractionDigits="2"
                class="w-full min-w-0"
                inputClass="w-full min-w-0"
                fluid
              />
            </div>
          </div>
        </div>
      </div>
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
import type { InputNumberInputEvent } from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import Button from 'primevue/button'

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
  sectorOptions?: any[]
  productsOptions: any[]
  selectedAircraft: any
  selectedFarm: any
  selectedFincaSector: any
  validationSummary: any
  loadingStates: any
  locationLocked?: boolean
  hideProducts?: boolean
  maxHectares?: number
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

function addProduct() {
  if (!props.modelValue.products) {
    props.modelValue.products = []
  }
  props.modelValue.products.push({
    product_id: null,
    dose: 0,
    hectares: 0,
    quantity: 0
  })
}

function removeProduct(index: number) {
  if (props.modelValue.products && props.modelValue.products.length > index) {
    props.modelValue.products.splice(index, 1)
  }
}

function updateProductQuantity(index: number, field?: 'dose' | 'hectares', value?: string | number | null) {
  if (props.modelValue.products && props.modelValue.products.length > index) {
    const product = props.modelValue.products[index]
    if (field) {
      product[field] = Number(value) || 0
    }
    const dose = product.dose || 0
    const hectares = product.hectares || 0
    product.quantity = parseFloat((dose * hectares).toFixed(2))
  }
}
</script>
