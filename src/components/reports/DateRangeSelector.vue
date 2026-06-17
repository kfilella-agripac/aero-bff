<template>
  <div class="date-range-selector">
    <div class="flex flex-wrap gap-1.5 mb-3">
      <Button
        v-for="range in dateRanges"
        :key="range.value"
        :label="range.label"
        :icon="range.icon"
        :severity="selectedRange === range.value ? 'primary' : 'secondary'"
        :outlined="selectedRange !== range.value"
        size="small"
        @click="selectRange(range.value)"
      />
    </div>

    <div class="flex flex-wrap items-end gap-3">
      <div class="flex-1 min-w-[180px]">
        <label class="block text-xs font-medium text-slate-600 mb-1.5">
          <i class="pi pi-calendar mr-1.5"></i>Desde
        </label>
        <DatePicker
          v-model="localDateFrom"
          showIcon
          iconDisplay="input"
          :maxDate="maxDate"
          class="w-full"
          @update:modelValue="onDateChange"
        />
      </div>

      <div class="flex-1 min-w-[180px]">
        <label class="block text-xs font-medium text-slate-600 mb-1.5">
          <i class="pi pi-calendar mr-1.5"></i>Hasta
        </label>
        <DatePicker
          v-model="localDateTo"
          showIcon
          iconDisplay="input"
          :maxDate="maxDate"
          class="w-full"
          @update:modelValue="onDateChange"
        />
      </div>

      <!-- Extra Filters Slot -->
      <slot name="extra"></slot>

      <div class="flex gap-2 mb-0.5">
        <Button
          label="Filtrar"
          icon="pi pi-filter"
          severity="primary"
          size="small"
          @click="applyFilter"
        />
        <Button
          label="Limpiar"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          @click="clearFilter"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'

interface DateRange {
  label: string
  value: string
  icon: string
  getDateFrom: () => Date
  getDateTo: () => Date
}

const props = defineProps<{
  modelValue?: {
    dateFrom?: Date
    dateTo?: Date
  }
}>()

const emit = defineEmits<{
  'update:modelValue': [value: { dateFrom?: Date; dateTo?: Date }]
  'apply': [value: { dateFrom?: Date; dateTo?: Date }]
}>()

const maxDate = new Date()

const selectedRange = ref<string>('this_week')
const localDateFrom = ref<Date | undefined>(undefined)
const localDateTo = ref<Date | undefined>(undefined)

// Set default to "This Week" on mount
onMounted(() => {
  selectRange('this_week')
})

const dateRanges: DateRange[] = [
  {
    label: 'Hoy',
    value: 'today',
    icon: 'pi pi-clock',
    getDateFrom: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
    getDateTo: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
  },
  {
    label: 'Esta Semana',
    value: 'this_week',
    icon: 'pi pi-calendar',
    getDateFrom: () => {
      const now = new Date()
      now.setHours(0, 0, 0, 0)
      const dayOfWeek = now.getDay()
      const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)
      const d = new Date(now.setDate(diff))
      d.setHours(0, 0, 0, 0)
      return d
    },
    getDateTo: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
  },
  {
    label: 'Este Mes',
    value: 'this_month',
    icon: 'pi pi-calendar-plus',
    getDateFrom: () => {
      const now = new Date()
      return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0)
    },
    getDateTo: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
  },
  {
    label: 'Mes Anterior',
    value: 'last_month',
    icon: 'pi pi-calendar-minus',
    getDateFrom: () => {
      const now = new Date()
      return new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0)
    },
    getDateTo: () => {
      const now = new Date()
      return new Date(now.getFullYear(), now.getMonth(), 0, 0, 0, 0, 0)
    },
  },
  {
    label: '3 Meses',
    value: '3_months',
    icon: 'pi pi-calendar-range',
    getDateFrom: () => {
      const now = new Date()
      const d = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
      d.setHours(0, 0, 0, 0)
      return d
    },
    getDateTo: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
  },
  {
    label: '6 Meses',
    value: '6_months',
    icon: 'pi pi-calendar-range',
    getDateFrom: () => {
      const now = new Date()
      const d = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate())
      d.setHours(0, 0, 0, 0)
      return d
    },
    getDateTo: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
  },
  {
    label: '1 Año',
    value: '1_year',
    icon: 'pi pi-calendar',
    getDateFrom: () => {
      const now = new Date()
      const d = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
      d.setHours(0, 0, 0, 0)
      return d
    },
    getDateTo: () => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      return d
    },
  },
]

function selectRange(rangeValue: string) {
  selectedRange.value = rangeValue
  const range = dateRanges.find(r => r.value === rangeValue)
  
  if (range) {
    localDateFrom.value = range.getDateFrom()
    localDateTo.value = range.getDateTo()
    
    emit('update:modelValue', {
      dateFrom: localDateFrom.value,
      dateTo: localDateTo.value,
    })
    
    // Auto-apply filter after a short delay
    setTimeout(() => {
      applyFilter()
    }, 300)
  }
}

function onDateChange() {
  selectedRange.value = 'custom'
  emit('update:modelValue', {
    dateFrom: localDateFrom.value,
    dateTo: localDateTo.value,
  })
}

function applyFilter() {
  emit('apply', {
    dateFrom: localDateFrom.value,
    dateTo: localDateTo.value,
  })
}

function clearFilter() {
  selectedRange.value = 'custom'
  localDateFrom.value = undefined
  localDateTo.value = undefined
  emit('update:modelValue', {
    dateFrom: undefined,
    dateTo: undefined,
  })
  emit('apply', {
    dateFrom: undefined,
    dateTo: undefined,
  })
}

// Watch for external changes
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    localDateFrom.value = newValue.dateFrom
    localDateTo.value = newValue.dateTo
  }
}, { deep: true })
</script>

<style scoped>
.date-range-selector {
  background: white;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  margin-bottom: 0.75rem;
}
</style>
