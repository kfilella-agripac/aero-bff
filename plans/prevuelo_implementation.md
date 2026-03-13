# Frontend Implementation Plan: Prevuelo Per Pilot/Aircraft/Day

## Overview

This document outlines the frontend (aero-front) changes required to implement the prevuelo-per-day feature where one prevuelo can cover multiple flights, with independent tachometer tracking per flight.

---

## 1. TypeScript Types

### 1.1 Update FlightSchedule Type

**File**: `src/types/schedule.ts`

Add new fields:

```typescript
export interface FlightTachometer {
  id: number;
  flight_schedule_id: number;
  tacometro_salida: number | null;
  tacometro_llegada: number | null;
  recorded_by_user_id: number | null;
  recorded_at: string | null;
  created_at: string;
  updated_at: string;
  recordedBy?: User;
}

export interface Prevuelo {
  id: number;
  user_id: number;
  aircraft_type: 'cessna' | 'thrush';
  aircraft_name: string;
  aeronave_id: number;
  piloto_id: number;
  registration: string;
  scheduled_date: string;
  status: 'pending' | 'completed';
  is_airworthy: boolean;
  // ... existing checklist fields
  tacometro_salida: string | null;
  tacometro_llegada: string | null;
  pista_id: number | null;
  bitacora: string | null;
  completed_at: string | null;
  flights?: FlightSchedule[];  // Linked flights
  linked_flight_count?: number;
}

export interface FlightSchedule {
  id: number;
  // ... existing fields
  // NEW FIELDS:
  day_prevuelo_id?: number | null;
  day_prevuelo_status?: string | null;
  day_airworthiness?: 'ok' | 'not_ok' | null;
  has_prevuelo_coverage: boolean;
  tachometer?: FlightTachometer | null;
}
```

---

## 2. API Modules

### 2.1 Update Prevuelos API

**File**: `src/api/prevuelos.ts`

Add new methods:

```typescript
import apiClient from './apiClient';

export const getAvailableFlightsForPrevuelo = async (
  pilotoId: number,
  aeronaveId: number,
  date: string,
  prevueloId?: number
) => {
  const params = new URLSearchParams({
    piloto_id: String(pilotoId),
    aeronave_id: String(aeronaveId),
    date,
  });
  
  if (prevueloId) {
    params.append('prevuelo_id', String(prevueloId));
  }
  
  return apiClient.get(`/prevuelos/available-flights?${params}`);
};

export const linkFlightsToPrevuelo = async (
  aircraftType: 'cessna' | 'thrush',
  prevueloId: number,
  flightIds: number[]
) => {
  return apiClient.post(`/prevuelos/${aircraftType}/${prevueloId}/link-flights`, {
    flight_schedule_ids: flightIds,
  });
};

export const getLinkedFlights = async (
  aircraftType: 'cessna' | 'thrush',
  prevueloId: number
) => {
  return apiClient.get(`/prevuelos/${aircraftType}/${prevueloId}/flights`);
};
```

### 2.2 New Tachometer API

**File**: `src/api/tachometer.ts` (NEW)

```typescript
import apiClient from './apiClient';

export interface TachometerPayload {
  flight_schedule_id: number;
  tacometro_salida?: number;
  tacometro_llegada?: number;
}

export interface TachometerResponse {
  success: boolean;
  data: {
    id: number;
    flight_schedule_id: number;
    tacometro_salida: number | null;
    tacometro_llegada: number | null;
    recorded_by_user_id: number | null;
    recorded_at: string | null;
    created_at: string;
    updated_at: string;
  };
  warnings?: Array<{
    code: string;
    message: string;
  }>;
  message?: string;
}

export const recordTachometer = async (payload: TachometerPayload): Promise<TachometerResponse> => {
  const response = await apiClient.post<TachometerResponse>('/flight-tachometers', payload);
  return response.data;
};

export const getFlightTachometer = async (flightId: number) => {
  return apiClient.get(`/flight-tachometers/${flightId}`);
};
```

---

## 3. Components

### 3.1 Flight Tachometer Dialog

**File**: `src/components/tachometer/FlightTachometerDialog.vue` (NEW)

