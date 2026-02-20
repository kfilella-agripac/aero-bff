# Flight Scheduling System - Frontend Setup & Implementation Guide

## Project Status

✅ **Completed**:
- Project initialization with Vite + Vue 3 + TypeScript
- Configuration files (vite.config.ts, tsconfig.json, tailwind.config.js)
- Dependencies installed (Vue Router, Pinia, TanStack Query, PrimeVue, etc.)
- Directory structure created
- TypeScript type definitions created
- Basic CSS setup

## Technology Stack

- **Framework**: Vue 3.5.13 (Composition API with `<script setup>`)
- **Build Tool**: Vite 6.0.5
- **Language**: TypeScript 5.7.2
- **Styling**: Tailwind CSS 3.4.17
- **UI Components**: PrimeVue 4.3.0
- **State Management**: Pinia 2.3.0
- **Data Fetching**: TanStack Query (Vue Query) 5.64.0
- **Forms**: VeeValidate 4.14.7 + Zod 3.24.1
- **Date Handling**: date-fns 4.1.0
- **HTTP Client**: Axios 1.7.9
- **Routing**: Vue Router 4.5.0
- **Icons**: PrimeIcons 7.0.0

## Project Structure

```
aero-front/
├── public/                     # Static assets
├── src/
│   ├── assets/                # Images, fonts, styles
│   │   └── main.css          # ✅ Created
│   ├── components/
│   │   ├── common/            # Reusable components
│   │   ├── dashboard/         # Dashboard-specific components
│   │   ├── schedules/         # Schedule management components
│   │   ├── documents/         # Document verification components
│   │   └── layout/            # Layout components
│   ├── composables/           # Vue composables (custom hooks)
│   │   ├── useAuth.ts
│   │   ├── useSchedules.ts
│   │   ├── useDocuments.ts
│   │   └── useValidation.ts
│   ├── views/                 # Page components (Vue Router views)
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── schedules/
│   │   ├── pilots/
│   │   ├── aircraft/
│   │   └── documents/
│   ├── api/                   # API client and endpoints
│   │   ├── client.ts          # Axios instance
│   │   ├── schedules.ts
│   │   ├── pilots.ts
│   │   ├── aircraft.ts
│   │   ├── dashboard.ts
│   │   └── auth.ts
│   ├── stores/                # Pinia stores
│   │   ├── auth.ts
│   │   └── ui.ts
│   ├── types/                 # TypeScript types
│   │   ├── common.ts          # ✅ Created
│   │   ├── pilot.ts           # ✅ Created
│   │   ├── aircraft.ts        # ✅ Created
│   │   ├── schedule.ts        # ✅ Created
│   │   ├── dashboard.ts       # ✅ Created
│   │   └── api.ts             # ✅ Created
│   ├── utils/                 # Utility functions
│   │   ├── date.ts
│   │   └── constants.ts
│   ├── router/                # Vue Router configuration
│   │   └── index.ts
│   ├── App.vue                # Root component
│   └── main.ts                # Application entry point
├── index.html                 # ✅ Created
├── vite.config.ts             # ✅ Created
├── tailwind.config.js         # ✅ Created
├── postcss.config.js          # ✅ Created
├── tsconfig.json              # ✅ Created
├── tsconfig.node.json         # ✅ Created
├── package.json               # ✅ Created
├── .env                       # ✅ Created
└── .env.example               # ✅ Created
```

## Next Steps - Implementation Order

### Phase 1: Core Setup (Priority: HIGH)

#### 1. API Client Setup
Create `src/api/client.ts`:

```typescript
import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import router from '@/router'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: Add auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor: Handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      router.push('/login')
    }
    return Promise.reject(error)
  }
)

export default apiClient
```

#### 2. API Endpoint Modules

**Create `src/api/auth.ts`:**
```typescript
import apiClient from './client'
import type { LoginRequest, LoginResponse } from '@/types/api'

export const authApi = {
  login: (credentials: LoginRequest) =>
    apiClient.post<LoginResponse>('/login', credentials),

  logout: () =>
    apiClient.post('/logout'),

  me: () =>
    apiClient.get('/me'),
}
```

**Create `src/api/schedules.ts`:**
```typescript
import apiClient from './client'
import type {
  FlightSchedule,
  CreateScheduleDto,
  UpdateScheduleDto,
  ValidationResult,
  WeeklyScheduleResponse,
  ConflictCheckParams,
  ConflictResponse,
} from '@/types/schedule'

export const schedulesApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<FlightSchedule[]>('/flight-schedules', { params }),

  getWeekly: (year: number, week: number) =>
    apiClient.get<WeeklyScheduleResponse>(`/flight-schedules/weekly/${year}/${week}`),

  getById: (id: number) =>
    apiClient.get<FlightSchedule>(`/flight-schedules/${id}`),

  create: (data: CreateScheduleDto) =>
    apiClient.post<{ schedule: FlightSchedule; validation: ValidationResult }>('/flight-schedules', data),

  update: (id: number, data: UpdateScheduleDto) =>
    apiClient.put<FlightSchedule>(`/flight-schedules/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/flight-schedules/${id}`),

  validate: (id: number) =>
    apiClient.get<ValidationResult>(`/flight-schedules/${id}/validate`),

  checkConflicts: (params: ConflictCheckParams) =>
    apiClient.get<ConflictResponse>('/flight-schedules/conflicts', { params }),

  bulkCreate: (schedules: CreateScheduleDto[]) =>
    apiClient.post('/flight-schedules/bulk', { schedules }),
}
```

