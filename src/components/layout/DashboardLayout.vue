<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Top Navbar -->
    <div class="bg-white border-b border-slate-200">
      <div class="flex items-center justify-between px-6 py-4">
        <div class="flex items-center gap-4">
          <Button
            icon="pi pi-bars"
            text
            rounded
            @click="uiStore.toggleSidebar()"
            class="lg:hidden text-slate-600"
          />
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <i class="pi pi-send text-white text-xl"></i>
            </div>
            <div>
              <h1 class="text-xl font-bold text-slate-800">Aero Agripac</h1>
              <p class="text-xs text-slate-500">Gestión de Vuelos</p>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="text-right hidden md:block">
            <p class="text-sm font-semibold text-slate-800">{{ authStore.user?.name }}</p>
            <p class="text-xs text-slate-500 capitalize">{{ authStore.user?.role }}</p>
          </div>
          <Button
            icon="pi pi-sign-out"
            label="Cerrar Sesión"
            severity="secondary"
            outlined
            rounded
            @click="handleLogout"
            class="text-slate-600 border-slate-300 hover:bg-slate-50"
          />
        </div>
      </div>
    </div>

    <div class="flex">
      <!-- Sidebar -->
      <aside
        v-show="uiStore.sidebarVisible"
        class="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-73px)]"
      >
        <nav class="p-3">
          <ul class="space-y-1">
            <li>
              <router-link
                to="/dashboard"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/dashboard' }"
              >
                <i class="pi pi-home text-lg"></i>
                <span>Inicio</span>
              </router-link>
            </li>
            <li v-if="authStore.isJefePista || authStore.isAdmin">
              <router-link
                to="/asignar-vuelos"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/asignar-vuelos' }"
              >
                <i class="pi pi-pencil text-lg"></i>
                <span>Asignar Vuelos</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin || authStore.isJefePlataforma">
              <router-link
                to="/schedules/weekly"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path.startsWith('/schedules') }"
              >
                <i class="pi pi-calendar text-lg"></i>
                <span>Horarios</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin || authStore.isJefePlataforma">
              <router-link
                to="/bitacora"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/bitacora' }"
              >
                <i class="pi pi-book text-lg"></i>
                <span>Bitácora</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin || authStore.isJefePlataforma || authStore.isJefePista">
              <router-link
                to="/fuel-controls"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path.startsWith('/fuel-controls') }"
              >
                <i class="pi pi-gauge text-lg"></i>
                <span>Combustible</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin || authStore.isJefePlataforma">
              <router-link
                to="/reports"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path.startsWith('/reports') }"
              >
                <i class="pi pi-chart-bar text-lg"></i>
                <span>Reportes</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin || authStore.isJefePlataforma">
              <router-link
                to="/novedades"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path.startsWith('/novedades') }"
              >
                <i class="pi pi-exclamation-circle text-lg"></i>
                <span>Novedades</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin || authStore.isJefePlataforma || authStore.isJefePista">
              <router-link
                to="/fumigation-orders"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path.startsWith('/fumigation-orders') }"
              >
                <i class="pi pi-clipboard text-lg"></i>
                <span>Órdenes de fumigación</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin" class="mt-4 pt-4 border-t border-slate-100 px-3 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Gestión de Base
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/pilots"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/pilots' }"
              >
                <i class="pi pi-users text-lg"></i>
                <span>Pilotos</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/mecanicos"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/mecanicos' }"
              >
                <i class="pi pi-wrench text-lg"></i>
                <span>Mecánicos</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/aircraft"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/aircraft' }"
              >
                <i class="pi pi-send text-lg"></i>
                <span>Aeronaves</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/novedad-tipos"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/novedad-tipos' }"
              >
                <i class="pi pi-tags text-lg"></i>
                <span>Config. Novedades</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/documents"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/documents' }"
              >
                <i class="pi pi-file text-lg"></i>
                <span>Documentos</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/clientes"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/clientes' }"
              >
                <i class="pi pi-building text-lg"></i>
                <span>Clientes</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/pistas"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/pistas' }"
              >
                <i class="pi pi-map-marker text-lg"></i>
                <span>Pistas</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/fincas"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/fincas' }"
              >
                <i class="pi pi-map text-lg"></i>
                <span>Fincas</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/finca-sectors"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/finca-sectors' }"
              >
                <i class="pi pi-th-large text-lg"></i>
                <span>Sectores</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/zonas"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/zonas' }"
              >
                <i class="pi pi-globe text-lg"></i>
                <span>Zonas</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/products"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/products' }"
              >
                <i class="pi pi-box text-lg"></i>
                <span>Productos</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/jefes-plataforma"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/jefes-plataforma' }"
              >
                <i class="pi pi-users text-lg"></i>
                <span>Jefes de Plataforma</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/jefes-pista"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/jefes-pista' }"
              >
                <i class="pi pi-users text-lg"></i>
                <span>Jefes de Pista</span>
              </router-link>
            </li>
            <li v-if="authStore.isAdmin">
              <router-link
                to="/settings"
                class="nav-link"
                :class="{ 'nav-link-active': $route.path === '/settings' }"
              >
                <i class="pi pi-cog text-lg"></i>
                <span>Configuración</span>
              </router-link>
            </li>
          </ul>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 overflow-x-hidden bg-slate-50">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import Button from 'primevue/button'

const router = useRouter()
const authStore = useAuthStore()
const uiStore = useUIStore()

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>
