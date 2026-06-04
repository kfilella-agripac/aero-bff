<template>
  <Dialog
    v-model:visible="visible"
    modal
    :closable="true"
    :draggable="false"
    class="w-full max-w-4xl"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <i :class="isEditMode ? 'pi pi-pencil' : 'pi pi-calendar-plus'" class="text-blue-600 text-xl"></i>
        </div>
        <div>
          <h2 class="text-xl font-bold text-slate-800">{{ isEditMode ? 'Editar Horario de Vuelo' : 'Crear Horario de Vuelo' }}</h2>
          <p class="text-sm text-slate-500">{{ isEditMode ? 'Modificar detalles del vuelo con validación' : 'Programar un nuevo vuelo con validación' }}</p>
        </div>
      </div>
    </template>

    <div v-if="isEditMode" class="mb-4">
      <TabView>
        <TabPanel value="0" header="Detalles del Vuelo">
          <form @submit.prevent="handleSubmit" class="space-y-4 pt-4">
            <!-- Code -->
            <div>
              <label for="code" class="block text-sm font-semibold text-slate-700 mb-2">
                Código de Solicitud
              </label>
              <InputText
                id="code"
                v-model="formData.code"
                placeholder="ej. RQ-2026-001"
                class="w-full"
              />
            </div>

            <!-- Date Selection -->
            <div>
              <label for="date" class="block text-sm font-semibold text-slate-700 mb-2">
                Fecha de Vuelo <span class="text-red-500">*</span>
              </label>
              <Calendar
                id="date"
                v-model="formData.scheduled_date"
                dateFormat="yy-mm-dd"
                :minDate="isEditMode ? undefined : new Date()"
                showIcon
                class="w-full"
                :invalid="!!errors.scheduled_date"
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
                v-model="formData.piloto_id"
                :options="validPilotsForAircraft"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar piloto"
                class="w-full"
                :loading="pilotsQuery.isLoading.value"
                :invalid="!!errors.piloto_id"
                :disabled="!formData.aeronave_id"
              >
                <template #value="{ value }">
                  <div v-if="value" class="flex items-center gap-2">
                    <i class="pi pi-user text-blue-600"></i>
                    <span>{{ getPilotLabel(value) }}</span>
                  </div>
                  <span v-else class="text-slate-400">
                    {{ formData.aeronave_id ? 'Seleccionar piloto' : 'Seleccionar aeronave primero' }}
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
              <small v-else-if="!formData.aeronave_id" class="text-slate-500">
                Por favor seleccione una aeronave primero para ver los pilotos disponibles
              </small>
            </div>

            <!-- Aircraft Selection -->
            <div>
              <label for="aircraft" class="block text-sm font-semibold text-slate-700 mb-2">
                Aeronave <span class="text-red-500">*</span>
              </label>
              <Dropdown
                id="aircraft"
                v-model="formData.aeronave_id"
                :options="validAircraftOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar aeronave"
                class="w-full"
                :loading="aircraftQuery.isLoading.value"
                :invalid="!!errors.aeronave_id"
                @change="onAircraftChange"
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
              <small v-else-if="selectedAircraft" class="text-slate-500">
                Registro vence: {{ formatDate(selectedAircraft.registration_expiry_date) }}
              </small>
            </div>

            <!-- Pista (Runway) -->
            <div>
              <label for="pista" class="block text-sm font-semibold text-slate-700 mb-2">
                Pista <span class="text-red-500">*</span>
              </label>
              <Dropdown
                id="pista"
                v-model="formData.pista_id"
                :options="pistaOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar pista"
                class="w-full"
                :loading="pistasQuery.isLoading.value"
                :invalid="!!errors.pista_id"
                filter
              >
                <template #value="{ value }">
                  <div v-if="value" class="flex items-center gap-2">
                    <i class="pi pi-map text-purple-600"></i>
                    <span>{{ getPistaLabel(value) }}</span>
                  </div>
                  <span v-else class="text-slate-400">Seleccionar pista</span>
                </template>
                <template #option="{ option }">
                  <div class="flex items-center gap-2">
                    <i class="pi pi-map text-purple-600"></i>
                    <span>{{ option.label }}</span>
                  </div>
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
                v-model="formData.finca_id"
                :options="farmOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar finca"
                class="w-full"
                :loading="fincasQuery.isLoading.value"
                :invalid="!!errors.finca_id"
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
            <div v-if="formData.finca_id">
              <label for="fincaSector" class="block text-sm font-semibold text-slate-700 mb-2">
                Sector de Finca (Opcional)
              </label>
              <Dropdown
                id="fincaSector"
                v-model="formData.finca_sector_id"
                :options="fincaSectorOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar sector"
                class="w-full"
                :loading="fincaSectorsQuery.isLoading.value"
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
                v-model="formData.hectares"
                :min="0"
                placeholder="0.00"
                class="w-full"
                suffix=" has"
              />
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
                v-model="formData.estimated_tachometer_hours"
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
                v-model="formData.zona_id"
                :options="zonaOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccionar zona"
                class="w-full"
                :loading="zonasQuery.isLoading.value"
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
                v-model="formData.notes"
                rows="3"
                placeholder="Agregar notas adicionales..."
                class="w-full"
              />
            </div>

            <!-- Validation Summary -->
            <div v-if="validationSummary" class="mt-4">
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
        </TabPanel>

        <TabPanel value="1" header="Productos">
          <div class="pt-4">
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
              />
            </div>

            <div ref="productsList" class="space-y-4">
              <div v-if="formData.products.length === 0" class="text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                <p class="text-slate-500 text-sm">No se han registrado productos para este vuelo.</p>
              </div>

              <div
                v-for="(product, index) in formData.products"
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
                />

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] gap-4 pr-10">
                  <div class="min-w-0">
                    <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Producto</label>
                    <Dropdown
                      v-model="product.product_id"
                      :options="productOptions"
                      optionLabel="label"
                      optionValue="value"
                      placeholder="Seleccionar..."
                      class="w-full min-w-0"
                      filter
                    />
                  </div>
                  <div class="min-w-0">
                    <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Dosis (L/has)</label>
                    <InputNumber
                      v-model="product.dose"
                      :min="0"
                      :minFractionDigits="2"
                      :maxFractionDigits="6"
                      class="w-full min-w-0"
                      inputClass="w-full min-w-0"
                      fluid
                      @input="updateProductQuantity(index)"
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
                      @input="updateProductQuantity(index)"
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
        </TabPanel>

        <TabPanel value="2" header="Documentos">
          <div class="pt-4">
            <DocumentUploader
              :documentable-type="documentableType"
              :documentable-id="scheduleId"
              document-type="flight_document"
              :initial-documents="documents"
              @documents-updated="onDocumentsUpdated"
            />
          </div>
        </TabPanel>
      </TabView>
    </div>

    <div v-else>
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Code -->
        <div>
          <label for="code" class="block text-sm font-semibold text-slate-700 mb-2">
            Código de Solicitud
          </label>
          <InputText
            id="code"
            v-model="formData.code"
            placeholder="ej. RQ-2026-001"
            class="w-full"
          />
        </div>

        <!-- Date Selection -->
        <div>
          <label for="date" class="block text-sm font-semibold text-slate-700 mb-2">
            Fecha de Vuelo <span class="text-red-500">*</span>
          </label>
          <Calendar
            id="date"
            v-model="formData.scheduled_date"
            dateFormat="yy-mm-dd"
            :minDate="isEditMode ? undefined : new Date()"
            showIcon
            class="w-full"
            :invalid="!!errors.scheduled_date"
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
            v-model="formData.piloto_id"
            :options="validPilotsForAircraft"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar piloto"
            class="w-full"
            :loading="pilotsQuery.isLoading.value"
            :invalid="!!errors.piloto_id"
            :disabled="!formData.aeronave_id"
          >
            <template #value="{ value }">
              <div v-if="value" class="flex items-center gap-2">
                <i class="pi pi-user text-blue-600"></i>
                <span>{{ getPilotLabel(value) }}</span>
              </div>
              <span v-else class="text-slate-400">
                {{ formData.aeronave_id ? 'Seleccionar piloto' : 'Seleccionar aeronave primero' }}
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
          <small v-else-if="!formData.aeronave_id" class="text-slate-500">
            Por favor seleccione una aeronave primero para ver los pilotos disponibles
          </small>
        </div>

        <!-- Aircraft Selection -->
        <div>
          <label for="aircraft" class="block text-sm font-semibold text-slate-700 mb-2">
            Aeronave <span class="text-red-500">*</span>
          </label>
          <Dropdown
            id="aircraft"
            v-model="formData.aeronave_id"
            :options="validAircraftOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar aeronave"
            class="w-full"
            :loading="aircraftQuery.isLoading.value"
            :invalid="!!errors.aeronave_id"
            @change="onAircraftChange"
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
          <small v-else-if="selectedAircraft" class="text-slate-500">
            Registro vence: {{ formatDate(selectedAircraft.registration_expiry_date) }}
          </small>
        </div>

        <!-- Pista (Runway) -->
        <div>
          <label for="pista" class="block text-sm font-semibold text-slate-700 mb-2">
            Pista <span class="text-red-500">*</span>
          </label>
          <Dropdown
            id="pista"
            v-model="formData.pista_id"
            :options="pistaOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar pista"
            class="w-full"
            :loading="pistasQuery.isLoading.value"
            :invalid="!!errors.pista_id"
            filter
          >
            <template #value="{ value }">
              <div v-if="value" class="flex items-center gap-2">
                <i class="pi pi-map text-purple-600"></i>
                <span>{{ getPistaLabel(value) }}</span>
              </div>
              <span v-else class="text-slate-400">Seleccionar pista</span>
            </template>
            <template #option="{ option }">
              <div class="flex items-center gap-2">
                <i class="pi pi-map text-purple-600"></i>
                <span>{{ option.label }}</span>
              </div>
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
            v-model="formData.finca_id"
            :options="farmOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar finca"
            class="w-full"
            :loading="fincasQuery.isLoading.value"
            :invalid="!!errors.finca_id"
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
        <div v-if="formData.finca_id">
          <label for="fincaSector" class="block text-sm font-semibold text-slate-700 mb-2">
            Sector de Finca (Opcional)
          </label>
          <Dropdown
            id="fincaSector"
            v-model="formData.finca_sector_id"
            :options="fincaSectorOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar sector"
            class="w-full"
            :loading="fincaSectorsQuery.isLoading.value"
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
            v-model="formData.hectares"
            :min="0"
            placeholder="0.00"
            class="w-full"
            suffix=" has"
          />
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
            v-model="formData.estimated_tachometer_hours"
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
            v-model="formData.zona_id"
            :options="zonaOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar zona"
            class="w-full"
            :loading="zonasQuery.isLoading.value"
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
            v-model="formData.notes"
            rows="3"
            placeholder="Agregar notas adicionales..."
            class="w-full"
          />
        </div>

        <!-- Products and Doses -->
        <div class="mt-6 border-t border-slate-200 pt-6">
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
            />
          </div>

          <div ref="productsList" class="space-y-4">
            <div v-if="formData.products.length === 0" class="text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-300">
              <p class="text-slate-500 text-sm">No se han registrado productos para este vuelo.</p>
            </div>

            <div 
              v-for="(product, index) in formData.products" 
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
              />
              
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 pr-10">
                <div class="min-w-0">
                  <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Producto</label>
                  <Dropdown
                    v-model="product.product_id"
                    :options="productOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Seleccionar..."
                    class="w-full min-w-0"
                    filter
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
                    @input="updateProductQuantity(index)"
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
                    @input="updateProductQuantity(index)"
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
        <div v-if="validationSummary" class="mt-4">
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
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <Button
          label="Cancelar"
          severity="secondary"
          outlined
          @click="closeDialog"
          :disabled="isSubmitting"
        />
        <Button
          :label="isEditMode ? 'Guardar Cambios' : 'Crear Vuelo'"
          icon="pi pi-check"
          @click="handleSubmit"
          :loading="isSubmitting"
          :disabled="!canSubmit"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { fincasApi } from '@/api/fincas'
