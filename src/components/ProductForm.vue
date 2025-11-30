<template>
  <form @submit.prevent="submit" class="card p-4 grid md:grid-cols-4 gap-4">
    <div class="md:col-span-2">
      <label class="label">Foto do produto</label>
      <input
        @change="onFile"
        type="file"
        accept="image/*"
        class="input cursor-pointer file:mr-4 file:rounded-xl file:border-0 file:bg-brand-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-primary/90"
      />
      <p class="mt-1 text-xs text-gray-500">
        Formatos recomendados: JPG ou PNG, até 5MB.
      </p>
      <div v-if="form.imageData" class="mt-3">
        <img
          :src="form.imageData"
          alt="Pré-visualização do produto"
          class="h-24 w-24 rounded-xl border border-gray-200 object-cover shadow-soft"
        />
      </div>
    </div>

    <div class="md:col-span-2">
      <label class="label">Código *</label>
      <input
        v-model="form.codigo"
        class="input"
        placeholder="Ex.: RB-1000"
        required
      />
    </div>

    <div>
      <label class="label">Capacidade estática (kg)</label>
      <input
        v-model.number="form.capacidade_estatica_kg"
        class="input"
        type="number"
        step="0.01"
        min="0"
      />
    </div>

    <div>
      <label class="label">Capacidade de trabalho (kg)</label>
      <input
        v-model.number="form.capacidade_trabalho_kg"
        class="input"
        type="number"
        step="0.01"
        min="0"
      />
    </div>

    <div>
      <label class="label">Redução</label>
      <input v-model="form.reducao" class="input" />
    </div>

    <div>
      <label class="label">Tipo de acionamento</label>
      <input v-model="form.tipo_acionamento" class="input" />
    </div>

    <div>
      <label class="label">Bucha fixação (altura)</label>
      <input
        v-model.number="form.bucha_fixacao_altura"
        class="input"
        type="number"
        step="0.01"
        min="0"
      />
    </div>

    <div>
      <label class="label">Curso (mm)</label>
      <input
        v-model.number="form.curso_mm"
        class="input"
        type="number"
        step="0.01"
        min="0"
      />
    </div>

    <div>
      <label class="label">Dim. tipo bucha</label>
      <input v-model="form.dim_tipo_bucha" class="input" />
    </div>

    <div>
      <label class="label">Dim. externo</label>
      <input v-model="form.dim_externo" class="input" />
    </div>

    <div>
      <label class="label">Dim. interno</label>
      <input v-model="form.dim_interno" class="input" />
    </div>

    <div>
      <label class="label">Dim. comprimento</label>
      <input
        v-model.number="form.dim_comprimento"
        class="input"
        type="number"
        step="0.01"
        min="0"
      />
    </div>

    <div>
      <label class="label">Bucha avulsa</label>
      <input v-model="form.bucha_avulsa" class="input" />
    </div>

    <div>
      <label class="label">Base modelo</label>
      <input v-model="form.base_modelo" class="input" />
    </div>

    <div class="md:col-span-4">
      <button class="btn btn-primary w-full">Cadastrar</button>
    </div>
  </form>
</template>

<script setup>
import { reactive } from 'vue'

const emit = defineEmits(['create'])

const form = reactive({
  imageData: '',
  codigo: '',
  capacidade_estatica_kg: null,
  capacidade_trabalho_kg: null,
  reducao: '',
  tipo_acionamento: '',
  bucha_fixacao_altura: null,
  curso_mm: null,
  dim_tipo_bucha: '',
  dim_externo: '',
  dim_interno: '',
  dim_comprimento: null,
  bucha_avulsa: '',
  base_modelo: '',
})

function onFile(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    form.imageData = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

function resetForm() {
  Object.keys(form).forEach((k) => {
    if (k === 'imageData') {
      form[k] = ''
    } else if (typeof form[k] === 'number' || form[k] === null) {
      form[k] = null
    } else {
      form[k] = ''
    }
  })
}

function submit() {
  if (!form.codigo) return
  emit('create', { ...form })
  resetForm()
}
</script>