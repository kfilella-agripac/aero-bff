<template>
  <div class="mx-auto max-w-6xl p-6">
    <div class="mb-6 flex items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">{{ isEdit ? 'Editar orden de fumigación' : 'Nueva orden de fumigación' }}</h1>
        <p class="mt-1 text-slate-600">El código, propietario, ubicación, unidades y cantidades son asignados por el sistema.</p>
      </div>
      <Button label="Volver" icon="pi pi-arrow-left" severity="secondary" outlined @click="goBack" />
    </div>

    <div v-if="orderQuery.isLoading.value" class="space-y-4">
      <Skeleton height="12rem" /><Skeleton height="18rem" />
    </div>
    <form v-else class="space-y-6" @submit.prevent="submit">
      <Message v-if="globalError" severity="error" :closable="false">{{ globalError }}</Message>

      <section class="rounded-xl border border-slate-200 bg-white p-6">
        <h2 class="mb-5 text-lg font-bold text-slate-800">Datos de la orden</h2>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FormField label="Código de orden">
            <InputText :modelValue="isEdit ? String(orderQuery.data.value?.code ?? '') : 'Se asignará al guardar'" disabled class="w-full" />
            <small class="mt-1 block text-slate-500">Numeración automática del sistema.</small>
          </FormField>
          <FormField label="Fecha de orden" required :error="errors.order_date">
            <DatePicker v-model="form.order_date" dateFormat="yy-mm-dd" showIcon class="w-full" :invalid="!!errors.order_date" />
          </FormField>
          <FormField label="Fecha de aplicación" required :error="errors.application_date">
            <DatePicker v-model="form.application_date" dateFormat="yy-mm-dd" showIcon class="w-full" :invalid="!!errors.application_date" />
          </FormField>
          <FormField label="Tipo de mezcla" required :error="errors.mixture_type">
            <Select v-model="form.mixture_type" :options="mixtureTypes" optionLabel="label" optionValue="value" class="w-full" :invalid="!!errors.mixture_type" />
          </FormField>
          <FormField label="Finca" required :error="errors.finca_id">
            <Select v-model="form.finca_id" :options="farms" optionLabel="label" optionValue="value" filter class="w-full" :loading="fincasQuery.isLoading.value" :invalid="!!errors.finca_id" />
          </FormField>
          <FormField label="Propietario">
            <InputText :modelValue="selectedFarm?.cliente?.name || ''" disabled class="w-full" />
          </FormField>
          <FormField label="Ubicación">
            <InputText :modelValue="selectedFarm?.location_name || ''" disabled class="w-full" />
          </FormField>
          <FormField label="Zona" required :error="errors.zona_id">
            <Select v-model="form.zona_id" :options="zones" optionLabel="label" optionValue="value" filter class="w-full" :invalid="!!errors.zona_id" />
          </FormField>
          <FormField label="Sector geográfico" :error="errors.sector_id">
            <Select v-model="form.sector_id" :options="filteredSectors" optionLabel="label" optionValue="value" filter showClear class="w-full" :invalid="!!errors.sector_id" />
          </FormField>
          <FormField label="Sector de finca" :error="errors.finca_sector_id">
            <Select v-model="form.finca_sector_id" :options="fincaSectors" optionLabel="label" optionValue="value" filter showClear class="w-full" :loading="fincaSectorsQuery.isLoading.value" :invalid="!!errors.finca_sector_id" />
          </FormField>
          <FormField label="Hectáreas" required :error="errors.hectares">
            <InputNumber v-model="form.hectares" :min="0.01" :minFractionDigits="2" :maxFractionDigits="2" class="w-full" fluid :invalid="!!errors.hectares" />
          </FormField>
          <FormField label="Galones por hectárea" required :error="errors.gallons_per_hectare">
            <InputNumber v-model="form.gallons_per_hectare" :min="0.01" :minFractionDigits="2" :maxFractionDigits="2" class="w-full" fluid :invalid="!!errors.gallons_per_hectare" />
          </FormField>
          <FormField label="Número de ciclo" :error="errors.cycle_number">
            <InputNumber v-model="form.cycle_number" :min="1" class="w-full" fluid :invalid="!!errors.cycle_number" />
          </FormField>
          <FormField label="Frecuencia (días)" :error="errors.frequency_days">
            <InputNumber v-model="form.frequency_days" :min="1" class="w-full" fluid :invalid="!!errors.frequency_days" />
          </FormField>
          <FormField label="Técnico fitosanitario" :error="errors.phytosanitary_name" class="lg:col-span-2">
            <InputText v-model="form.phytosanitary_name" :readonly="authStore.isFitosanitario || !!order?.phytosanitary_user_id" class="w-full" :invalid="!!errors.phytosanitary_name" />
          </FormField>
          <FormField label="Observaciones" :error="errors.observations" class="md:col-span-2 lg:col-span-3">
            <Textarea v-model="form.observations" rows="4" autoResize class="w-full" :invalid="!!errors.observations" />
          </FormField>
        </div>
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-6">
        <div class="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-slate-800">Productos y dosis</h2>
            <p class="text-sm text-slate-500">Arrastra las filas para establecer el orden de aplicación.</p>
          </div>
          <Button label="Agregar producto" icon="pi pi-plus" outlined :disabled="form.products.length >= 10" @click="addProduct" />
        </div>
        <small v-if="errors.products" class="mb-3 block text-red-500">{{ errors.products }}</small>
        <DataTable :value="form.products" dataKey="key" @row-reorder="reorderProducts" responsiveLayout="scroll">
          <Column rowReorder headerStyle="width: 3rem" />
          <Column header="#" headerStyle="width: 4rem"><template #body="{ index }">{{ index + 1 }}</template></Column>
          <Column header="Producto">
            <template #body="{ data, index }">
              <Select v-model="data.product_id" :options="availableProductOptions(data.product_id)" optionLabel="label" optionValue="value" filter class="w-full min-w-56" :invalid="!!productError(index, 'product_id')" />
              <small v-if="productError(index, 'product_id')" class="text-red-500">{{ productError(index, 'product_id') }}</small>
            </template>
          </Column>
          <Column header="Unidad"><template #body="{ data }"><Tag :value="productUnit(data.product_id) || '-'" severity="secondary" /></template></Column>
          <Column header="Dosis">
            <template #body="{ data, index }">
              <InputNumber v-model="data.dose" :min="0.001" :minFractionDigits="3" :maxFractionDigits="3" placeholder="Ingrese dosis" fluid :invalid="!!productError(index, 'dose')" />
              <small v-if="productError(index, 'dose')" class="text-red-500">{{ productError(index, 'dose') }}</small>
            </template>
          </Column>
          <Column header="Hectáreas">
            <template #body="{ data, index }">
              <InputNumber v-model="data.hectares" :min="0.01" :max="form.hectares || undefined" :minFractionDigits="2" :maxFractionDigits="2" fluid :invalid="!!productError(index, 'hectares')" />
              <small v-if="productError(index, 'hectares')" class="text-red-500">{{ productError(index, 'hectares') }}</small>
            </template>
          </Column>
          <Column header="Cantidad"><template #body="{ data }"><span class="font-semibold">{{ calculateQuantity(data.dose || 0, data.hectares) }} {{ productUnit(data.product_id) }}</span></template></Column>
          <Column headerStyle="width: 4rem"><template #body="{ index }"><Button icon="pi pi-trash" text rounded severity="danger" @click="removeProduct(index)" /></template></Column>
          <template #empty><div class="py-8 text-center text-slate-500">Agrega al menos un producto.</div></template>
        </DataTable>
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-6">
        <h2 class="mb-4 text-lg font-bold text-slate-800">Firma fitosanitaria</h2>
        <div class="w-full md:w-1/2">
          <SignaturePadField
            :existingUrl="order?.phytosanitary_signature_url"
            @change="signature = $event"
            @remove="removeSignature = $event"
          />
          <small v-if="errors.phytosanitary_signature" class="mt-1 block text-red-500">{{ errors.phytosanitary_signature }}</small>
        </div>
      </section>

      <div class="flex justify-end gap-3">
        <Button label="Cancelar" severity="secondary" outlined @click="goBack" />
        <Button type="submit" :label="isEdit ? 'Guardar cambios' : 'Crear orden'" icon="pi pi-check" :loading="saving" />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'primevue/usetoast'