import { pistasApi } from '@/api/pistas'
import { schedulesApi } from '@/api/schedules'
import { documentsApi } from '@/api/documents'
import { zonaApi } from '@/api/zonas'
import { productsApi } from '@/api/products'
import { fincaSectorsApi } from '@/api/fincaSectors'
import { format } from 'date-fns'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Textarea from 'primevue/textarea'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import { useToast } from 'primevue/usetoast'
import type { Aircraft } from '@/types/aircraft'
import type { Pilot } from '@/types/pilot'
import type { FlightSchedule } from '@/types/schedule'
import type { Product } from '@/types/product'

const props = defineProps<{
  visible: boolean
  schedule?: FlightSchedule
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'created': []
  'updated': []
  'edit-schedule': [schedule: FlightSchedule]
}>()

const toast = useToast()
const queryClient = useQueryClient()

const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const isEditMode = computed(() => !!props.schedule)

const documentableType = 'flight_schedule'
const scheduleId = computed(() => props.schedule?.id ?? null)
const documents = ref<any[]>([])

async function loadDocuments() {
  if (!props.schedule?.id) {
    documents.value = []
    return
  }
  try {
    const response = await documentsApi.getDocuments(documentableType, props.schedule.id)
    documents.value = response.data
  } catch (error) {
    console.error('Failed to load documents:', error)
    documents.value = []
  }
}

