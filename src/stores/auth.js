import { defineStore } from 'pinia'
import api from '../services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,

    // grupo vindo do /auth/me (ADMIN, COMERCIAL, ENGENHARIA, USUARIO, etc.)
    userGrupo: (state) => state.user?.grupo || null,

    // lista de permissões efetivas (grupo + extras) retornadas pelo /auth/me
    userPermissoes: (state) =>
      Array.isArray(state.user?.permissoes) ? state.user.permissoes : [],

    // helper para verificar uma permissão específica, ex.: hasPermission('ADMIN_PANEL')
    hasPermission() {
      return (code) => this.userPermissoes.includes(code)
    },

    // pode acessar painel admin:
    // - ADMIN
    // - COMERCIAL
    // - qualquer grupo com permissão extra ADMIN_PANEL
    canAccessAdminPanel() {
      const grupo = this.userGrupo
      return (
        grupo === 'ADMIN' ||
        grupo === 'COMERCIAL' ||
        this.hasPermission('ADMIN_PANEL')
      )
    },
  },

  actions: {
    async login({ email, password }) {
      this.loading = true
      this.error = null

      try {
        const res = await api.post('/auth/login', {
          username: email,
          password,
        })

        const token = res.data?.token
        if (!token) throw new Error('Token não retornado pela API.')

        this.token = token
        localStorage.setItem('token', token)

        await this.fetchMe()
      } catch (e) {
        this.token = null
        localStorage.removeItem('token')
        this.error =
          e.response?.data?.message ||
          e.response?.data?.error ||
          e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchMe() {
      if (!this.token) {
        this.user = null
        return
      }

      this.loading = true
      this.error = null

      try {
        const res = await api.get('/auth/me')
        this.user = res.data
      } catch (e) {
        this.user = null
        this.token = null
        localStorage.removeItem('token')
        this.error = e.response?.data?.message || e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async checkAuthOnStart() {
      if (!this.token || this.user) return
      try {
        await this.fetchMe()
      } catch {
        // silencioso
      }
    },

    async register() {
      throw new Error(
        'Registro direto desabilitado. Use a tela Admin / Usuários para criar contas.'
      )
    },

    logout() {
      this.user = null
      this.token = null
      this.error = null
      localStorage.removeItem('token')
    },
  },
})