import { fumigationOrdersApi } from '@/api/fumigationOrders'
import { fincasApi } from '@/api/fincas'
import { zonaApi } from '@/api/zonas'
import { sectorsApi } from '@/api/sectors'
import { fincaSectorsApi } from '@/api/fincaSectors'
import { productsApi } from '@/api/products'
import { useAuthStore } from '@/stores/auth'
import { canMutateOrder, calculateQuantity, dataUrlByteSize, dateOnly, normalizeLaravelErrors, parseLocalDate, sequenceProducts, MAX_SIGNATURE_BYTES } from '@/utils/fumigationOrders'
import type { FumigationOrder, MixtureType } from '@/types/fumigationOrder'
import type { Product } from '@/types/product'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import DatePicker from 'primevue/datepicker'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import SignaturePadField from '@/components/fumigationOrders/SignaturePadField.vue'

const FormField = defineComponent({
  props: { label: String, required: Boolean, error: String },
  setup(props, { slots, attrs }) {
    return () => h('div', attrs, [
      h('label', { class: 'mb-2 block text-sm font-semibold text-slate-700' }, [props.label, props.required ? h('span', { class: 'text-red-500' }, ' *') : null]),
      slots.default?.(),
      props.error ? h('small', { class: 'mt-1 block text-red-500' }, props.error) : null,
    ])
  },
})