function onDocumentsUpdated(updatedDocs: any[]) {
  documents.value = updatedDocs
}

async function loadFincaSectorsForEdit() {
  if (!formData.value.finca_id) return
  try {
    await fincaSectorsApi.getForFinca(formData.value.finca_id)
    // This will automatically update the computed property
  } catch (error) {
    console.error('Failed to load FincaSectors:', error)
  }
}

const formData = ref({
  scheduled_date: null as Date | null,
  code: '',
  piloto_id: null as number | null,
  aeronave_id: null as number | null,
  pista_id: null as number | null,
  finca_id: null as number | null,
  zona_id: null as number | null,
  finca_sector_id: null as number | null,
  hectares: null as number | null,
  estimated_tachometer_hours: 0 as number,
  notes: '',
  products: [] as Array<{
    product_id: number | null
    dose: number
    hectares: number
    quantity: number
  }>,
})

const errors = ref<Record<string, string>>({})
const isSubmitting = ref(false)
const isInternalChange = ref(false)
const productsList = ref<HTMLElement | null>(null)

// Fetch products
const productsQuery = useQuery({
  queryKey: ['products'],
  queryFn: async () => {
    const response = await productsApi.getAll()
    return response.data
  },
})

const productOptions = computed(() => {
  const data = productsQuery.data.value
  if (!data) return []

  const products = Array.isArray(data) ? data : data.data

  return products.map((product: Product) => ({
    value: product.id,
    label: `${product.name} (${product.unit})`,
    product: product,
  }))
})

