<template>
  <section class="max-w-6xl mx-auto px-4 py-10">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl md:text-3xl font-bold text-brand-primary">Dashboard</h1>
      </div>
      <div class="flex gap-2">
        <RouterLink to="/products" class="btn btn-primary">
          {{ canManageProducts ? 'Gerenciar Produtos' : 'Ver Produtos' }}
        </RouterLink>
        <RouterLink
          v-if="canAccessAdminUsers"
          to="/admin/users"
          class="btn btn-outline"
        >
          Admin / Usuários
        </RouterLink>
      </div>
    </div>

    <div class="card p-6">
      <p class="text-gray-500 text-sm">Permissão</p>
      <p class="text-base font-semibold">{{ permissionLabel }}</p>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { isUserAdmin, isComercial, isEngenharia } from '../utils/role'

const auth = useAuthStore()

const isAdmin = computed(() => isUserAdmin(auth.user))
const isComercialUser = computed(() => isComercial(auth.user))
const isEngenhariaUser = computed(() => isEngenharia(auth.user))

const permissionLabel = computed(() => {
  if (isAdmin.value) return 'Administrador'
  if (isComercialUser.value) return 'Comercial'
  if (isEngenhariaUser.value) return 'Engenharia'
  return 'Usuário'
})

const canAccessAdminUsers = computed(() => isAdmin.value || isComercialUser.value)
const canManageProducts = computed(() => isAdmin.value || isEngenhariaUser.value)
</script>