const route = useRoute()
const router = useRouter()
const toast = useToast()
const queryClient = useQueryClient()
const authStore = useAuthStore()
const orderId = computed(() => Number(route.params.id) || 0)
const isEdit = computed(() => orderId.value > 0)
const hydrated = ref(false)
const saving = ref(false)
const signature = ref<string | undefined>()
const removeSignature = ref(false)
const errors = ref<Record<string, string>>({})
const globalError = ref('')
let rowKey = 0

const form = reactive({
  order_date: new Date() as Date | null,
  application_date: new Date() as Date | null,
  finca_id: null as number | null,
  zona_id: null as number | null,
  sector_id: null as number | null,
  finca_sector_id: null as number | null,
  hectares: null as number | null,
  gallons_per_hectare: null as number | null,
  mixture_type: 'water' as MixtureType,
  cycle_number: null as number | null,
  frequency_days: null as number | null,
  observations: '',
  phytosanitary_name: authStore.isFitosanitario ? authStore.user?.name || '' : '',
  products: [] as Array<{ key: number; product_id: number | null; dose: number | null; hectares: number }>,
})

const mixtureTypes = [
  { value: 'suspension', label: 'Suspensión' }, { value: 'emulsion', label: 'Emulsión' }, { value: 'water', label: 'Agua' }, { value: 'foliar', label: 'Foliar' },
]

const orderQuery = useQuery({
  queryKey: ['fumigation-order', orderId], enabled: isEdit,
  queryFn: async () => (await fumigationOrdersApi.getById(orderId.value)).data,
})
const order = computed(() => orderQuery.data.value)
const fincasQuery = useQuery({ queryKey: ['farms'], queryFn: async () => (await fincasApi.getAll()).data })
const zonasQuery = useQuery({ queryKey: ['zonas'], queryFn: async () => (await zonaApi.getAll()).data })
const sectorsQuery = useQuery({ queryKey: ['sectors'], queryFn: async () => (await sectorsApi.getAll()).data })
const productsQuery = useQuery({ queryKey: ['products'], queryFn: async () => (await productsApi.getAll()).data })
const fincaSectorsQuery = useQuery({
  queryKey: ['finca-sectors-for-order', computed(() => form.finca_id)],
  enabled: computed(() => !!form.finca_id),
  queryFn: async () => (await fincaSectorsApi.getForFinca(form.finca_id!)).data,
})

