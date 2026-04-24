<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'dashboard'
  }
})
</script>

<template>
  <div class="page-header surface-card elevated-card">
    <div class="page-header__content">
      <div class="page-header__badge">
        <q-icon :name="icon" size="28px" />
      </div>

      <div>
        <p class="page-header__eyebrow">Restaurant Management Suite</p>
        <h1 class="page-header__title">{{ title }}</h1>
        <p v-if="subtitle" class="page-header__subtitle">
          {{ subtitle }}
        </p>
      </div>
    </div>

    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>
