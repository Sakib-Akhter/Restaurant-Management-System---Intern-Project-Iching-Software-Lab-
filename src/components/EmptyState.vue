<script setup>
defineProps({
  icon: {
    type: String,
    default: 'inventory'
  },
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <q-card class="surface-card q-pa-xl text-center">
    <q-icon :name="icon" color="primary" size="44px" />
    <h3 class="q-mt-md q-mb-sm heading-font">{{ title }}</h3>
    <p class="muted-text q-mb-md">
      {{ subtitle }}
    </p>
    <slot />
  </q-card>
</template>
