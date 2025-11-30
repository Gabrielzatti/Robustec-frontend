<template>
  <section class="max-w-6xl mx-auto px-4 py-10 space-y-6">
    <!-- Cabeçalho -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-2xl md:text-3xl font-bold text-brand-primary">Admin</h1>
        <p class="text-gray-600">
          Gerencie usuários, cargos, permissões extras e acompanhe as atividades do sistema.
        </p>
      </div>

      <button
        type="button"
        class="btn btn-outline flex items-center gap-2 shadow-sm rounded-full px-4 py-2 text-sm"
        @click="openLogs"
      >
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary/10"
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
              stroke-width="1.8"
              d="M12 6v6l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </span>
        <span class="font-medium">Ver logs do sistema</span>
      </button>
    </div>

    <!-- Card: Tabela de usuários -->
    <div class="card p-4 md:p-6 overflow-x-auto">
      <div class="flex items-center justify-between mb-4 gap-2">
        <h2 class="font-semibold text-gray-800 text-lg">Usuários cadastrados</h2>
        <span class="text-xs text-gray-500">
          Total: {{ users.list.length }} usuário(s)
        </span>
      </div>

      <table class="min-w-full text-sm">
        <thead>
          <tr class="text-left text-gray-600 border-b">
            <th class="py-3 pr-4">ID</th>
            <th class="py-3 pr-4">E-mail (username)</th>
            <th class="py-3 pr-4">Grupo</th>
            <th class="py-3 pr-4">Permissões extras</th>
            <th class="py-3 pr-4 text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-if="!users.list.length && !users.loading"
            class="border-b last:border-b-0"
          >
            <td colspan="5" class="p-4 text-center text-gray-400">
              Nenhum usuário cadastrado ainda.
            </td>
          </tr>

          <tr
            v-for="u in users.list"
            :key="u.id"
            class="border-b last:border-b-0"
          >
            <td class="p-2">{{ u.id }}</td>
            <td class="p-2 font-mono text-xs md:text-sm">{{ u.username }}</td>
            <td class="p-2">
              <span
                class="inline-flex items-center px-2 py-1 rounded-full text-[11px] font-medium"
                :class="[
                  u.grupo === 'ADMIN'
                    ? 'bg-red-50 text-red-700'
                    : u.grupo === 'COMERCIAL'
                      ? 'bg-amber-50 text-amber-700'
                      : u.grupo === 'ENGENHARIA'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-gray-100 text-gray-600',
                ]"
              >
                {{ u.grupo || 'USUARIO' }}
              </span>
            </td>
            <td class="p-2">
              <span v-if="u.permissoesExtras && u.permissoesExtras.length">
                {{ u.permissoesExtras.join(', ') }}
              </span>
              <span v-else class="text-gray-400">Nenhuma</span>
            </td>
            <td class="p-2">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-full text-xs font-medium border border-gray-200 hover:border-brand-primary hover:text-brand-primary transition"
                  @click="openEditUser(u)"
                >
                  Editar
                </button>
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-full text-xs font-medium border border-red-200 text-red-600 hover:bg-red-50 transition"
                  @click="openDeleteUser(u)"
                >
                  Excluir
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="users.loading" class="mt-3 text-xs text-gray-500">
        Carregando usuários...
      </p>
    </div>

    <p v-if="users.error" class="mt-2 text-red-600 text-sm">{{ users.error }}</p>
    <p v-if="logsError" class="mt-2 text-red-600 text-sm">{{ logsError }}</p>

    <!-- MODAL: Edição de usuário -->
    <div
      v-if="showEdit"
      class="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <div class="bg-white rounded-2xl shadow-soft max-w-lg w-full mx-4 relative">
        <button
          type="button"
          class="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
          @click="closeEditUser"
        >
          <span class="sr-only">Fechar</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.6"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div class="p-6 space-y-4">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Editar usuário</h2>
            <p class="text-xs text-gray-500">
              Ajuste o e-mail, o grupo/cargo e as permissões extras. A senha não será alterada.
            </p>
          </div>

          <div class="space-y-3">
            <div>
              <label class="label text-xs font-medium text-gray-700">E-mail (username)</label>
              <input
                v-model="editForm.email"
                type="email"
                class="input w-full"
                placeholder="usuario@exemplo.com"
              />
            </div>

            <div>
              <label class="label text-xs font-medium text-gray-700">Grupo / Cargo</label>
              <select v-model="editForm.grupo" class="input w-full">
                <option value="USUARIO">USUARIO</option>
                <option value="COMERCIAL">COMERCIAL</option>
                <option value="ENGENHARIA">ENGENHARIA</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <div>
              <label class="label text-xs font-medium text-gray-700">
                Permissões extras (atalhos)
              </label>
              <p class="mt-1 text-[11px] text-gray-500">
                Use os atalhos abaixo para dar acessos extras de outros grupos a este usuário
                sem precisar decorar os códigos.
              </p>

              <div class="mt-2 grid gap-2">
                <label
                  v-for="tpl in extraTemplates"
                  :key="tpl.id"
                  class="flex items-start gap-3 p-2 rounded-xl border border-gray-100 hover:border-brand-primary/40 cursor-pointer bg-gray-50/60"
                >
                  <input
                    type="checkbox"
                    class="mt-1 h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
                    :value="tpl.id"
                    v-model="editForm.templateIds"
                  />
                  <div class="space-y-0.5">
                    <p class="text-xs font-semibold text-gray-800">
                      {{ tpl.label }}
                    </p>
                    <p class="text-[11px] text-gray-500">
                      {{ tpl.description }}
                    </p>
                    <p class="text-[10px] text-gray-400">
                      Códigos: {{ tpl.codes.join(', ') }}
                    </p>
                  </div>
                </label>
              </div>

              <p class="mt-2 text-[11px] text-gray-400">
                Exemplo: para o grupo COMERCIAL poder criar produtos, marque
                "Pode criar / editar produtos". Para ENGENHARIA enxergar o painel admin,
                marque "Pode acessar painel Admin".
              </p>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="btn btn-ghost px-3 py-1.5 text-sm"
              @click="closeEditUser"
            >
              Cancelar
            </button>
            <button
              type="button"
              class="btn btn-primary px-4 py-1.5 text-sm"
              @click="saveUser"
              :disabled="users.loading"
            >
              Salvar alterações
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: Confirmação de exclusão -->
    <div
      v-if="showDelete"
      class="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <div class="bg-white rounded-2xl shadow-soft max-w-md w-full mx-4 p-6 space-y-4">
        <div class="flex items-start gap-3">
          <div
            class="h-10 w-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M12 9v4m0 4h.01M4.293 4.293l15.414 15.414"
              />
            </svg>
          </div>
          <div>
            <h2 class="text-base font-semibold text-gray-900">
              Confirmar exclusão do usuário
            </h2>
            <p class="text-sm text-gray-600">
              Tem certeza que deseja excluir o usuário
              <span class="font-medium">{{ userToDelete?.username }}</span>?
              Esta ação não poderá ser desfeita.
            </p>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="btn btn-ghost px-3 py-1.5 text-sm"
            @click="closeDeleteUser"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn-outline border-red-300 text-red-600 px-4 py-1.5 text-sm hover:bg-red-50"
            @click="deleteUserConfirmed"
            :disabled="users.loading"
          >
            Excluir usuário
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de logs -->
    <transition name="fade">
      <div
        v-if="showLogs"
        class="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      >
        <div
          class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[80vh] flex flex-col overflow-hidden"
        >
          <div class="flex items-center justify-between px-6 py-3 border-b">
            <div>
              <h2 class="text-base font-semibold text-gray-900">Logs do sistema</h2>
              <p class="text-xs text-gray-500">
                Acompanhe logins, alterações de usuários e operações em produtos.
              </p>
            </div>
            <button
              type="button"
              class="btn btn-ghost text-sm px-3 py-1"
              @click="closeLogs"
            >
              Fechar
            </button>
          </div>

          <div class="px-6 py-2 text-xs text-gray-500 flex items-center justify-between gap-2">
            <span v-if="logsLoading">Carregando logs...</span>
            <span v-else>Exibindo {{ logsItems.length }} registros mais recentes</span>
          </div>

          <div class="px-6 pb-4 overflow-y-auto flex-1">
            <table v-if="logsItems.length" class="min-w-full text-xs md:text-sm">
              <thead>
                <tr class="text-left text-gray-500 border-b">
                  <th class="py-2 pr-4">Data / hora</th>
                  <th class="py-2 pr-4">Usuário</th>
                  <th class="py-2 pr-4">Ação</th>
                  <th class="py-2 pr-4">Detalhes</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="log in logsItems"
                  :key="log.id"
                  class="border-b last:border-b-0"
                >
                  <td class="py-2 pr-4 whitespace-nowrap">
                    {{ formatDateTime(log.createdAt) }}
                  </td>
                  <td class="py-2 pr-4">
                    <span class="font-mono text-[11px] md:text-xs">
                      {{ log.username || '-' }}
                    </span>
                  </td>
                  <td class="py-2 pr-4">
                    <span class="text-[11px] uppercase tracking-wide text-gray-500">
                      {{ log.acao }}
                    </span>
                  </td>
                  <td class="py-2 pr-4">
                    <span class="text-xs text-gray-700">
                      {{ log.detalhes }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>

            <p v-else-if="!logsLoading" class="text-xs text-gray-500">
              Nenhum log encontrado ainda.
            </p>
          </div>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { useUsersStore } from '../stores/users'
import { useLogsStore } from '../stores/logs'

const users = useUsersStore()
const logsStore = useLogsStore()

// configurações de "atalhos" de permissões extras
const extraTemplates = [
  {
    id: 'admin_panel',
    label: 'Pode acessar painel Admin',
    description:
      'Libera o acesso ao painel administrativo mesmo que o grupo principal não seja ADMIN.',
    codes: ['ADMIN_PANEL'],
  },
  {
    id: 'prod_manage',
    label: 'Pode criar / editar produtos',
    description:
      'Libera o cadastro e edição de produtos (útil para COMERCIAL ajudar a ENGENHARIA).',
    codes: ['PRODUTO_CADASTRAR', 'PRODUTO_EDITAR'],
  },
  {
    id: 'prod_delete',
    label: 'Pode excluir produtos',
    description:
      'Libera a exclusão de produtos. Use com cuidado, normalmente apenas perfis de confiança.',
    codes: ['PRODUTO_EXCLUIR'],
  },
  {
    id: 'client_manage',
    label: 'Pode gerenciar clientes',
    description:
      'Libera o cadastro e edição de clientes e acessos (CLIENTE_GERENCIAR).',
    codes: ['CLIENTE_GERENCIAR'],
  },
]

const templateAllCodes = extraTemplates.flatMap((tpl) => tpl.codes)

const showLogs = ref(false)
const showEdit = ref(false)
const showDelete = ref(false)

const editForm = reactive({
  id: null,
  email: '',
  grupo: 'USUARIO',
  templateIds: [],
})

const userToDelete = ref(null)

const logsItems = computed(() => logsStore.items)
const logsLoading = computed(() => logsStore.loading)
const logsError = computed(() => logsStore.error)

// Carrega usuários ao abrir a tela
onMounted(async () => {
  try {
    await users.fetchAll()
  } catch (e) {
    console.error(e)
  }
})

function openLogs() {
  showLogs.value = true
  logsStore.fetchAll().catch((e) => console.error(e))
}

function closeLogs() {
  showLogs.value = false
}

function openEditUser(user) {
  if (!user) return
  editForm.id = user.id
  editForm.email = user.username
  editForm.grupo = user.grupo || 'USUARIO'

  const extras = Array.isArray(user.permissoesExtras) ? user.permissoesExtras : []

  editForm.templateIds = extraTemplates
    .filter((tpl) => tpl.codes.every((code) => extras.includes(code)))
    .map((tpl) => tpl.id)

  showEdit.value = true
}

function closeEditUser() {
  showEdit.value = false
}

function openDeleteUser(user) {
  userToDelete.value = user
  showDelete.value = true
}

function closeDeleteUser() {
  showDelete.value = false
  userToDelete.value = null
}

function computeExtrasFromTemplates(extrasAtuais, templateIds) {
  const atuais = Array.isArray(extrasAtuais) ? extrasAtuais : []
  // mantém permissões que não fazem parte dos atalhos (caso existam)
  const baseOthers = atuais.filter((code) => !templateAllCodes.includes(code))

  const selectedCodes = extraTemplates
    .filter((tpl) => templateIds.includes(tpl.id))
    .flatMap((tpl) => tpl.codes)

  // remove duplicadas e retorna somente os códigos finais
  const merged = Array.from(new Set([...baseOthers, ...selectedCodes]))
  return merged
}

async function saveUser() {
  if (!editForm.id) return
  const original = users.list.find((u) => u.id === editForm.id)
  if (!original) return

  const promises = []

  const novoEmail = editForm.email.trim()
  if (novoEmail && novoEmail !== original.username) {
    promises.push(users.updateEmail(editForm.id, novoEmail))
  }

  const novoGrupo = editForm.grupo
  if (novoGrupo && novoGrupo !== original.grupo) {
    promises.push(users.changeGroup(editForm.id, novoGrupo))
  }

  const atuaisExtras = Array.isArray(original.permissoesExtras)
    ? original.permissoesExtras
    : []
  const novasExtras = computeExtrasFromTemplates(atuaisExtras, editForm.templateIds)

  const sameExtras =
    atuaisExtras.length === novasExtras.length &&
    [...atuaisExtras].sort().join('|') === [...novasExtras].sort().join('|')

  if (!sameExtras) {
    promises.push(users.updatePermissions(editForm.id, novasExtras))
  }

  try {
    if (promises.length) {
      await Promise.all(promises)
    }
    await users.fetchAll()
    showEdit.value = false
  } catch (e) {
    console.error(e)
    alert(
      'Erro ao salvar alterações do usuário. Verifique a mensagem de erro abaixo da tabela.'
    )
  }
}

async function deleteUserConfirmed() {
  if (!userToDelete.value) return
  try {
    await users.deleteUser(userToDelete.value.id)
    closeDeleteUser()
  } catch (e) {
    console.error(e)
    alert('Erro ao excluir usuário. Verifique a mensagem abaixo da tabela.')
  }
}

function formatDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
