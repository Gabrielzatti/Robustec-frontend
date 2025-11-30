import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { isUserAdmin, isComercial } from '../utils/role'

import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import ProductsView from '../views/ProductsView.vue'
import AdminUsersView from '../views/AdminUsersView.vue'

const routes = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { requiresAuth: true },
  },
  {
    path: '/products',
    name: 'products',
    component: ProductsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: AdminUsersView,
    // painel admin: ADMIN, COMERCIAL ou quem tiver permissão extra ADMIN_PANEL
    meta: { requiresAuth: true, requiresAdminPanel: true },
  },
  {
    path: '/admin/register',
    name: 'register',
    component: RegisterView,
    // criação de usuários: apenas ADMIN e COMERCIAL (não basta ter ADMIN_PANEL)
    meta: { requiresAuth: true, requiresAdmin: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  // carrega /auth/me se ainda não estiver carregado e existir token
  if (auth.token && !auth.user && to.name !== 'login') {
    try {
      await auth.checkAuthOnStart()
    } catch {
      // se der erro, deixa seguir o fluxo normal (será barrado por requiresAuth)
    }
  }

  const isAuth = auth.isAuthenticated

  if (to.meta.requiresAuth && !isAuth) {
    return { name: 'login' }
  }

  if (to.meta.guestOnly && isAuth) {
    return { name: 'dashboard' }
  }

  // painel admin: ADMIN, COMERCIAL ou permissão extra ADMIN_PANEL
  if (to.meta.requiresAdminPanel && !auth.canAccessAdminPanel) {
    return { name: 'dashboard' }
  }

  // rotas que exigem ADMIN ou COMERCIAL (ex.: registro de usuários)
  if (to.meta.requiresAdmin) {
    const user = auth.user
    if (!user || (!isUserAdmin(user) && !isComercial(user))) {
      return { name: 'dashboard' }
    }
  }

  return true
})

export default router
