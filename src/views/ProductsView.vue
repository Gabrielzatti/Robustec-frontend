<template>
  <section class="max-w-6xl mx-auto px-4 py-10">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl md:text-3xl font-bold text-brand-primary">Produtos</h1>
      </div>
    </div>

    <!-- FORM DE CADASTRO -->
    <ProductForm
      v-if="canManageProducts"
      @create="create"
      class="mb-6"
    />

    <!-- BLOCO DE FILTRO (igual ao print) -->
    <div class="card mb-6 p-4 md:p-5 flex flex-col gap-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 text-brand-accent text-[11px] font-semibold uppercase tracking-wide"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
              />
            </svg>
            FILTRO DE PRODUTOS
          </div>
          <p class="mt-2 text-xs text-gray-500 max-w-md">
            Selecione um campo e digite o valor para encontrar rapidamente o produto desejado.
          </p>
        </div>
        <p class="text-[11px] text-gray-400">
          Exibindo
          <span class="font-semibold text-brand-primary">{{ filteredItems.length }}</span>
          de
          <span class="font-semibold">{{ products.items.length }}</span>
          produtos
        </p>
      </div>

      <div class="grid md:grid-cols-[1.2fr_2fr_auto] gap-3 md:items-end">
        <!-- Seletor de campo -->
        <div class="flex-1 min-w-[200px]">
          <label class="label text-xs">Filtrar por</label>
          <div class="relative">
            <select
              v-model="selectedField"
              class="input text-sm pr-9 appearance-none"
            >
              <option
                v-for="opt in filterOptions"
                :key="opt.key"
                :value="opt.key"
              >
                {{ opt.label }}
              </option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4 text-gray-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.084l3.71-3.854a.75.75 0 1 1 1.08 1.04l-4.25 4.417a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>

        <!-- Campo de texto -->
        <div class="flex-[2] min-w-[220px]">
          <label class="label text-xs">Valor da busca</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-2.5 text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
                />
              </svg>
            </span>
            <input
              v-model="searchTerm"
              type="text"
              :placeholder="activeOption.placeholder"
              class="input text-sm pl-9"
            />
          </div>
        </div>

        <!-- Botão limpar -->
        <div class="flex md:flex-col gap-2 justify-end">
          <button
            type="button"
            class="btn btn-outline text-xs px-4"
            @click="clearFilter"
          >
            Limpar
          </button>
        </div>
      </div>
    </div>
    <!-- FIM BLOCO DE FILTRO -->

    <!-- LISTA DE PRODUTOS -->
    <div v-if="products.loading" class="flex justify-center py-10">
      <p class="text-sm text-gray-500">Carregando produtos...</p>
    </div>

    <div
      v-else-if="!filteredItems.length && !products.loading"
      class="border border-dashed border-gray-300 rounded-xl py-10 px-4 text-center text-sm text-gray-500"
    >
      Nenhum produto encontrado com o filtro atual.
    </div>

    <div
      v-else
      class="grid md:grid-cols-2 lg:grid-cols-2 gap-4"
    >
      <ProductCard
        v-for="p in filteredItems"
        :key="p.id"
        :product="p"
        :can-manage="canManageProducts"
        @remove="remove"
        @edit="openEdit"
      />
    </div>

    <p v-if="products.error" class="mt-4 text-red-600 text-sm">
      {{ products.error }}
    </p>

    <!-- MODAL DE EDIÇÃO (TODOS CAMPOS + FOTO) -->
    <div
      v-if="isEditOpen"
      class="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <div class="bg-white rounded-2xl shadow-soft max-w-5xl w-full mx-4 relative">
        <button
          type="button"
          class="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
          @click="closeEdit"
        >
          <span class="sr-only">Fechar</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div class="p-6 md:p-7 space-y-4">
          <div>
            <h2 class="text-lg font-semibold text-brand-primary mb-1">Editar produto</h2>
            <p class="text-xs text-gray-500">
              Ajuste os campos necessários e clique em <b>Salvar alterações</b>.
            </p>
          </div>

          <!-- imagem + dados -->
          <form @submit.prevent="saveEdit" class="grid md:grid-cols-3 gap-4">
            <!-- COLUNA IMAGEM -->
            <div class="md:col-span-1 space-y-3">
              <label class="label">Foto do produto</label>

              <div
                class="rounded-2xl border border-gray-100 bg-gray-50 overflow-hidden flex items-center justify-center h-40"
              >
                <img
                  v-if="editForm.imageData"
                  :src="editForm.imageData"
                  alt="Foto do produto"
                  class="w-full h-full object-contain bg-white"
                />
                <p v-else class="text-xs text-gray-400">Nenhuma imagem cadastrada</p>
              </div>

              <label
                class="relative inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs md:text-sm font-semibold bg-brand-accent text-white shadow-soft cursor-pointer hover:bg-brand-accent/90"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 16l4-4 4 4m0 0l4-4 4 4M7 20h10"
                  />
                </svg>
                <span>Alterar imagem</span>
                <input
                  type="file"
                  accept="image/*"
                  class="absolute inset-0 opacity-0 cursor-pointer"
                  @change="onEditFile"
                />
              </label>

              <p class="text-[11px] text-gray-400">
                Se não selecionar uma nova imagem, a atual será mantida.
              </p>
            </div>

            <!-- COLUNAS CAMPOS -->
            <div class="md:col-span-2 grid md:grid-cols-2 gap-4">
              <div>
                <label class="label">Código *</label>
                <input v-model="editForm.codigo" class="input" required />
              </div>

              <div>
                <label class="label">Redução</label>
                <input v-model="editForm.reducao" class="input" />
              </div>

              <div>
                <label class="label">Capacidade estática (kg)</label>
                <input
                  v-model.number="editForm.capacidade_estatica_kg"
                  class="input"
                  type="number"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label class="label">Capacidade de trabalho (kg)</label>
                <input
                  v-model.number="editForm.capacidade_trabalho_kg"
                  class="input"
                  type="number"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label class="label">Tipo de acionamento</label>
                <input v-model="editForm.tipo_acionamento" class="input" />
              </div>

              <div>
                <label class="label">Bucha fixação (altura)</label>
                <input
                  v-model.number="editForm.bucha_fixacao_altura"
                  class="input"
                  type="number"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label class="label">Curso (mm)</label>
                <input
                  v-model.number="editForm.curso_mm"
                  class="input"
                  type="number"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label class="label">Dim. tipo bucha</label>
                <input v-model="editForm.dim_tipo_bucha" class="input" />
              </div>

              <div>
                <label class="label">Dim. externo</label>
                <input v-model="editForm.dim_externo" class="input" />
              </div>

              <div>
                <label class="label">Dim. interno</label>
                <input v-model="editForm.dim_interno" class="input" />
              </div>

              <div>
                <label class="label">Dim. comprimento</label>
                <input
                  v-model.number="editForm.dim_comprimento"
                  class="input"
                  type="number"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label class="label">Bucha avulsa</label>
                <input v-model="editForm.bucha_avulsa" class="input" />
              </div>

              <div>
                <label class="label">Base modelo</label>
                <input v-model="editForm.base_modelo" class="input" />
              </div>
            </div>

            <div class="md:col-span-3 flex justify-end gap-3 pt-3 border-t border-gray-100 mt-2">
              <button
                type="button"
                class="btn btn-outline text-sm"
                @click="closeEdit"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="btn btn-primary text-sm px-6"
              >
                Salvar alterações
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    <!-- FIM MODAL EDIÇÃO -->
  </section>