const farms = computed(() => (fincasQuery.data.value || []).map(f => ({ value: f.id, label: f.name, data: f })))
const selectedFarm = computed(() => fincasQuery.data.value?.find(f => f.id === form.finca_id))
const zones = computed(() => (zonasQuery.data.value || []).map(z => ({ value: z.id, label: z.name })))
const filteredSectors = computed(() => (sectorsQuery.data.value || []).filter(s => s.zona_id === form.zona_id).map(s => ({ value: s.id, label: s.name })))
const fincaSectors = computed(() => (fincaSectorsQuery.data.value || []).map(s => ({ value: s.id, label: s.name, hectares: s.has })))
const productList = computed<Product[]>(() => {
  const data = productsQuery.data.value
  return !data ? [] : Array.isArray(data) ? data : data.data
})
const productOptions = computed(() => productList.value.map(p => ({ value: p.id, label: `${p.name} (${p.unit})` })))

watch(
  order,
  value => {
    if (!value || hydrated.value) return
    if (!canMutateOrder(value, authStore.user)) {
      toast.add({ severity: 'warn', summary: 'Sin permisos', detail: 'Solo el autor o un administrador pueden editar esta orden.', life: 5000 })
      router.replace({ name: 'fumigation-orders-detail', params: { id: value.id } })
      return
    }
    hydrate(value)
  },
  { immediate: true },
)
watch(() => form.finca_id, (value, previous) => {
  if (hydrated.value || value === previous) return
  form.finca_sector_id = null
  form.hectares = selectedFarm.value?.has ? Number(selectedFarm.value.has) : form.hectares
})
watch(() => form.zona_id, () => {
  if (!hydrated.value) form.sector_id = null
})
watch(() => form.finca_sector_id, id => {
  if (hydrated.value || !id) return
  const selected = fincaSectors.value.find(s => s.value === id)
  if (selected?.hectares) form.hectares = Number(selected.hectares)
})
watch(() => form.hectares, hectares => {
  if (hydrated.value) return
  const totalHectares = Number(hectares || 0)
  form.products.forEach(product => {
    product.hectares = totalHectares
  })
})

function hydrate(value: FumigationOrder) {
  hydrated.value = true
  form.order_date = parseLocalDate(value.order_date)
  form.application_date = parseLocalDate(value.application_date)
  form.finca_id = value.finca_id; form.zona_id = value.zona_id
  form.sector_id = value.sector_id || null; form.finca_sector_id = value.finca_sector_id || null
  form.hectares = Number(value.hectares); form.gallons_per_hectare = Number(value.gallons_per_hectare)
  form.mixture_type = value.mixture_type; form.cycle_number = value.cycle_number || null
  form.frequency_days = value.frequency_days || null; form.observations = value.observations || ''
  form.phytosanitary_name = value.phytosanitary_name || ''
  form.products = value.products.map(p => ({ key: ++rowKey, product_id: p.product_id, dose: Number(p.dose), hectares: Number(p.hectares) }))
  setTimeout(() => { hydrated.value = false }, 0)
}

function addProduct() { if (form.products.length < 10) form.products.push({ key: ++rowKey, product_id: null, dose: null, hectares: form.hectares || 0 }) }
function removeProduct(index: number) { form.products.splice(index, 1) }
function reorderProducts(event: { value: typeof form.products }) { form.products.splice(0, form.products.length, ...event.value) }
function productUnit(id: number | null) { return productList.value.find(p => p.id === id)?.unit || '' }
function availableProductOptions(current: number | null) {
  const used = new Set(form.products.map(p => p.product_id).filter(id => id !== current))
  return productOptions.value.filter(option => !used.has(option.value))
}
function productError(index: number, field: string) { return errors.value[`products.${index}.${field}`] }