```vue
<template>
  <Dialog 
    v-model:visible="visible" 
    header="Registrar Tacómetro" 
    :style="{ width: '450px' }"
    :modal="true"
  >
    <div class="flex flex-col gap-4">
      <!-- Flight Info -->
      <div class="bg-slate-50 p-3 rounded border">
        <div class="text-sm text-slate-500">Vuelo</div>
        <div class="text-lg font-medium">{{ flight?.code }} - {{ flight?.piloto?.name }}</div>
        <div class="text-sm text-slate-600">{{ flight?.aeronave?.name }} - {{ flight?.aeronave?.registration }}</div>
      </div>
      
      <!-- Tachometer Salida -->
      <div class="flex flex-col gap-2">
        <label class="block text-sm font-medium">
          Tacómetro Salida <span class="text-red-500">*</span>
        </label>
        <InputNumber 
          v-model="form.tacometro_salida" 
          :min="0" 
          :max="99999.99"
          mode="decimal"
          :minFractionDigits="2"
          :maxFractionDigits="2"
          placeholder="Ej: 1000.00"
          class="w-full"
          :disabled="saving"
        />
      </div>
      
      <!-- Tachometer Llegada -->
      <div class="flex flex-col gap-2">
        <label class="block text-sm font-medium">
          Tacómetro Llegada
        </label>
        <InputNumber 
          v-model="form.tacometro_llegada" 
          :min="0" 
          :max="99999.99"
          mode="decimal"
          :minFractionDigits="2"
          :maxFractionDigits="2"
          placeholder="Ej: 1010.00"
          class="w-full"
          :disabled="saving"
        />
      </div>
      
      <!-- Warnings -->
      <div v-if="warnings.length" class="bg-yellow-50 border border-yellow-200 rounded p-3">
        <div class="flex items-center gap-2 mb-2">
          <i class="pi pi-exclamation-triangle text-yellow-600"></i>
          <span class="font-medium text-yellow-800">Advertencias</span>
        </div>
        <div v-for="warning in warnings" :key="warning.code" class="text-yellow-700 text-sm mb-1">
          {{ warning.message }}
        </div>
      </div>
      
      <!-- Current Values Display -->
      <div v-if="existingTachometer" class="bg-slate-50 p-3 rounded border text-sm">
        <div class="text-slate-500 mb-2">Valores actuales:</div>
        <div class="flex gap-4">
          <div>
            <span class="text-slate-600">Salida:</span>
            <span class="font-medium ml-1">{{ existingTachometer.tacometro_salida ?? '--' }}</span>
          </div>
          <div>
            <span class="text-slate-600">Llegada:</span>
            <span class="font-medium ml-1">{{ existingTachometer.tacometro_llegada ?? '--' }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <template #footer>
      <Button 
        label="Cancelar" 
        @click="visible = false" 
        severity="secondary" 
        :disabled="saving"
      />
      <Button 
        label="Guardar" 
        @click="save" 
        :loading="saving"
        :disabled="!form.tacometro_salida"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { recordTachometer, type TachometerPayload } from '@/api/tachometer';
import { useToast } from 'primevue/usetoast';

const props = defineProps<{
  modelValue: boolean;
  flight: any;
}>();

const emit = defineEmits(['update:modelValue', 'saved']);

const toast = useToast();
const visible = ref(props.modelValue);
const saving = ref(false);
const warnings = ref<any[]>([]);

const existingTachometer = ref<any>(null);

const form = ref<TachometerPayload>({
  flight_schedule_id: 0,
  tacometro_salida: undefined,
  tacometro_llegada: undefined,
});

watch(() => props.modelValue, (val) => {
  visible.value = val;
  if (val && props.flight) {
    form.value.flight_schedule_id = props.flight.id;
    existingTachometer.value = props.flight.tachometer || null;
    
    if (existingTachometer.value) {
      form.value.tacometro_salida = existingTachometer.value.tacometro_salida;
      form.value.tacometro_llegada = existingTachometer.value.tacometro_llegada;
    } else {
      form.value.tacometro_salida = undefined;
      form.value.tacometro_llegada = undefined;
    }
    warnings.value = [];
  }
});

watch(visible, (val) => {
  emit('update:modelValue', val);
});

const save = async () => {
  if (!form.value.tacometro_salida) {
    return;
  }
  
  saving.value = true;
  try {
    const response = await recordTachometer(form.value);
    warnings.value = response.warnings || [];
    
    if (warnings.value.length > 0) {
      toast.add({
        severity: 'warn',
        summary: 'Advertencias',
        detail: 'El tacómetro se guardó pero hay advertencias',
        life: 5000
      });
    } else {
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Tacómetro registrado correctamente',
        life: 3000
      });
      emit('saved', response.data);
      visible.value = false;
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.error?.message || 'Error al registrar tacómetro',
      life: 5000
    });
  } finally {
    saving.value = false;
  }
};
</script>
```

### 3.2 Prevuelo Management View

**File**: `src/views/prevuelos/PrevuelosView.vue` (NEW)

