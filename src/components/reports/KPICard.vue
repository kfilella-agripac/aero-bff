<template>
  <Card class="kpi-card shadow-md">
    <template #content>
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <p class="text-sm font-medium text-slate-600 mb-1">{{ title }}</p>
          <p 
            class="text-3xl font-bold"
            :class="valueColorClass"
          >
            {{ formattedValue }}
          </p>
          <p v-if="subtitle" class="text-xs text-slate-500 mt-1">{{ subtitle }}</p>
        </div>
        <div 
          class="w-16 h-16 rounded-xl flex items-center justify-center"
          :class="iconBgClass"
        >
          <i :class="[icon, 'text-2xl', iconColorClass]"></i>
        </div>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Card from 'primevue/card'

interface Props {
  title: string
  value: number | string
  subtitle?: string
  icon: string
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'teal' | 'red'
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: '',
  color: 'blue',
})

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    // Format large numbers with K/M suffix
    if (props.value >= 1000000) {
      return (props.value / 1000000).toFixed(1) + 'M'
    }
    if (props.value >= 1000) {
      return (props.value / 1000).toFixed(1) + 'K'
    }
    return props.value.toLocaleString('es-ES')
  }
  return props.value
})

const colorClasses = {
  blue: {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
    value: 'text-blue-600',
  },
  green: {
    bg: 'bg-green-100',
    text: 'text-green-600',
    value: 'text-green-600',
  },
  orange: {
    bg: 'bg-orange-100',
    text: 'text-orange-600',
    value: 'text-orange-600',
  },
  purple: {
    bg: 'bg-purple-100',
    text: 'text-purple-600',
    value: 'text-purple-600',
  },
  teal: {
    bg: 'bg-teal-100',
    text: 'text-teal-600',
    value: 'text-teal-600',
  },
  red: {
    bg: 'bg-red-100',
    text: 'text-red-600',
    value: 'text-red-600',
  },
}

const iconBgClass = computed(() => colorClasses[props.color].bg)
const iconColorClass = computed(() => colorClasses[props.color].text)
const valueColorClass = computed(() => colorClasses[props.color].value)
</script>

<style scoped>
.kpi-card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}
</style>
