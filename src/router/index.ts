import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Login from '../views/Login.vue'
import MangaManagement from '../views/MangaManagement.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', name: 'login', component: Login, meta: { public: true } },
    { path: '/dashboard', name: 'dashboard', component: Dashboard, meta: { requiresAuth: true } },
    { path: '/mangas', name: 'mangas', component: MangaManagement, meta: { requiresAuth: true } },
  ],
})

router.beforeEach(async (to) => {
  if (to.meta.public) {
    if (to.path === '/login') {
      const response = await fetch('/api/auth/me', { credentials: 'include' }).catch(() => null)
      if (response?.ok) return '/dashboard'
    }
    return true
  }

  if (to.meta.requiresAuth) {
    const response = await fetch('/api/auth/me', { credentials: 'include' }).catch(() => null)
    if (!response?.ok) return '/login'
  }

  return true
})

export default router
