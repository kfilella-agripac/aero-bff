<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-slate-100">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-center">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-white rounded-xl mb-4 shadow-lg">
            <i class="pi pi-send text-blue-600 text-3xl"></i>
          </div>
          <h1 class="text-3xl font-bold text-white mb-1">Aero Agripac</h1>
          <p class="text-blue-100">Sistema de Programación de Vuelos</p>
        </div>

        <!-- Form -->
        <div class="p-8">
          <form @submit.prevent="handleLogin" class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-semibold text-slate-700 mb-2">Correo Electrónico</label>
              <InputText
                id="email"
                v-model="email"
                type="email"
                placeholder="admin@ejemplo.com"
                class="w-full"
                :invalid="!!authStore.error"
                required
              />
            </div>

            <div>
              <label for="password" class="block text-sm font-semibold text-slate-700 mb-2">Contraseña</label>
              <Password
                id="password"
                v-model="password"
                placeholder="Ingrese su contraseña"
                :feedback="false"
                toggleMask
                class="w-full"
                :invalid="!!authStore.error"
                :inputClass="'w-full'"
                required
              />
            </div>

            <Message v-if="authStore.error" severity="error" :closable="false" class="mb-4">
              {{ authStore.error }}
            </Message>

            <Button
              type="submit"
              label="Iniciar Sesión"
              icon="pi pi-sign-in"
              class="w-full bg-blue-600 hover:bg-blue-700 border-blue-600 py-3 text-lg font-semibold"
              :loading="authStore.loading"
            />
          </form>

          <div class="mt-6 text-center text-sm text-slate-500">
            <p>Acceso seguro solo para personal autorizado</p>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="text-center mt-6 text-sm text-slate-600">
        <p>© 2026 Aero Agripac. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')

async function handleLogin() {
  const success = await authStore.login({
    email: email.value,
    password: password.value,
  })

  if (success) {
    router.push('/dashboard')
  }
}
</script>
