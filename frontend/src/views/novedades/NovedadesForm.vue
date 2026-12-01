<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { novedadesApi } from '@/api/novedades'
import { aircraftApi } from '@/api/aircraft'
import { novedadTiposApi } from '@/api/novedadTipos'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import DatePicker from 'primevue/datepicker'
import Tag from 'primevue/tag'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'

import { useAuthStore } from '@/stores/auth'
import InputText from 'primevue/inputtext'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()

const novedadId = computed(() => route.params.id ? Number(route.params.id) : null)
const isEditing = computed(() => !!novedadId.value)

const { data: aeronavesResponse, isLoading: loadingAeronaves } = useQuery({
  queryKey: ['aeronaves'],
  queryFn: () => aircraftApi.getAll()
})

const aeronaves = computed(() => aeronavesResponse.value?.data || [])
const aeronavesOptions = computed(() => {
  return aeronaves.value.map((a: any) => ({
    ...a,
    label: a.name && a.registration ? `${a.name} (${a.registration})` : (a.name || a.registration || 'Desconocida')
  }))
})

const { data: tipos, isLoading: loadingTipos } = useQuery({
  queryKey: ['novedad-tipos'],
  queryFn: novedadTiposApi.getAll
})

const formData = ref({
  aeronave_id: null as number | null,
  novedad_tipo_id: null as number | null,
  fecha: new Date(),
  descripcion: '',
  tacometro_anterior: null as number | null,
  tacometro_nuevo: null as number | null,
  files: [] as File[]
})

const errors = ref<Record<string, string>>({})

const selectedTipo = computed(() => {
  return tipos.value?.find(t => t.id === formData.value.novedad_tipo_id)
})

const selectedAeronave = computed(() => {
  return aeronaves.value?.find(a => a.id === formData.value.aeronave_id)
})

const showTacometroForm = computed(() => {
  return selectedTipo.value?.justifica_salto_tacometro
})

const queryClient = useQueryClient()

const saveMutation = useMutation({
  mutationFn: ({ id, payload }: { id?: number; payload: any }) => {
    if (id) {
      return novedadesApi.update(id, payload)
    }
    return novedadesApi.create(payload)
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['novedades'] })
    queryClient.invalidateQueries({ queryKey: ['tachometer-jumps'] })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Novedad guardada correctamente', life: 3000 })
    router.push('/novedades')
  },
  onError: (error: any) => {
    const detail = error?.response?.data?.message || 'Ocurrió un error al guardar la novedad'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 5000 })
  }
})

onMounted(async () => {
  if (isEditing.value && novedadId.value) {
    try {
      const data = await novedadesApi.getById(novedadId.value)
      formData.value = {
        aeronave_id: data.aeronave_id,
        novedad_tipo_id: data.novedad_tipo_id,
        fecha: new Date(data.fecha), // Parse datetime
        descripcion: data.descripcion || '',
        tacometro_anterior: data.tacometro_anterior ? Number(data.tacometro_anterior) : null,
        tacometro_nuevo: data.tacometro_nuevo ? Number(data.tacometro_nuevo) : null,
        files: []
      }
    } catch (e) {
      toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la novedad', life: 3000 })
      router.push('/novedades')
    }
  }
})

