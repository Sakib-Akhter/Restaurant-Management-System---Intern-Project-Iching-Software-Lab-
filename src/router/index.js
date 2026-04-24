import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { pinia } from '@/stores/pinia'

const routes = [
  {
    path: '/',
    redirect: () => {
      const authStore = useAuthStore(pinia)
      return authStore.isAuthenticated ? '/setup' : '/login'
    }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: {
      guestOnly: true
    }
  },
  {
    path: '/',
    component: MainLayout,
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: 'setup',
        name: 'setup',
        component: () => import('@/pages/RestaurantSetupPage.vue')
      },
      {
        path: 'items',
        name: 'items',
        component: () => import('@/pages/ItemsPage.vue')
      },
      {
        path: 'orders',
        name: 'orders',
        component: () => import('@/pages/OrdersPage.vue')
      },
      {
        path: 'invoices',
        name: 'invoices',
        component: () => import('@/pages/InvoicesPage.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
  scrollBehavior () {
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  const authStore = useAuthStore(pinia)

  if (!authStore.isHydrated) {
    authStore.hydrate()
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return {
      path: '/login',
      query: to.fullPath !== '/login'
        ? {
            redirect: to.fullPath
          }
        : {}
    }
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { path: '/setup' }
  }

  return true
})

export default router
