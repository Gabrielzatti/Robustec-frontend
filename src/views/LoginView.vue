<template>
  <section class="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-center">
    <div>
      <h1 class="text-3xl md:text-4xl font-bold text-brand-primary mb-3">Bem-vindo à Robustec</h1>
      <p class="text-gray-600 mb-6">Acesse sua conta para gerenciar produtos e acompanhar o painel.</p>
    </div>
    <div class="card p-6">
      <h2 class="text-xl font-semibold mb-4">Entrar</h2>

      <form @submit.prevent="submit">
        <div class="space-y-3">
          <input v-model="form.email" type="email" placeholder="E-mail" class="input" />
          <input v-model="form.password" type="password" placeholder="Senha" class="input" />
          <button class="btn btn-primary w-full" :disabled="auth.loading">
            {{ auth.loading ? 'Entrando...' : 'Entrar' }}
          </button>
        </div>
      </form>

      <p v-if="auth.error" class="mt-3 text-red-600 text-sm">{{ auth.error }}</p>
    </div>
  </section>
</template>

<script setup>
import api from '../services/api'
import { reactive } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  password: ''
})

async function submit() {
  try {
    await auth.login(form)
    router.push('/dashboard')
  } catch {
  }
}
</script>