const submit = () => {
  errors.value = {}

  let hasErrors = false
  if (!formData.value.aeronave_id) {
    errors.value.aeronave_id = 'Debe seleccionar una aeronave'
    hasErrors = true
  }
  if (!formData.value.novedad_tipo_id) {
    errors.value.novedad_tipo_id = 'Debe seleccionar un tipo de novedad'
    hasErrors = true
  }
  if (!formData.value.fecha) {
    errors.value.fecha = 'Debe seleccionar una fecha'
    hasErrors = true
  }
  
  if (hasErrors) {
    toast.add({ severity: 'warn', summary: 'Atención', detail: 'Complete los campos obligatorios', life: 3000 })
    return
  }

  if (showTacometroForm.value) {
    const tacActual = isEditing.value && formData.value.tacometro_anterior !== null 
                      ? formData.value.tacometro_anterior 
                      : Number(selectedAeronave.value?.tacometro || 0)
                      
    if (formData.value.tacometro_nuevo === null || formData.value.tacometro_nuevo === undefined) {
      errors.value.tacometro_nuevo = 'Debe ingresar el nuevo tacómetro'
      hasErrors = true
    } else if (formData.value.tacometro_nuevo < tacActual) {
      errors.value.tacometro_nuevo = 'El tacómetro no puede ser menor al inicial'
      hasErrors = true
    } else if (formData.value.tacometro_nuevo > tacActual + 2) {
      errors.value.tacometro_nuevo = 'El salto no puede exceder las 2 horas'
      hasErrors = true
    }
  }

  if (hasErrors) {
    toast.add({ severity: 'warn', summary: 'Atención', detail: 'Corrija los errores en el formulario', life: 3000 })
    return
  }

  const formatDateStr = (fechaVal: any): string => {
    if (!fechaVal) return ''
    let d: Date
    if (fechaVal instanceof Date) {
      d = fechaVal
    } else {
      d = new Date(fechaVal)
    }
    if (isNaN(d.getTime())) {
      return String(fechaVal)
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:00`
  }

  if (isEditing.value) {
    // For edit, send fecha, descripcion, novedad_tipo_id, and tacometro_nuevo
    const updatePayload: any = {
      fecha: formatDateStr(formData.value.fecha),
      descripcion: formData.value.descripcion,
      novedad_tipo_id: formData.value.novedad_tipo_id
    }
    if (showTacometroForm.value && formData.value.tacometro_nuevo !== null) {
      updatePayload.tacometro_nuevo = formData.value.tacometro_nuevo
    }
    saveMutation.mutate({ id: novedadId.value!, payload: updatePayload })
  } else {
    const formattedFecha = formatDateStr(formData.value.fecha)

    if (formData.value.files && formData.value.files.length > 0) {
      const payload = new FormData()
      payload.append('aeronave_id', formData.value.aeronave_id!.toString())
      payload.append('novedad_tipo_id', formData.value.novedad_tipo_id!.toString())
      payload.append('fecha', formattedFecha)
      
      if (formData.value.descripcion) {
        payload.append('descripcion', formData.value.descripcion)
      }
      if (showTacometroForm.value && formData.value.tacometro_nuevo !== null) {
        payload.append('tacometro_nuevo', formData.value.tacometro_nuevo.toString())
      }
      
      formData.value.files.forEach(file => {
        payload.append('documents[]', file)
      })

      saveMutation.mutate({ payload })
    } else {
      const jsonPayload: any = {
        aeronave_id: formData.value.aeronave_id,
        novedad_tipo_id: formData.value.novedad_tipo_id,
        fecha: formattedFecha,
        descripcion: formData.value.descripcion || null
      }
      if (showTacometroForm.value && formData.value.tacometro_nuevo !== null) {
        jsonPayload.tacometro_nuevo = formData.value.tacometro_nuevo
      }

      saveMutation.mutate({ payload: jsonPayload })
    }
  }
}

const onFilesChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    formData.value.files = Array.from(target.files)
  }
}
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">{{ isEditing ? 'Editar Novedad' : 'Registrar Novedad' }}</h1>
        <p class="text-slate-600 mt-1">{{ isEditing ? 'Modificando novedad existente' : 'Complete los detalles de la novedad o mantenimiento' }}</p>
      </div>
      <Button label="Volver" icon="pi pi-arrow-left" text @click="router.back()" />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <form @submit.prevent="submit" class="space-y-6">
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Aeronave -->
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Aeronave <span class="text-red-500">*</span>
            </label>
            <Dropdown v-model="formData.aeronave_id" :options="aeronavesOptions" optionLabel="label" optionValue="id"
                      placeholder="Seleccionar aeronave" class="w-full" :loading="loadingAeronaves" :disabled="isEditing" />
            <small v-if="errors.aeronave_id" class="text-red-500 block mt-1">{{ errors.aeronave_id }}</small>
          </div>

          <!-- Tipo Novedad -->
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Tipo de Novedad <span class="text-red-500">*</span>
            </label>
            <Dropdown v-model="formData.novedad_tipo_id" :options="tipos" optionLabel="nombre" optionValue="id"
                      placeholder="Seleccionar tipo" class="w-full" :loading="loadingTipos">
              <template #option="slotProps">
                <div class="flex items-center gap-2">
                  <span>{{ slotProps.option.nombre }}</span>
                  <Tag v-if="slotProps.option.justifica_salto_tacometro" value="Salto Tacómetro" severity="danger" />
                </div>
              </template>
            </Dropdown>
            <small v-if="errors.novedad_tipo_id" class="text-red-500 block mt-1">{{ errors.novedad_tipo_id }}</small>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Fecha -->
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">
              Fecha de Registro <span class="text-red-500">*</span>
            </label>
            <DatePicker v-model="formData.fecha" dateFormat="dd/mm/yy" class="w-full" :showTime="true" hourFormat="24" />
            <small v-if="errors.fecha" class="text-red-500 block mt-1">{{ errors.fecha }}</small>
          </div>
        </div>

        <!-- Tacómetro (Condicional) -->
        <div v-if="showTacometroForm" class="bg-red-50 p-4 rounded-lg border border-red-200 mt-6">
          <h3 class="text-red-700 font-bold mb-3 flex items-center gap-2">
            <i class="pi pi-exclamation-triangle"></i>
            Esta novedad justifica un salto de tacómetro
          </h3>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2">
                {{ isEditing ? 'Tacómetro Inicial (Grabado)' : 'Tacómetro Actual (Aeronave)' }}
              </label>
              <div class="text-xl font-mono mt-1 bg-white p-2 rounded border border-red-100">
                {{ isEditing ? (formData.tacometro_anterior !== null ? formData.tacometro_anterior : '---') : (selectedAeronave ? selectedAeronave.tacometro : '---') }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2">
                Nuevo Tacómetro <span class="text-red-500">*</span>
              </label>
              <InputNumber v-model="formData.tacometro_nuevo" :minFractionDigits="1" :maxFractionDigits="2"
                           class="w-full" placeholder="Ej: 1540.5" />
              <small v-if="errors.tacometro_nuevo" class="text-red-500 block mt-1">{{ errors.tacometro_nuevo }}</small>
            </div>
          </div>
        </div>

        <!-- Descripción -->
        <div class="mt-6">
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Descripción (Opcional)
          </label>
          <Textarea v-model="formData.descripcion" rows="4" class="w-full" 
                    placeholder="Detalles sobre la novedad o mantenimiento..." />
        </div>

        <!-- Adjuntos -->
        <div class="mt-6" v-if="!isEditing">
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Archivos Adjuntos (Opcional)
          </label>
          <div class="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors">
            <input type="file" multiple class="hidden" id="file-upload" @change="onFilesChange" />
            <label for="file-upload" class="cursor-pointer flex flex-col items-center">
              <i class="pi pi-cloud-upload text-3xl text-slate-400 mb-2"></i>
              <span class="text-blue-600 font-medium hover:underline">Seleccionar archivos</span>
              <span class="text-xs text-slate-500 mt-1">PNG, JPG, PDF hasta 10MB</span>
            </label>
            
            <div v-if="formData.files.length" class="mt-4 flex flex-col gap-2 text-left">
              <div v-for="(f, i) in formData.files" :key="i" class="text-sm text-slate-700 flex justify-between items-center bg-white p-2 border rounded">
                <span>{{ f.name }}</span>
                <Button icon="pi pi-times" text rounded severity="danger" size="small" @click="formData.files.splice(i, 1)" />
              </div>
            </div>
          </div>
        </div>

        <!-- Acciones -->
        <div class="flex justify-end gap-3 pt-6 mt-6 border-t border-slate-100">
          <Button type="button" label="Cancelar" severity="secondary" outlined @click="router.back()" />
          <Button type="submit" :label="isEditing ? 'Guardar Cambios' : 'Registrar Novedad'" icon="pi pi-check" :loading="saveMutation.isPending.value" class="bg-blue-600 hover:bg-blue-700 border-blue-600" />
        </div>
      </form>
    </div>
  </div>
</template>