This view allows:
1. Creating prevuelos with flight selection
2. Viewing existing prevuelos
3. Linking/unlinking flights to prevuelos

**Features:**
- Select pilot, aircraft, date
- Fetch available flights via `getAvailableFlightsForPrevuelo()`
- Display flights with checkboxes
- Select which flights to link (partial coverage allowed)
- Fill checklist + starting tachometer

---

## 4. Schedule View Updates

### 4.1 WeeklyScheduleView

**File**: `src/views/schedules/WeeklyScheduleView.vue`

**Changes:**
1. Add prevuelo status column
2. Add tachometer recording button
3. Show warning if no prevuelo coverage

```vue
<!-- Add column -->
<Column header="Prevuelo" style="width: 120px">
  <template #body="{ data }">
    <div class="flex flex-col gap-1">
      <Tag 
        v-if="data.has_prevuelo_coverage" 
        :severity="data.day_airworthiness === 'ok' ? 'success' : 'danger'"
        :value="data.day_airworthiness === 'ok' ? 'Apto' : 'No Apto'"
        class="cursor-pointer"
        @click="viewPrevuelo(data)"
      />
      <Tag 
        v-else 
        severity="warning" 
        value="Sin Prevuelo" 
        class="cursor-pointer"
        @click="viewPrevuelo(data)"
      />
      <Button 
        icon="pi pi-pencil" 
        size="small" 
        text
        @click="openTachometerDialog(data)"
        v-tooltip.top="'Registrar Tacómetro'"
        :badge="data.tachometer?.tacometro_salida ? '✓' : '!'"
        :badgeSeverity="data.tachometer?.tacometro_salida ? 'success' : 'warning'"
      />
    </div>
  </template>
</Column>
```

**Add methods:**
```typescript
const viewPrevuelo = (flight: any) => {
  // Open prevuelo viewer dialog
};

const tachometerDialogVisible = ref(false);
const selectedFlight = ref<any>(null);

const openTachometerDialog = (flight: any) => {
  selectedFlight.value = flight;
  tachometerDialogVisible.value = true;
};

const handleTachometerSaved = (tachometer: any) => {
  // Refresh flight data
  refreshFlights();
};
```

### 4.2 Bitácora View

**File**: `src/views/bitacora/BitacoraView.vue`

Similar updates to show:
- Prevuelo status column
- Tachometer status
- Click to view details

---

## 5. Navigation

**File**: `src/router/index.ts`

Add route for prevuelo management:

```typescript
{
  path: 'prevuelos',
  name: 'prevuelos',
  component: () => import('@/views/prevuelos/PrevuelosView.vue'),
  meta: { requiresAdmin: true },
}
```

**File**: `src/components/layout/DashboardLayout.vue`

Add nav item:
```vue
<li v-if="authStore.isAdmin">
  <router-link to="/prevuelos" class="nav-link">
    <i class="pi pi-check-square text-lg"></i>
    <span>Prevuelos</span>
  </router-link>
</li>
```

---

## 6. Dialog Components Integration

### 6.1 Import in Views

In WeeklyScheduleView.vue:
```vue
<script setup>
import FlightTachometerDialog from '@/components/tachometer/FlightTachometerDialog.vue';
</script>

<template>
  <!-- ... -->
  <FlightTachometerDialog
    v-model="tachometerDialogVisible"
    :flight="selectedFlight"
    @saved="handleTachometerSaved"
  />
</template>
```

---

## 7. Files Summary

### New Files
- `src/api/tachometer.ts`
- `src/components/tachometer/FlightTachometerDialog.vue`
- `src/views/prevuelos/PrevuelosView.vue`

### Modified Files
- `src/types/schedule.ts` - Add FlightTachometer, update FlightSchedule
- `src/api/prevuelos.ts` - Add getAvailableFlights, linkFlights
- `src/views/schedules/WeeklyScheduleView.vue` - Add prevuelo/tachometer columns
- `src/views/bitacora/BitacoraView.vue` - Update columns
- `src/router/index.ts` - Add prevuelos route
- `src/components/layout/DashboardLayout.vue` - Add nav item

---

## 8. API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/prevuelos/available-flights` | Get flights for prevuelo creation |
| POST | `/api/prevuelos/{type}/{id}/link-flights` | Link flights to prevuelo |
| POST | `/api/flight-tachometers` | Record tachometer for flight |
| GET | `/api/flight-tachometers/{id}` | Get flight tachometer |
| GET | `/api/flight-schedules/{id}/day-prevuelo` | Get prevuelo for flight's day |

---

*Document created: 2026-03-12*