**Create `src/api/dashboard.ts`:**
```typescript
import apiClient from './client'
import type {
  DashboardOverview,
  ExpiredDocuments,
  ExpiringDocuments,
  WeeklySummary,
} from '@/types/dashboard'

export const dashboardApi = {
  getOverview: () =>
    apiClient.get<DashboardOverview>('/dashboard/overview'),

  getExpiredDocuments: () =>
    apiClient.get<ExpiredDocuments>('/dashboard/expired-documents'),

  getExpiringSoon: (days: number = 30) =>
    apiClient.get<ExpiringDocuments>('/dashboard/expiring-soon', { params: { days } }),

  getWeeklySummary: (year: number, week: number) =>
    apiClient.get<WeeklySummary>(`/dashboard/weekly-summary/${year}/${week}`),
}
```

**Create `src/api/pilots.ts`:**
```typescript
import apiClient from './client'
import type { Pilot, PilotDocumentValidation } from '@/types/pilot'

export const pilotsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Pilot[]>('/pilotos', { params }),

  getById: (id: number) =>
    apiClient.get<Pilot>(`/pilotos/${id}`),

  create: (data: any) =>
    apiClient.post<Pilot>('/pilotos', data),

  update: (id: number, data: any) =>
    apiClient.put<Pilot>(`/pilotos/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/pilotos/${id}`),

  validateDocuments: (id: number) =>
    apiClient.get<PilotDocumentValidation>(`/pilotos/${id}/validate-documents`),

  getAvailableForAircraft: (aeronaveId: number) =>
    apiClient.get<Pilot[]>(`/pilotos/available-for-aircraft/${aeronaveId}`),
}
```

**Create `src/api/aircraft.ts`:**
```typescript
import apiClient from './client'
import type { Aircraft, AircraftDocumentValidation } from '@/types/aircraft'

export const aircraftApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Aircraft[]>('/aeronaves', { params }),

  getById: (id: number) =>
    apiClient.get<Aircraft>(`/aeronaves/${id}`),

  create: (data: any) =>
    apiClient.post<Aircraft>('/aeronaves', data),

  update: (id: number, data: any) =>
    apiClient.put<Aircraft>(`/aeronaves/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/aeronaves/${id}`),

  validateDocuments: (id: number) =>
    apiClient.get<AircraftDocumentValidation>(`/aeronaves/${id}/validate-documents`),
}
```

#### 3. Pinia Stores

**Create `src/stores/auth.ts`:**
```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import type { User } from '@/types/common'
import type { LoginRequest } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isPilot = computed(() => user.value?.role === 'piloto')
  const isMechanic = computed(() => user.value?.role === 'mecanico')

  async function login(credentials: LoginRequest) {
    loading.value = true
    error.value = null
    try {
      const response = await authApi.login(credentials)
      token.value = response.data.token
      user.value = response.data.user
      localStorage.setItem('auth_token', response.data.token)
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Login failed'
      return false
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      token.value = null
      user.value = null
      localStorage.removeItem('auth_token')
    }
  }

  async function fetchUser() {
    if (!token.value) return

    try {
      const response = await authApi.me()
      user.value = response.data
    } catch (err) {
      console.error('Fetch user error:', err)
      logout()
    }
  }

  async function checkAuth() {
    if (token.value && !user.value) {
      await fetchUser()
    }
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isPilot,
    isMechanic,
    login,
    logout,
    fetchUser,
    checkAuth,
  }
})
```

