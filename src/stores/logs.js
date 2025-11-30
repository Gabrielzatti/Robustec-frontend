import { defineStore } from 'pinia'
import api from '../services/api'

export const useLogsStore = defineStore('logs', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll(limit = 100) {
      this.loading = true
      this.error = null
      try {
        const res = await api.get('/admin/logs', {
          params: { limit },
        })
        this.items = Array.isArray(res.data) ? res.data : []
      } catch (e) {
        this.error =
          e.response?.data?.message ||
          e.response?.data?.error ||
          e.message
        throw e
      } finally {
        this.loading = false
      }
    },
  },
})
