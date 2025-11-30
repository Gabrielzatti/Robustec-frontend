import { defineStore } from 'pinia'
import api from '../services/api'

function mapFormToApi(p) {
  return {
    codigo: p.codigo,
    capacidadeEstaticaKg: p.capacidade_estatica_kg,
    capacidadeTrabalhoKg: p.capacidade_trabalho_kg,
    reducao: p.reducao,
    tipoAcionamento: p.tipo_acionamento,
    buchaFixacaoAltura: p.bucha_fixacao_altura,
    cursoMm: p.curso_mm,
    dimTipoBucha: p.dim_tipo_bucha,
    dimExterno: p.dim_externo,
    dimInterno: p.dim_interno,
    dimComprimento: p.dim_comprimento,
    buchaAvulsa: p.bucha_avulsa,
    baseModelo: p.base_modelo,
    imageData: p.imageData,
  }
}

function mapApiToUi(p) {
  const ui = {
    ...p,
    capacidade_estatica_kg: p.capacidadeEstaticaKg ?? null,
    capacidade_trabalho_kg: p.capacidadeTrabalhoKg ?? null,
    tipo_acionamento: p.tipoAcionamento ?? '',
    bucha_fixacao_altura: p.buchaFixacaoAltura ?? null,
    curso_mm: p.cursoMm ?? null,
    dim_tipo_bucha: p.dimTipoBucha ?? '',
    dim_externo: p.dimExterno ?? '',
    dim_interno: p.dimInterno ?? '',
    dim_comprimento: p.dimComprimento ?? null,
    bucha_avulsa: p.buchaAvulsa ?? '',
    base_modelo: p.baseModelo ?? '',
  }

  // campo usado apenas no front para exibir a foto do produto
  // se a API um dia devolver imageData, ele será reaproveitado aqui.
  ui.imageData = p.imageData ?? ui.imageData ?? null

  return ui
}

export const useProductsStore = defineStore('products', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        const res = await api.get('/api/products')
        this.items = Array.isArray(res.data)
          ? res.data.map(mapApiToUi)
          : []
      } catch (e) {
        this.error = e.response?.data?.message || e.message
      } finally {
        this.loading = false
      }
    },

    async createOne(formPayload) {
      this.loading = true
      this.error = null
      try {
        const payload = mapFormToApi(formPayload)
        const res = await api.post('/api/products', payload)
        const created = mapApiToUi(res.data)

        // mantém no front a imagem escolhida no momento do cadastro
        if (formPayload.imageData) {
          created.imageData = formPayload.imageData
        }

        this.items.unshift(created)
        return created
      } catch (e) {
        this.error = e.response?.data?.message || e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    // >>> NOVO MÉTODO USADO PELO BOTÃO "SALVAR ALTERAÇÕES" <<<
    async updateOne(id, formPayload) {
      this.loading = true
      this.error = null
      try {
        const payload = mapFormToApi(formPayload)
        const res = await api.put(`/api/products/${id}`, payload)
        const updated = mapApiToUi(res.data)

        // se o usuário trocou a imagem no front, mantemos ela aqui
        if (formPayload.imageData) {
          updated.imageData = formPayload.imageData
        }

        const idx = this.items.findIndex((p) => p.id === id)
        if (idx !== -1) {
          this.items[idx] = updated
        }

        return updated
      } catch (e) {
        this.error = e.response?.data?.message || e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async deleteOne(id) {
      this.loading = true
      this.error = null
      try {
        await api.delete(`/api/products/${id}`)
        this.items = this.items.filter((p) => p.id !== id)
      } catch (e) {
        this.error = e.response?.data?.message || e.message
        throw e
      } finally {
        this.loading = false
      }
    },
  },
})
