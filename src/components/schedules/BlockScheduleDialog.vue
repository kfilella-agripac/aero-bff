<template>
  <Dialog
    v-model:visible="isVisible"
    :header="mode === 'block' ? 'Bloquear Programación' : 'Desbloquear Programación'"
    modal
    :style="{ width: '500px' }"
    :closable="!loading"
  >
    <div class="flex flex-col gap-4">
      <Message v-if="mode === 'block'" severity="warn" :closable="false">
        Esta acción bloqueará por completo la programación: no podrá editarse, ni se podrán registrar prevuelos o vuelos hasta que sea desbloqueada.
      </Message>
      <Message v-else severity="info" :closable="false">
        Esta acción desbloqueará la programación y permitirá nuevamente su edición y el registro de prevuelos y vuelos.
      </Message>

      <div v-if="mode === 'block'" class="flex flex-col gap-2">
        <label for="block-reason" class="font-black text-sm text-slate-800 uppercase tracking-wide">Motivo del Bloqueo *</label>
        <Textarea
          id="block-reason"
          v-model="reason"
          rows="4"
          placeholder="Explique por qué este vuelo no se ejecutará..."
          class="w-full"
          :class="{ 'p-invalid': submitted && !isReasonValid }"
        />
        <small v-if="submitted && !isReasonValid" class="p-error font-bold text-red-600">
          {{ reason.length === 0 ? 'El motivo es obligatorio' : 'El motivo debe ser más descriptivo (mín. 10 caracteres)' }}
        </small>
      </div>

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
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Textarea from 'primevue/textarea'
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

const reason = ref('')
const error = ref<string | null>(null)
const loading = ref(false)
const submitted = ref(false)

const isReasonValid = computed(() => reason.value.length >= 10)

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      reason.value = ''
      error.value = null
      submitted.value = false
    }
  }
)

const mutation = useMutation({
  mutationFn: () => {
    if (props.mode === 'block') {
      return schedulesApi.block(props.scheduleId, { reason: reason.value })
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
    if (!isReasonValid.value) return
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
