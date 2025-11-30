<template>
  <section class="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-center">
    <div class="order-2 md:order-1">
      <h1 class="text-3xl md:text-4xl font-bold text-brand-primary mb-3">Criar conta</h1>
      <p class="text-gray-600 mb-6">
        Registros de novos usuarios.
      </p>
    </div>

    <div class="card p-6 order-1 md:order-2">
      <h2 class="text-xl font-semibold mb-4">Novo usuário</h2>
      <form @submit.prevent="submit">
        <div class="space-y-3">
          <label class="label">E-mail (username)</label>
          <input v-model="form.email" type="email" placeholder="usuario@exemplo.com" class="input" required>

          <label class="label">Senha</label>
          <input v-model="form.password" type="password" placeholder="Senha" class="input" required>

          <label class="label">Grupo</label>
          <select v-model="form.grupo" class="input">
            <option value="USUARIO">USUARIO</option>
            <option value="COMERCIAL">COMERCIAL</option>
            <option value="ENGENHARIA">ENGENHARIA</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <button class="btn btn-primary w-full" :disabled="users.loading">
            {{ users.loading ? 'Criando...' : 'Criar usuário' }}
          </button>
        </div>
      </form>

      <p v-if="users.error" class="mt-3 text-red-600 text-sm">{{ users.error }}</p>

      <p class="mt-4 text-sm text-gray-600">
        Para ver e editar todos os usuários, acesse
        <RouterLink to="/admin/users" class="text-brand-primary underline">Admin / Usuários</RouterLink>.
      </p>
    </div>
  </section>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUsersStore } from '../stores/users'
import { useAuthStore } from '../stores/auth'
import { isUserAdmin, isComercial } from '../utils/role'

const users = useUsersStore()
const auth = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  password: '',
  grupo: 'USUARIO',
})

const canCreate = computed(() => {
  const u = auth.user
  return isUserAdmin(u) || isComercial(u)
})

async function submit() {
  if (!canCreate.value) {
    alert('Apenas Admin e Comercial podem criar usuários.')
    return
  }
  try {
    await users.createUser(form)
    form.email = ''
    form.password = ''
    form.grupo = 'USUARIO'
    router.push('/admin/users')
  } catch (error) {
    console.error(error)
  }
}
</script>