function validate() {
  const next: Record<string, string> = {}
  if (!form.order_date) next.order_date = 'La fecha de orden es requerida.'
  if (!form.application_date) next.application_date = 'La fecha de aplicación es requerida.'
  if (!form.finca_id) next.finca_id = 'La finca es requerida.'
  if (!form.zona_id) next.zona_id = 'La zona es requerida.'
  if (!form.hectares || form.hectares <= 0) next.hectares = 'Ingresa un valor mayor que cero.'
  if (!form.gallons_per_hectare || form.gallons_per_hectare <= 0) next.gallons_per_hectare = 'Ingresa un valor mayor que cero.'
  if (!form.products.length) next.products = 'Agrega al menos un producto.'
  form.products.forEach((p, index) => {
    if (!p.product_id) next[`products.${index}.product_id`] = 'Selecciona un producto.'
    if (!p.dose || p.dose <= 0) next[`products.${index}.dose`] = 'La dosis debe ser mayor que cero.'
    if (p.hectares <= 0 || p.hectares > (form.hectares || 0)) next[`products.${index}.hectares`] = 'Las hectáreas deben estar dentro del total de la orden.'
  })
  if (signature.value && dataUrlByteSize(signature.value) > MAX_SIGNATURE_BYTES) next.phytosanitary_signature = 'La firma supera el máximo de 2 MB.'
  errors.value = next
  return !Object.keys(next).length
}

async function submit() {
  globalError.value = ''
  if (!validate()) return
  saving.value = true
  try {
    const payload: any = {
      order_date: dateOnly(form.order_date), application_date: dateOnly(form.application_date),
      finca_id: form.finca_id!, zona_id: form.zona_id!, sector_id: form.sector_id,
      finca_sector_id: form.finca_sector_id, hectares: form.hectares!, gallons_per_hectare: form.gallons_per_hectare!,
      mixture_type: form.mixture_type, cycle_number: form.cycle_number, frequency_days: form.frequency_days,
      observations: form.observations || null, phytosanitary_name: form.phytosanitary_name || null,
      products: sequenceProducts(form.products.map(({ product_id, dose, hectares }) => ({ product_id: product_id!, dose: Number(dose), hectares }))),
    }
    if (authStore.isFitosanitario || order.value?.phytosanitary_user_id) delete payload.phytosanitary_name
    if (signature.value) payload.phytosanitary_signature = signature.value
    if (isEdit.value && removeSignature.value && !signature.value) payload.remove_phytosanitary_signature = true
    const saved = isEdit.value
      ? (await fumigationOrdersApi.update(orderId.value, payload)).data
      : (await fumigationOrdersApi.create(payload)).data
    queryClient.setQueryData(['fumigation-order', saved.id], saved)
    await queryClient.invalidateQueries({ queryKey: ['fumigation-orders'] })
    toast.add({ severity: 'success', summary: 'Éxito', detail: isEdit.value ? 'Orden actualizada correctamente.' : 'Orden creada correctamente.', life: 3000 })
    router.push({ name: 'fumigation-orders-detail', params: { id: saved.id } })
  } catch (error: any) {
    errors.value = normalizeLaravelErrors(error)
    globalError.value = error.response?.data?.code === 'ORDER_HAS_LOCKED_SCHEDULES'
      ? 'No se pueden modificar los datos técnicos porque existen planificaciones aprobadas o con actividad.'
      : error.response?.data?.message || 'No se pudo guardar la orden.'
  } finally { saving.value = false }
}

function goBack() {
  router.push(isEdit.value ? { name: 'fumigation-orders-detail', params: { id: orderId.value } } : { name: 'fumigation-orders' })
}
</script>