async function addProduct() {
  formData.value.products = [
    ...formData.value.products,
    {
      product_id: null,
      dose: 0,
      hectares: formData.value.hectares || 0,
      quantity: 0,
    },
  ]

  await nextTick()
  productsList.value?.lastElementChild?.scrollIntoView({
    block: 'nearest',
    behavior: 'smooth',
  })
}

function removeProduct(index: number) {
  formData.value.products = formData.value.products.filter((_, productIndex) => productIndex !== index)
}

function updateProductQuantity(index: number) {
  const product = formData.value.products[index]
  if (!product) return

  product.quantity = Number((product.dose * product.hectares).toFixed(2))
}

// Fetch pilots
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

// Fetch aircraft
const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

// Fetch farms
const fincasQuery = useQuery({
  queryKey: ['farms'],
  queryFn: async () => {
    const response = await fincasApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

// Fetch pistas
const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => {
    const response = await pistasApi.getActive()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

// Fetch zonas
const zonasQuery = useQuery({
  queryKey: ['zonas'],
  queryFn: async () => {
    const response = await zonaApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

// Fetch FincaSectors (filtered by selected Finca)
const fincaSectorsQuery = useQuery({
  queryKey: ['fincaSectors', () => formData.value.finca_id],
  queryFn: async () => {
    if (!formData.value.finca_id) return []
    const response = await fincaSectorsApi.getForFinca(formData.value.finca_id)
    return response.data
  },
  enabled: computed(() => !!formData.value.finca_id),
  staleTime: 0,
  gcTime: 0,
})

// Filter ONLY valid aircraft (with valid registration)
const validAircraftOptions = computed(() => {
  if (!aircraftQuery.data.value) return []

  return aircraftQuery.data.value
    .filter((aircraft: Aircraft) => {
      // Must have registration_expiry_date
      if (!aircraft.registration_expiry_date) return false
      // Must be active status
      if (aircraft.registration_status !== 'active') return false
      // Must not be expired
      const expiryDate = new Date(aircraft.registration_expiry_date)
      return expiryDate > new Date()
    })
    .map((aircraft: Aircraft) => ({
      value: aircraft.id,
      label: `${aircraft.name}`,
      type: aircraft.aircraft_type,
      registration: aircraft.registration,
      valid: true,
      aircraft: aircraft,
    }))
})

const selectedAircraft = computed(() => {
  if (!formData.value.aeronave_id || !aircraftQuery.data.value) return null
  return aircraftQuery.data.value.find((a: Aircraft) => a.id === formData.value.aeronave_id)
})

// Filter pilots based on selected aircraft type and valid licenses
const validPilotsForAircraft = computed(() => {
  if (!formData.value.aeronave_id || !pilotsQuery.data.value || !selectedAircraft.value) {
    return []
  }

  const aircraftType = selectedAircraft.value.aircraft_type

  return pilotsQuery.data.value
    .map((pilot: Pilot) => {
      // 1. Must have a license for the specific aircraft type (permanent since May 2026)
      const hasLicense = pilot.licenses?.some(
        (l) => l.aircraft_type === aircraftType
      )

      // 2. Must have at least one active medical certificate
      const hasMedical = pilot.medical_certificates?.some((cert) => {
        const expiryDate = new Date(cert.expiry_date)
        return expiryDate >= new Date()
      })

      const isValid = hasLicense && hasMedical

      return {
        value: pilot.id,
        label: pilot.name,
        valid: isValid,
        pilot: pilot,
      }
    })
    .filter((p) => p.valid) // ONLY show valid pilots
})

const farmOptions = computed(() => {
  if (!fincasQuery.data.value) return []
  return fincasQuery.data.value.map((farm: any) => ({
    value: farm.id,
    label: `${farm.name} - ${farm.location_name}`,
    has: farm.has,
  }))
})

const zonaOptions = computed(() => {
  if (!zonasQuery.data.value) return []
  return zonasQuery.data.value.map((zona: any) => ({
    value: zona.id,
    label: zona.name,
  }))
})

const selectedFarm = computed(() => {
  if (!formData.value.finca_id || !fincasQuery.data.value) return null
  return fincasQuery.data.value.find((f: any) => f.id === formData.value.finca_id)
})

const fincaSectorOptions = computed(() => {
  if (!fincaSectorsQuery.data.value) return []
  return fincaSectorsQuery.data.value.map((sector: any) => ({
    value: sector.id,
    label: sector.name,
    has: sector.has,
  }))
})

const selectedFincaSector = computed(() => {
  if (!formData.value.finca_sector_id || !fincaSectorsQuery.data.value) return null
  return fincaSectorsQuery.data.value.find((s: any) => s.id === formData.value.finca_sector_id)
})

// Hectares autocomplete logic
watch(() => formData.value.finca_id, (newFincaId) => {
  if (isInternalChange.value) return
  
  if (newFincaId && selectedFarm.value?.has) {
    // Only overwrite if hectares is empty/null or if we want to reset it
    if (!formData.value.hectares || formData.value.hectares === 0) {
      formData.value.hectares = selectedFarm.value.has
    }
  }
  formData.value.finca_sector_id = null
})

watch(() => formData.value.finca_sector_id, (newSectorId) => {
  if (isInternalChange.value) return

  if (newSectorId && selectedFincaSector.value?.has) {
    formData.value.hectares = selectedFincaSector.value.has
  }
})

const pistaOptions = computed(() => {
  if (!pistasQuery.data.value) return []
  return pistasQuery.data.value.map((pista: any) => ({
    value: pista.id,
    label: pista.location ? `${pista.name} - ${pista.location}` : pista.name,
  }))
})

const validationSummary = computed(() => {
  const errors: string[] = []

  if (!formData.value.scheduled_date) errors.push('La fecha de vuelo es requerida')
  if (!formData.value.aeronave_id) errors.push('La aeronave es requerida')
  if (!formData.value.piloto_id) errors.push('El piloto es requerido')
  if (!formData.value.pista_id) errors.push('La pista es requerida')
  if (!formData.value.finca_id) errors.push('La finca es requerida')

  return {
    canCreate: errors.length === 0,
    errors,
  }
})

const canSubmit = computed(() => {
  return validationSummary.value.canCreate && !isSubmitting.value
})

function onAircraftChange() {
  // Reset pilot selection when aircraft changes
  formData.value.piloto_id = null
}

function getPilotLabel(pilotId: number) {
  const option = validPilotsForAircraft.value.find((p) => p.value === pilotId)
  return option?.label || ''
}

function getAircraftLabel(aircraftId: number) {
  const option = validAircraftOptions.value.find((a) => a.value === aircraftId)
  return option?.label || ''
}

function getFarmLabel(farmId: number) {
  const option = farmOptions.value.find((f) => f.value === farmId)
  return option?.label || ''
}

function getPistaLabel(pistaId: number) {
  const option = pistaOptions.value.find((p) => p.value === pistaId)
  return option?.label || ''
}

function getZonaLabel(zonaId: number) {
  const option = zonaOptions.value.find((z) => z.value === zonaId)
  return option?.label || ''
}

function getFincaSectorLabel(sectorId: number) {
  const option = fincaSectorOptions.value.find((s) => s.value === sectorId)
  return option?.label || ''
}

function formatDate(dateString?: string) {
  if (!dateString) return 'N/A'
  // Extract just the date portion (YYYY-MM-DD) to avoid timezone shifts
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

const createMutation = useMutation({
  mutationFn: async (data: any) => {
    const response = await schedulesApi.create(data)
    return response.data
  },
  onSuccess: (data) => {
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Horario de vuelo creado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('created')
    
    const createdSchedule = data.schedule
    if (createdSchedule && createdSchedule.id) {
      emit('edit-schedule', createdSchedule)
    }
    closeDialog()
  },
  onError: (error: any) => {
    let message = error.response?.data?.error?.message || 
                  error.response?.data?.message || 
                  'Error al crear el horario de vuelo'
    
    // Check for pilot tachometer limit errors
    if (error.response?.status === 422 && error.response.data.errors?.piloto_id) {
      message = error.response.data.errors.piloto_id[0]
      errors.value.piloto_id = message
    }

    toast.add({
      severity: 'error',
      summary: 'Error de Validación',
      detail: message,
      life: 5000,
    })
  },
})

const updateMutation = useMutation({
  mutationFn: async ({ id, data }: { id: number; data: any }) => {
    const response = await schedulesApi.update(id, data)
    return response.data
  },
  onSuccess: () => {
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Horario de vuelo actualizado exitosamente',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('updated')
    closeDialog()
  },
  onError: (error: any) => {
    let message = error.response?.data?.error?.message || 
                  error.response?.data?.message || 
                  'Error al actualizar el horario de vuelo'

    // Check for pilot tachometer limit errors
    if (error.response?.status === 422 && error.response.data.errors?.piloto_id) {
      message = error.response.data.errors.piloto_id[0]
      errors.value.piloto_id = message
    }

    toast.add({
      severity: 'error',
      summary: 'Error de Validación',
      detail: message,
      life: 5000,
    })
  },
})

async function checkConflicts() {
  if (!formData.value.scheduled_date || !formData.value.piloto_id || 
      !formData.value.aeronave_id || !formData.value.pista_id) {
    return null
  }

  try {
    const dateStr = format(formData.value.scheduled_date, 'yyyy-MM-dd')
    const response = await schedulesApi.checkConflicts({
      date: dateStr,
      piloto_id: formData.value.piloto_id,
      aeronave_id: formData.value.aeronave_id,
      pista_id: formData.value.pista_id,
      exclude_id: props.schedule?.id,
    })
    return response.data
  } catch (error) {
    return null
  }
}

async function handleSubmit() {
  errors.value = {}

  if (!validationSummary.value.canCreate) {
    toast.add({
      severity: 'warn',
      summary: 'Error de Validación',
      detail: 'Por favor complete todos los campos requeridos',
      life: 3000,
    })
    return
  }

  isSubmitting.value = true

  try {
    const payload = {
      scheduled_date: formData.value.scheduled_date
        ? format(formData.value.scheduled_date, 'yyyy-MM-dd')
        : '',
      code: formData.value.code || undefined,
      piloto_id: formData.value.piloto_id,
      aeronave_id: formData.value.aeronave_id,
      pista_id: formData.value.pista_id,
      finca_id: formData.value.finca_id,
      zona_id: formData.value.zona_id || undefined,
      finca_sector_id: formData.value.finca_sector_id || undefined,
      hectares: formData.value.hectares || undefined,
      estimated_tachometer_hours: formData.value.estimated_tachometer_hours || 0,
      notes: formData.value.notes || undefined,
      products: formData.value.products
        .filter(p => p.product_id !== null)
        .map(p => ({
          product_id: p.product_id as number,
          dose: p.dose,
          hectares: p.hectares,
          quantity: p.quantity,
        })),
    }

    // Check for conflicts before saving
    const conflictResult = await checkConflicts()
    if (conflictResult?.has_conflicts) {
      const conflictMessages = conflictResult.conflicts
        .map((c: any) => c.message)
        .join(', ')
      toast.add({
        severity: 'error',
        summary: 'Conflicto de Horario',
        detail: conflictMessages,
        life: 5000,
      })
      isSubmitting.value = false
      return
    }

    if (isEditMode.value && props.schedule) {
      await updateMutation.mutateAsync({
        id: props.schedule.id,
        data: payload,
      })
    } else {
      await createMutation.mutateAsync(payload)
    }
  } finally {
    isSubmitting.value = false
  }
}

function closeDialog() {
  visible.value = false
  resetForm()
}

function resetForm() {
  formData.value = {
    scheduled_date: null,
    code: '',
    piloto_id: null,
    aeronave_id: null,
    pista_id: null,
    finca_id: null,
    zona_id: null,
    finca_sector_id: null,
    hectares: null,
    estimated_tachometer_hours: 0,
    notes: '',
    products: [],
  }
  errors.value = {}
}

// Reset form when dialog closes or when schedule changes
watch(visible, async (newValue) => {
  if (!newValue) {
    resetForm()
    documents.value = []
  } else if (props.schedule) {
    await populateFormForEdit()
    await loadDocuments()
  }
})

watch(() => props.schedule, async (newSchedule) => {
  if (newSchedule && visible.value) {
    await populateFormForEdit()
    await loadDocuments()
  }
})

async function populateFormForEdit() {
  if (!props.schedule) return
  
  isInternalChange.value = true
  
  const scheduleDateStr = props.schedule.scheduled_date
  let scheduleDate: Date
  
  if (typeof scheduleDateStr === 'string') {
    const [year, month, day] = scheduleDateStr.split('T')[0].split('-').map(Number)
    scheduleDate = new Date(year, month - 1, day)
  } else {
    scheduleDate = scheduleDateStr
  }
  
  formData.value = {
    scheduled_date: scheduleDate,
    code: props.schedule.code || '',
    piloto_id: props.schedule.piloto_id,
    aeronave_id: props.schedule.aeronave_id,
    pista_id: props.schedule.pista_id,
    finca_id: props.schedule.finca_id,
    zona_id: props.schedule.zona_id || null,
    finca_sector_id: props.schedule.finca_sector_id || null,
    hectares: props.schedule.hectares || null,
    estimated_tachometer_hours: props.schedule.estimated_tachometer_hours || 0,
    notes: props.schedule.notes || '',
    products: props.schedule.products?.map(p => ({
      product_id: p.id,
      dose: p.pivot.dose,
      hectares: p.pivot.hectares,
      quantity: p.pivot.quantity,
    })) || [],
  }
  
  await loadFincaSectorsForEdit()
  
  // Use setTimeout to ensure watches triggered by the assignment above are processed 
  // before we reset the flag, although since they check the flag synchronously 
  // they should have already bailed out.
  setTimeout(() => {
    isInternalChange.value = false
  }, 0)
}
</script>
