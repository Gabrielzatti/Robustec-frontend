<template>
  <div class="card p-4 flex flex-col gap-4">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-[11px] uppercase tracking-wide text-gray-400">Código</p>
        <h3 class="font-semibold text-lg text-gray-900">{{ product.codigo }}</h3>
        <p class="text-xs text-gray-500">
          Redução:
          <span class="font-medium text-gray-700">{{ product.reducao || '-' }}</span>
        </p>
      </div>

      <div v-if="canManage" class="flex flex-col items-end gap-2">
        <button
          type="button"
          class="px-3 py-1.5 rounded-full text-xs font-medium border border-brand-primary text-brand-primary bg-white hover:bg-brand-primary/5"
          @click="$emit('edit', product)"
        >
          Editar
        </button>
        <button
          type="button"
          class="px-3 py-1.5 rounded-full text-xs font-medium border border-red-500 text-red-600 bg-white hover:bg-red-50"
          @click="$emit('remove', product.id)"
        >
          Excluir
        </button>
      </div>
    </div>

    <div
      v-if="imageSrc"
      class="rounded-2xl border border-gray-100 overflow-hidden bg-gray-50"
    >
      <img
        :src="imageSrc"
        alt="Foto do produto"
        class="w-full h-40 object-contain bg-white"
      />
    </div>

    <div class="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-700">
      <div>Cap. estática (kg): <b>{{ product.capacidade_estatica_kg ?? '-' }}</b></div>
      <div>Cap. trabalho (kg): <b>{{ product.capacidade_trabalho_kg ?? '-' }}</b></div>
      <div>Tipo acionamento: <b>{{ product.tipo_acionamento || '-' }}</b></div>
      <div>Curso (mm): <b>{{ product.curso_mm ?? '-' }}</b></div>
      <div>Dim. tipo bucha: <b>{{ product.dim_tipo_bucha || '-' }}</b></div>
      <div>Dim. externo: <b>{{ product.dim_externo || '-' }}</b></div>
      <div>Dim. interno: <b>{{ product.dim_interno || '-' }}</b></div>
      <div>Dim. comprimento: <b>{{ product.dim_comprimento ?? '-' }}</b></div>
      <div>Bucha fix./altura: <b>{{ product.bucha_fixacao_altura ?? '-' }}</b></div>
      <div>Bucha avulsa: <b>{{ product.bucha_avulsa || '-' }}</b></div>
      <div>Base modelo: <b>{{ product.base_modelo || '-' }}</b></div>
    </div>

    <div class="pt-3 mt-1 border-t border-gray-100 flex items-center justify-between">
      <p class="text-[11px] text-gray-400">
        ID:
        <span class="font-mono">{{ product.id }}</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  product: { type: Object, required: true },
  canManage: { type: Boolean, default: false },
})

const imageSrc = computed(() => props.product.imageData || props.product.imageUrl || '')
</script>