</template>

<script setup>
import { onMounted, computed, ref, reactive } from 'vue'
import { useProductsStore } from '../stores/products'
import { useAuthStore } from '../stores/auth'
import { isUserAdmin, isEngenharia } from '../utils/role'
import ProductCard from '../components/ProductCard.vue'
import ProductForm from '../components/ProductForm.vue'

const products = useProductsStore()
const auth = useAuthStore()

// ------- FILTRO -------
const filterOptions = [
  { key: 'codigo', label: 'Código *', placeholder: 'Ex.: RB-1000' },
  { key: 'capacidade_estatica_kg', label: 'Capacidade estática (kg)', placeholder: 'Ex.: 2000' },
  { key: 'capacidade_trabalho_kg', label: 'Capacidade de trabalho (kg)', placeholder: 'Ex.: 1500' },
  { key: 'reducao', label: 'Redução', placeholder: 'Ex.: 1:4' },
  { key: 'tipo_acionamento', label: 'Tipo de acionamento', placeholder: 'Manual, pneumático...' },
  {
    key: 'bucha_fixacao_altura',
    label: 'Bucha fixação (altura)',
    placeholder: 'Digite a medida da bucha...',
  },
  { key: 'curso_mm', label: 'Curso (mm)', placeholder: 'Ex.: 150' },
  { key: 'dim_tipo_bucha', label: 'Dim. tipo bucha', placeholder: 'Digite o tipo de bucha...' },
  { key: 'dim_externo', label: 'Dim. externo', placeholder: 'Digite a dimensão externa...' },
  { key: 'dim_interno', label: 'Dim. interno', placeholder: 'Digite a dimensão interna...' },
  {
    key: 'dim_comprimento',
    label: 'Dim. comprimento',
    placeholder: 'Digite o comprimento...',
  },
  { key: 'bucha_avulsa', label: 'Bucha avulsa', placeholder: 'Sim / Não ou código...' },
  { key: 'base_modelo', label: 'Base modelo', placeholder: 'Digite a base/modelo...' },
]

