<script setup>
import { useRoute, useRouter } from 'vue-router'
import AuthCard from '@/components/AuthCard.vue'

const route = useRoute()
const router = useRouter()

const features = [
  {
    title: 'Local Storage persistence',
    description: 'Users, restaurant profile, items, orders, theme state, and invoices survive refresh with no backend.'
  },
  {
    title: 'Fast POS workflow',
    description: 'Menu card selection, quantity controls, live totals, and printable invoices are all one click away.'
  },
  {
    title: 'Responsive gradient UI',
    description: 'Quasar-powered surfaces, smooth motion, and a light or dark dashboard that fits desktop and mobile.'
  }
]

function handleSuccess () {
  const redirectPath = typeof route.query.redirect === 'string'
    ? route.query.redirect
    : '/setup'

  router.replace(redirectPath)
}
</script>

<template>
  <div class="auth-shell">
    <div class="auth-orb auth-orb--one" />
    <div class="auth-orb auth-orb--two" />

    <div class="auth-shell__content">
      <q-card class="surface-card elevated-card">
        <q-card-section class="auth-panel">
          <p class="section-eyebrow">Vue 3 + Quasar exam build</p>
          <h1 class="auth-hero__title">
            Restaurant management, retail POS, and invoices in one local-first app.
          </h1>
          <p class="auth-hero__subtitle">
            Sign in or register from the card on the right to start configuring the restaurant,
            managing menu items, capturing live orders, and printing invoices.
          </p>

          <div class="auth-badges">
            <q-chip class="soft-chip" icon="save" square>Local Storage</q-chip>
            <q-chip class="soft-chip" icon="palette" square>Theme Switcher</q-chip>
            <q-chip class="soft-chip" icon="search" square>Search + Filters</q-chip>
          </div>

          <div class="row q-col-gutter-md q-mt-xl">
            <div
              v-for="feature in features"
              :key="feature.title"
              class="col-12"
            >
              <div class="feature-card">
                <div class="feature-card__icon">
                  <q-icon
                    :name="feature.title === 'Local Storage persistence'
                      ? 'inventory'
                      : feature.title === 'Fast POS workflow'
                        ? 'point_of_sale'
                        : 'auto_awesome'"
                  />
                </div>
                <div class="text-subtitle1 text-weight-bold">{{ feature.title }}</div>
                <div class="muted-text q-mt-sm">{{ feature.description }}</div>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>

      <AuthCard @success="handleSuccess" />
    </div>
  </div>
</template>