**Create `src/stores/ui.ts`:**
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  const sidebarVisible = ref(true)
  const pageTitle = ref('')
  const breadcrumbs = ref<{ label: string; to?: string }[]>([])

  function toggleSidebar() {
    sidebarVisible.value = !sidebarVisible.value
  }

  function setPageTitle(title: string) {
    pageTitle.value = title
    document.title = `${title} - Aero Agripac`
  }

  function setBreadcrumbs(items: { label: string; to?: string }[]) {
    breadcrumbs.value = items
  }

  return {
    sidebarVisible,
    pageTitle,
    breadcrumbs,
    toggleSidebar,
    setPageTitle,
    setBreadcrumbs,
  }
})
```

#### 4. Vue Router Setup

**Create `src/router/index.ts`:**
```typescript
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/',
      redirect: '/dashboard',
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/dashboard/DashboardView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/schedules',
      name: 'schedules',
      component: () => import('@/views/schedules/SchedulesListView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/schedules/weekly',
      name: 'schedules-weekly',
      component: () => import('@/views/schedules/WeeklyScheduleView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/documents',
      name: 'documents',
      component: () => import('@/views/documents/DocumentsView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/pilots',
      name: 'pilots',
      component: () => import('@/views/pilots/PilotsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/aircraft',
      name: 'aircraft',
      component: () => import('@/views/aircraft/AircraftView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next('/login')
  }

  // Check if route requires admin role
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next('/') // Redirect to home if not admin
  }

  // If going to login and already authenticated, redirect to dashboard
  if (to.path === '/login' && authStore.isAuthenticated) {
    return next('/dashboard')
  }

  // Load user if authenticated but user data not loaded
  if (authStore.token && !authStore.user) {
    await authStore.checkAuth()
  }

  next()
})

export default router
```

#### 5. Main Application Entry

**Create `src/main.ts`:**
```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

import App from './App.vue'
import router from './router'

import './assets/main.css'
import 'primeicons/primeicons.css'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)

app.use(router)

app.use(VueQueryPlugin, {
  queryClientConfig: {
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: 1,
        staleTime: 5 * 60 * 1000, // 5 minutes
      },
    },
  },
})

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      prefix: 'p',
      darkModeSelector: 'system',
      cssLayer: false,
    },
  },
})

app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')
```

**Create `src/App.vue`:**
```vue
<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

onMounted(async () => {
  await authStore.checkAuth()
})
</script>
```

### Phase 2: Core Components (Priority: HIGH)

Due to space constraints, I'll provide abbreviated examples. Full implementations should follow Vue 3 Composition API patterns with TypeScript.

#### Layout Components

**Create `src/components/layout/DashboardLayout.vue`:**
- Sidebar with navigation menu
- Top navbar with user info and logout
- Main content area with router-view
- Use PrimeVue Menu/Menubar components

**Create `src/components/layout/Sidebar.vue`:**
- Menu items: Dashboard, Schedules, Documents, Pilots, Aircraft
- Active route highlighting
- Collapsible on mobile

### Phase 3: Views (Priority: HIGH)

#### LoginView.vue
- VeeValidate form with email/password
- Submit to auth API
- Redirect to dashboard on success
- Show error messages using PrimeVue Toast

#### DashboardView.vue
- Use composables to fetch dashboard data
- StatisticsCard components for key metrics
- DocumentStatusOverview component for alerts
- WeeklySummary component

#### WeeklyScheduleView.vue
- Week navigation (prev/next buttons)
- PrimeVue DataTable showing schedules
- Color-coded validation status
- Click to edit functionality
- Create schedule button

### Phase 4: TanStack Query Composables

**Create `src/composables/useSchedules.ts`:**
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import type { Ref } from 'vue'

export function useWeeklySchedules(year: Ref<number>, week: Ref<number>) {
  return useQuery({
    queryKey: ['schedules', 'weekly', year, week],
    queryFn: async () => {
      const response = await schedulesApi.getWeekly(year.value, week.value)
      return response.data
    },
  })
}

export function useCreateSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: schedulesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] })
    },
  })
}

// Similar for other operations
```

## Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run build
```

## Environment Variables

Create `.env` file:
```
VITE_API_BASE_URL=http://localhost:8000/api
```

## Next Implementation Steps

1. ✅ Complete API client setup
2. ✅ Complete Pinia stores
3. ✅ Complete Vue Router with guards
4. ✅ Create main.ts and App.vue
5. Create layout components (Sidebar, Navbar, DashboardLayout)
6. Create LoginView
7. Create DashboardView with sub-components
8. Create WeeklyScheduleView
9. Create ScheduleFormDialog
10. Create DocumentsView with tables
11. Create all composables
12. Test integration

## Key Implementation Notes

1. **TypeScript**: All files use strict TypeScript
2. **Composition API**: Use `<script setup>` syntax
3. **PrimeVue**: Use for all UI components
4. **TanStack Query**: Use for all data fetching
5. **VeeValidate + Zod**: Use for all forms
6. **Error Handling**: Use Toast for notifications
7. **Loading States**: Show ProgressSpinner during async operations
8. **Confirmation Dialogs**: Use for destructive actions

## Testing Checklist

- [ ] Login flow works
- [ ] Dashboard loads statistics
- [ ] Weekly schedule view displays correctly
- [ ] Create schedule form validates in real-time
- [ ] Document verification shows expired/expiring items
- [ ] Tables are sortable and filterable
- [ ] Role-based access control works
- [ ] Logout clears token and redirects

## Documentation Reference

See FLIGHT_SCHEDULE_BACKEND.md for complete API documentation and endpoint details.

---

**Status**: Core infrastructure complete. UI components and views need implementation following the patterns established above.
