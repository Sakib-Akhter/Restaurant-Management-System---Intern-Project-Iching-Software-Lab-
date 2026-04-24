<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useRestaurantStore } from '@/stores/restaurantStore'
import { useThemeStore } from '@/stores/themeStore'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const restaurantStore = useRestaurantStore()
const themeStore = useThemeStore()

const drawerOpen = ref(false)

const navItems = [
  {
    label: 'Setup',
    icon: 'storefront',
    to: '/setup'
  },
  {
    label: 'All Items',
    icon: 'inventory_2',
    to: '/items'
  },
  {
    label: 'Orders',
    icon: 'point_of_sale',
    to: '/orders'
  },
  {
    label: 'Invoices',
    icon: 'receipt_long',
    to: '/invoices'
  }
]

const restaurantProfile = computed(() => restaurantStore.profile)
const restaurantTitle = computed(() => {
  return restaurantProfile.value?.name || 'Restaurant POS'
})
const restaurantSubtitle = computed(() => {
  const branchCount = restaurantProfile.value?.branches?.length || 0
  return branchCount
    ? `${branchCount} branch${branchCount > 1 ? 'es' : ''} saved`
    : 'Setup profile to unlock full invoice branding'
})
const avatarLabel = computed(() => {
  return restaurantProfile.value?.name?.charAt(0)?.toUpperCase() || 'R'
})
const darkMode = computed({
  get: () => themeStore.isDark,
  set: (value) => {
    themeStore.setMode(value ? 'dark' : 'light')
  }
})

function isActive (path) {
  return route.path.startsWith(path)
}

function navigate (path) {
  drawerOpen.value = false

  if (route.path !== path) {
    router.push(path)
  }
}

function handleLogout () {
  authStore.logout()
  $q.notify({
    type: 'positive',
    message: 'Signed out successfully.'
  })
  router.replace('/login')
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="glass-header">
      <q-toolbar class="app-toolbar q-px-md q-py-sm">
        <q-btn
          class="lt-md q-mr-sm"
          dense
          flat
          icon="menu"
          round
          @click="drawerOpen = !drawerOpen"
        />

        <div class="row items-center no-wrap q-gutter-sm">
          <div class="brand-mark">
            <q-icon name="restaurant_menu" size="24px" />
          </div>
          <div class="brand-copy">
            <p class="brand-copy__eyebrow">Retail POS Suite</p>
            <div class="brand-copy__title">{{ restaurantTitle }}</div>
            <p class="brand-copy__sub">{{ restaurantSubtitle }}</p>
          </div>
        </div>

        <q-space />

        <div class="nav-pills gt-sm">
          <q-btn
            v-for="item in navItems"
            :key="item.to"
            :class="{ 'nav-pill--active': isActive(item.to) }"
            class="nav-pill"
            flat
            no-caps
            :icon="item.icon"
            :label="item.label"
            @click="navigate(item.to)"
          />
        </div>

        <q-space class="gt-sm" />

        <div class="row items-center q-gutter-sm">
          <q-toggle
            v-model="darkMode"
            checked-icon="dark_mode"
            color="warning"
            keep-color
            size="lg"
            unchecked-icon="light_mode"
          />

          <q-chip class="soft-chip gt-xs" square>
            <q-avatar color="primary" text-color="white">
              {{ authStore.currentUser?.name?.charAt(0)?.toUpperCase() || 'S' }}
            </q-avatar>
            {{ authStore.currentUser?.name || 'Staff User' }}
          </q-chip>

          <q-btn
            dense
            flat
            icon="logout"
            round
            @click="handleLogout"
          />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="drawerOpen"
      behavior="mobile"
      class="drawer-surface"
      overlay
      :width="280"
    >
      <div class="drawer-header">
        <div class="row items-center no-wrap q-gutter-md">
          <div class="brand-mark brand-mark--small">
            <q-img
              v-if="restaurantProfile?.logoDataUrl"
              :src="restaurantProfile.logoDataUrl"
              fit="cover"
              height="100%"
              width="100%"
            />
            <span v-else>{{ avatarLabel }}</span>
          </div>

          <div class="brand-copy">
            <p class="brand-copy__eyebrow">Dashboard</p>
            <div class="brand-copy__title">{{ restaurantTitle }}</div>
            <p class="brand-copy__sub">{{ restaurantSubtitle }}</p>
          </div>
        </div>
      </div>

      <q-list class="drawer-nav q-px-md">
        <q-item
          v-for="item in navItems"
          :key="item.to"
          clickable
          @click="navigate(item.to)"
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" />
          </q-item-section>
          <q-item-section>{{ item.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container class="main-layout__container">
      <router-view />
    </q-page-container>
  </q-layout>
</template>