const selectedField = ref(filterOptions[0].key)
const searchTerm = ref('')

const activeOption = computed(() => {
  return filterOptions.find((opt) => opt.key === selectedField.value) ?? filterOptions[0]
})

const filteredItems = computed(() => {
  const term = searchTerm.value.trim().toLowerCase()
  if (!term) {
    return products.items
  }

  const field = selectedField.value

  return products.items.filter((p) => {
    const value = p?.[field]
    if (value === null || value === undefined) return false
    return String(value).toLowerCase().includes(term)
  })
})

function clearFilter() {
  searchTerm.value = ''
}

// ------- EDIÇÃO -------
const isEditOpen = ref(false)
const editProductId = ref(null)

const editForm = reactive({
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

function openEdit(product) {
  editProductId.value = product.id
  Object.assign(editForm, {
    imageData: product.imageData || product.imageUrl || '',
    codigo: product.codigo || '',
    capacidade_estatica_kg: product.capacidade_estatica_kg ?? null,
    capacidade_trabalho_kg: product.capacidade_trabalho_kg ?? null,
    reducao: product.reducao || '',
    tipo_acionamento: product.tipo_acionamento || '',
    bucha_fixacao_altura: product.bucha_fixacao_altura ?? null,
    curso_mm: product.curso_mm ?? null,
    dim_tipo_bucha: product.dim_tipo_bucha || '',
    dim_externo: product.dim_externo || '',
    dim_interno: product.dim_interno || '',
    dim_comprimento: product.dim_comprimento ?? null,
    bucha_avulsa: product.bucha_avulsa || '',
    base_modelo: product.base_modelo || '',
  })
  isEditOpen.value = true
}

function closeEdit() {
  isEditOpen.value = false
}

function onEditFile(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    editForm.imageData = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

async function saveEdit() {
  if (!editProductId.value) return
  try {
    await products.updateOne(editProductId.value, { ...editForm })
    isEditOpen.value = false
  } catch (e) {
    // erro já tratado no store
  }
}

// ------- PERMISSÕES / CRUD -------
const canManageProducts = computed(() => {
  const user = auth.user
  return isUserAdmin(user) || isEngenharia(user)
})

onMounted(() => {
  products.fetchAll()
})

async function create(payload) {
  if (!canManageProducts.value) return
  await products.createOne(payload)
}

async function remove(id) {
  if (!canManageProducts.value) return
  await products.deleteOne(id)
}
</script>
