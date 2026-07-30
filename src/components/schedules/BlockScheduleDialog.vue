<template>
  <Dialog
    v-model:visible="isVisible"
    :header="mode === 'block' ? 'Bloquear Programación' : 'Desbloquear Programación'"
    modal
    :style="{ width: '560px' }"
    :closable="!loading"
  >
    <div class="flex flex-col gap-4">
      <Message v-if="mode === 'block'" severity="warn" :closable="false">
        Esta acción bloqueará por completo la programación: no podrá editarse, ni se podrán registrar prevuelos o vuelos hasta que sea desbloqueada.
      </Message>
      <Message v-else severity="info" :closable="false">
        Esta acción desbloqueará la programación y permitirá nuevamente su edición y el registro de prevuelos y vuelos.
      </Message>

      <template v-if="mode === 'block'">
        <!-- Tipo de Novedad -->
        <div class="flex flex-col gap-2">
          <label for="novedad-tipo" class="font-black text-sm text-slate-800 uppercase tracking-wide">
            Tipo de Novedad (Motivo de Bloqueo) *
          </label>
          <Select
            id="novedad-tipo"
            v-model="selectedNovedadTipoId"
            :options="novedadTiposOptions"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Seleccione el motivo del bloqueo..."
            class="w-full"
            :class="{ 'p-invalid': submitted && !selectedNovedadTipoId }"
            :loading="isLoadingTipos"
          >
            <template #option="slotProps">
              <div class="flex flex-col py-1">
                <span class="font-bold text-slate-800">{{ slotProps.option.nombre }}</span>
                <span v-if="slotProps.option.descripcion" class="text-xs text-slate-500">{{ slotProps.option.descripcion }}</span>
              </div>
            </template>
          </Select>
          <small v-if="submitted && !selectedNovedadTipoId" class="p-error font-bold text-red-600">
            Debe seleccionar el tipo de novedad de bloqueo
          </small>
        </div>

        <!-- Observación / Detalle -->
        <div class="flex flex-col gap-2">
          <label for="block-reason" class="font-black text-sm text-slate-800 uppercase tracking-wide">
            Observaciones / Detalle *
          </label>
          <Textarea
            id="block-reason"
            v-model="reason"
            rows="3"
            placeholder="Explique detalladamente la situación por la que no se ejecutará la programación..."
            class="w-full"
            :class="{ 'p-invalid': submitted && !isReasonValid }"
          />
          <small v-if="submitted && !isReasonValid" class="p-error font-bold text-red-600">
            {{ reason.length === 0 ? 'El detalle es obligatorio' : 'El detalle debe tener mín. 10 caracteres' }}
          </small>
        </div>

        <!-- Adjuntos / Evidencias -->
        <div class="flex flex-col gap-2">
          <label class="font-black text-sm text-slate-800 uppercase tracking-wide">
            Archivos / Evidencias Adjuntas (Opcional)
          </label>
          <input
            type="file"
            multiple
            accept="image/*,application/pdf"
            @change="handleFileChange"
            class="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
          />
          <ul v-if="selectedFiles.length > 0" class="mt-2 text-xs text-slate-600 space-y-1">
            <li v-for="(file, index) in selectedFiles" :key="index" class="flex items-center justify-between bg-slate-50 p-2 rounded border border-slate-200">
              <span class="truncate max-w-xs font-medium"><i class="pi pi-file mr-1 text-slate-400"></i>{{ file.name }}</span>
              <Button icon="pi pi-times" text rounded severity="danger" size="small" @click="removeFile(index)" />
            </li>
          </ul>
        </div>
      </template>

      <Message v-if="error" severity="error" :closable="false">
        {{ error }}
      </Message>
    </div>

    <template #footer>
      <Button
        label="Cancelar"
        icon="pi pi-times"
        text
        @click="handleCancel"
        :disabled="loading"
      />
      <Button
        :label="mode === 'block' ? 'Bloquear' : 'Desbloquear'"
        :icon="mode === 'block' ? 'pi pi-lock' : 'pi pi-lock-open'"
        :severity="mode === 'block' ? 'danger' : 'success'"
        @click="handleSubmit"
        :loading="loading"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import { novedadTiposApi } from '@/api/novedadTipos'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Textarea from 'primevue/textarea'
import Select from 'primevue/select'
import { useToast } from 'primevue/usetoast'

const props = defineProps<{
  visible: boolean
  scheduleId: number
  mode: 'block' | 'unblock'
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  blocked: []
  unblocked: []
}>()

const toast = useToast()
const queryClient = useQueryClient()

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const selectedNovedadTipoId = ref<number | null>(null)
const reason = ref('')
const selectedFiles = ref<File[]>([])
const error = ref<string | null>(null)
const loading = ref(false)
const submitted = ref(false)

// Fetch NovedadTipos
const { data: novedadTiposData, isLoading: isLoadingTipos } = useQuery({
  queryKey: ['novedad-tipos'],
  queryFn: novedadTiposApi.getAll,
  enabled: computed(() => props.visible && props.mode === 'block'),
})

const novedadTiposOptions = computed(() => {
  if (!novedadTiposData.value) return []
  const blockTypes = novedadTiposData.value.filter((t) => t.es_bloqueo_vuelo)
  return blockTypes.length > 0 ? blockTypes : novedadTiposData.value
})

const isReasonValid = computed(() => reason.value.length >= 10)

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      selectedNovedadTipoId.value = null
      reason.value = ''
      selectedFiles.value = []
      error.value = null
      submitted.value = false
    }
  }
)

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files) {
    const filesArray = Array.from(target.files)
    selectedFiles.value = [...selectedFiles.value, ...filesArray]
  }
}

function removeFile(index: number) {
  selectedFiles.value.splice(index, 1)
}

const mutation = useMutation({
  mutationFn: () => {
    if (props.mode === 'block') {
      return schedulesApi.block(props.scheduleId, {
        novedad_tipo_id: selectedNovedadTipoId.value!,
        reason: reason.value,
        documents: selectedFiles.value,
      })
    }
    return schedulesApi.unblock(props.scheduleId)
  },
  onSuccess: () => {
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: props.mode === 'block' ? 'Programación bloqueada correctamente' : 'Programación desbloqueada correctamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    if (props.mode === 'block') {
      emit('blocked')
    } else {
      emit('unblocked')
    }
    emit('update:visible', false)
  },
  onError: (err: any) => {
    error.value = err.response?.data?.message || 'Error al procesar la solicitud'
  },
})

function handleSubmit() {
  if (props.mode === 'block') {
    submitted.value = true
    if (!selectedNovedadTipoId.value || !isReasonValid.value) return
  }

  loading.value = true
  error.value = null

  mutation.mutate(undefined, {
    onSettled: () => {
      loading.value = false
    },
  })
}

function handleCancel() {
  emit('update:visible', false)
}
</script>
