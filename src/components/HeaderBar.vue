<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { isUserAdmin, isComercial, isEngenharia } from '../utils/role'
import { storeToRefs } from 'pinia'

const auth = useAuthStore()
const { user } = storeToRefs(auth)

const isAdmin = computed(() => isUserAdmin(user.value))
const isComercialUser = computed(() => isComercial(user.value))
const isEngenhariaUser = computed(() => isEngenharia(user.value))

// Pode acessar o painel Admin (/admin/users):
// - ADMIN
// - COMERCIAL
// - qualquer grupo com permissão extra ADMIN_PANEL
const canAccessAdminPanel = computed(() => auth.canAccessAdminPanel)

// Pode acessar a tela de registro de usuários (/admin/register):
// apenas ADMIN e COMERCIAL (não basta ter ADMIN_PANEL)
const canAccessRegister = computed(() => isAdmin.value || isComercialUser.value)

// (mantido caso queira usar no futuro para liberar botões de CRUD de produtos)
const canManageProducts = computed(() => isAdmin.value || isEngenhariaUser.value)

const logo = new URL('../assets/download.png', import.meta.url).href
</script>

<template>
  <header class="sticky top-0 z-40 backdrop-blur bg-white/80 border-b border-gray-100">
    <div class="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-3">
          <img :src="logo" alt="Logo" class="h-16 w-auto object-contain" />
        </div>
      </div>

      <nav class="hidden md:flex items-center gap-2">
        <RouterLink to="/dashboard" class="btn btn-outline">Dashboard</RouterLink>
        <RouterLink to="/products" class="btn btn-outline">Produtos</RouterLink>
        <RouterLink
          v-if="canAccessAdminPanel"
          to="/admin/users"
          class="btn btn-outline"
        >
          Admin
        </RouterLink>
        <RouterLink
          v-if="canAccessRegister"
          to="/admin/register"
          class="btn btn-outline"
        >
          Registro
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <template v-if="auth.isAuthenticated">
          <span class="hidden sm:block text-sm text-gray-600">
            Olá, <b>{{ (user && user.username) || 'usuário' }}</b>
          </span>
          <button
            class="btn btn-primary"
            @click="auth.logout(); $router.push('/login')"
          >
            Sair
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-primary">Entrar</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>
