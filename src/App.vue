<template>
  <router-view v-slot="{ Component, route }">
    <transition mode="out-in" name="page-fade">
      <component :is="Component" :key="route.fullPath" />
    </transition>
  </router-view>
</template>
