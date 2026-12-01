<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Productos</h1>
        <p class="text-slate-600 mt-1">Administrar catálogo de productos agrícolas y unidades</p>
      </div>
      <Button
        label="Nuevo Producto"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex justify-end">
        <span class="p-input-icon-left w-full md:w-80">
          <i class="pi pi-search" />
          <InputText v-model="searchQuery" placeholder="Buscar productos..." class="w-full" />
        </span>
      </div>

      <DataTable
        :value="filteredProducts"
        :loading="productsQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="unit" header="Unidad" sortable>
          <template #body="{ data }">
            <Tag :value="data.unit" severity="secondary" />
          </template>
        </Column>
        <Column field="sap_code" header="Código SAP" sortable>
          <template #body="{ data }">
            <span class="font-mono text-xs">{{ data.sap_code || '-' }}</span>
          </template>
        </Column>
        <Column field="deleted_at" header="Estado">
          <template #body="{ data }">
            <Tag 
              :value="data.deleted_at ? 'Inactivo' : 'Activo'" 
              :severity="data.deleted_at ? 'danger' : 'success'" 
            />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex gap-2">
              <Button
                icon="pi pi-pencil"
                text
                rounded
                severity="secondary"
                @click="openEditDialog(data)"
                v-tooltip.top="'Editar'"
              />
              <Button
                v-if="!auth.isFitosanitario && !data.deleted_at"
                icon="pi pi-trash"
                text
                rounded
                severity="danger"
                @click="confirmDeleteProduct(data)"
                v-tooltip.top="'Eliminar'"
              />
              <Button
                v-else-if="!auth.isFitosanitario && data.deleted_at"
                icon="pi pi-refresh"
                text
                rounded
                severity="info"
                @click="restoreProduct(data)"
                v-tooltip.top="'Restaurar'"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Create/Edit Dialog -->
    <Dialog
      v-model:visible="showDialog"
      modal
      :header="editingProduct ? 'Editar Producto' : 'Nuevo Producto'"
      :style="{ width: '450px' }"
    >
      <form @submit.prevent="handleSubmit" class="space-y-4 pt-2">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Nombre *</label>
          <InputText 
            v-model="formData.name" 
            :invalid="!!errors.name" 
            class="w-full" 
            placeholder="ej. Arpon" 
          />
          <small v-if="errors.name" class="text-red-500 block mt-1">{{ errors.name }}</small>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Unidad de Medida *</label>
          <Select
            v-model="formData.unit"
            :options="unitOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar unidad"
            class="w-full"
            :invalid="!!errors.unit"
          />
          <small v-if="errors.unit" class="text-red-500 block mt-1">{{ errors.unit }}</small>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Código SAP (Opcional)</label>
          <InputText 
            v-model="formData.sap_code" 
            class="w-full font-mono" 
            placeholder="ej. P-100234" 
          />
        </div>

        <div class="flex justify-end gap-3 mt-6">
          <Button label="Cancelar" severity="secondary" text @click="showDialog = false" />
          <Button 
            type="submit" 
            :label="editingProduct ? 'Guardar Cambios' : 'Crear Producto'" 
            :loading="isSubmitting" 
          />
        </div>
      </form>
    </Dialog>

    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { productsApi } from '@/api/products'
import { useAuthStore } from '@/stores/auth'
import type { Product } from '@/types/product'
import type { PaginatedResponse } from '@/types/api'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import Select from 'primevue/select'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

const queryClient = useQueryClient()
const auth = useAuthStore()
const confirm = useConfirm()
const toast = useToast()

const searchQuery = ref('')
const showDialog = ref(false)
const isSubmitting = ref(false)
const editingProduct = ref<Product | null>(null)

const unitOptions = [
  { label: 'Litros (LT)', value: 'LT' },
  { label: 'Kilogramos (KG)', value: 'KG' },
  { label: 'Galones (GLS)', value: 'GLS' }
]

const formData = ref({
  name: '',
  unit: '',
  sap_code: '',
})

const errors = ref<Record<string, string>>({})

// Fetch products
const productsQuery = useQuery({
  queryKey: ['products-admin'],
  queryFn: async () => {
    const response = await productsApi.getAll({ include_deleted: !auth.isFitosanitario })
    return response.data
  }
})

const filteredProducts = computed<Product[]>(() => {
  const data = productsQuery.data.value
  if (!data) return []

  const products = Array.isArray(data) ? data : (data as PaginatedResponse<Product>).data || []

  if (!searchQuery.value) return products

  const query = searchQuery.value.toLowerCase()
  return products.filter((p: Product) => 
    p.name.toLowerCase().includes(query) || 
    p.sap_code?.toLowerCase().includes(query)
  )
})

function openCreateDialog() {
  editingProduct.value = null
  formData.value = { name: '', unit: '', sap_code: '' }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(product: Product) {
  editingProduct.value = product
  
  // Normalización de unidades legacy a la forma oficial
  let normalizedUnit = product.unit.trim().toUpperCase()
  if (normalizedUnit === 'L') normalizedUnit = 'LT'
  if (normalizedUnit === 'GAL') normalizedUnit = 'GLS'
  
  formData.value = {
    name: product.name,
    unit: normalizedUnit,
    sap_code: product.sap_code || '',
  }
  errors.value = {}
  showDialog.value = true
}

const createMutation = useMutation({
  mutationFn: productsApi.create,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products-admin'] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    showDialog.value = false
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Producto creado correctamente', life: 3000 })
  },
  onError: (error: any) => {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al crear producto', life: 5000 })
  }
})

const updateMutation = useMutation({
  mutationFn: ({ id, data }: { id: number, data: any }) => productsApi.update(id, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products-admin'] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    showDialog.value = false
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Producto actualizado correctamente', life: 3000 })
  },
  onError: (error: any) => {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al actualizar producto', life: 5000 })
  }
})

const deleteMutation = useMutation({
  mutationFn: productsApi.delete,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products-admin'] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    toast.add({ severity: 'success', summary: 'Eliminado', detail: 'Producto desactivado correctamente', life: 3000 })
  }
})

const restoreMutation = useMutation({
  mutationFn: productsApi.restore,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products-admin'] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    toast.add({ severity: 'success', summary: 'Restaurado', detail: 'Producto activado nuevamente', life: 3000 })
  }
})

async function handleSubmit() {
  errors.value = {}
  if (!formData.value.name) errors.value.name = 'El nombre es requerido'
  if (!formData.value.unit) errors.value.unit = 'La unidad es requerida'

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true
  try {
    if (editingProduct.value) {
      await updateMutation.mutateAsync({ id: editingProduct.value.id, data: formData.value })
    } else {
      await createMutation.mutateAsync(formData.value)
    }
  } finally {
    isSubmitting.value = false
  }
}

function confirmDeleteProduct(product: Product) {
  confirm.require({
    message: `¿Estás seguro de que deseas desactivar el producto "${product.name}"?`,
    header: 'Confirmar Eliminación',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteMutation.mutate(product.id)
  })
}

function restoreProduct(product: Product) {
  restoreMutation.mutate(product.id)
}
</script>
