import { defineStore } from 'pinia'
import api from '../services/api'

export const useUsersStore = defineStore('users', {
  state: () => ({
    list: [],
    loading: false,
    error: null,
  }),

  actions: {
    setList(users) {
      this.list = Array.isArray(users) ? users : []
    },

    clearError() {
      this.error = null
    },

    handleError(e) {
      const status = e.response?.status
      if (status === 403) {
        this.error =
          e.response?.data?.message ||
          'Você não tem permissão para realizar esta ação (erro 403 da API).'
      } else {
        this.error =
          e.response?.data?.message ||
          e.response?.data?.error ||
          e.message
      }
    },

    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        const res = await api.get('/admin/users')
        this.setList(res.data)
      } catch (e) {
        this.handleError(e)
        throw e
      } finally {
        this.loading = false
      }
    },

    // usado na tela de registro
    async createUser({ email, password, grupo }) {
      this.loading = true
      this.error = null
      try {
        const res = await api.post('/admin/users', {
          username: email,
          password,
          grupoRolename: grupo,
          permissoesExtrasCodes: [],
        })
        const created = res.data
        this.list.push(created)
        return created
      } catch (e) {
        this.handleError(e)
        throw e
      } finally {
        this.loading = false
      }
    },

    async changeGroup(userId, novoGrupo) {
      this.loading = true
      this.error = null
      try {
        const res = await api.patch(`/admin/users/${userId}/grupo`, {
          grupoRolename: novoGrupo,
        })
        const updated = res.data
        this.list = this.list.map((u) => (u.id === userId ? updated : u))
        return updated
      } catch (e) {
        this.handleError(e)
        throw e
      } finally {
        this.loading = false
      }
    },

    async updatePermissions(userId, novaListaPerms) {
      this.loading = true
      this.error = null
      try {
        const current = this.list.find((u) => u.id === userId)
        const atuais = Array.isArray(current?.permissoesExtras)
          ? current.permissoesExtras
          : []
        const nova = Array.isArray(novaListaPerms) ? novaListaPerms : []

        const adicionar = nova.filter((p) => !atuais.includes(p))
        const remover = atuais.filter((p) => !nova.includes(p))

        const res = await api.patch(`/admin/users/${userId}/permissoes`, {
          adicionar,
          remover,
        })
        const updated = res.data
        this.list = this.list.map((u) => (u.id === userId ? updated : u))
        return updated
      } catch (e) {
        this.handleError(e)
        throw e
      } finally {
        this.loading = false
      }
    },

    async updateEmail(userId, novoEmail) {
      this.loading = true
      this.error = null
      try {
        const res = await api.patch(`/admin/users/${userId}/username`, {
          username: novoEmail,
        })
        const updated = res.data
        this.list = this.list.map((u) => (u.id === userId ? updated : u))
        return updated
      } catch (e) {
        this.handleError(e)
        throw e
      } finally {
        this.loading = false
      }
    },

    async deleteUser(userId) {
      this.loading = true
      this.error = null
      try {
        await api.delete(`/admin/users/${userId}`)
        this.list = this.list.filter((u) => u.id !== userId)
      } catch (e) {
        this.handleError(e)
        throw e
      } finally {
        this.loading = false
      }
    },
  },
})
