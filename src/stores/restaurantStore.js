import { defineStore } from 'pinia'
import {
  STORAGE_KEYS,
  readStorage,
  removeStorage,
  writeStorage
} from '@/utils/localStorage'

export const useRestaurantStore = defineStore('restaurantStore', {
  state: () => ({
    profile: null,
    isHydrated: false
  }),
  getters: {
    hasRestaurant: (state) => Boolean(state.profile)
  },
  actions: {
    hydrate () {
      this.profile = readStorage(STORAGE_KEYS.restaurant, null)
      this.isHydrated = true
    },
    saveRestaurant (payload) {
      this.profile = {
        name: String(payload.name || '').trim(),
        logoDataUrl: payload.logoDataUrl || '',
        address: String(payload.address || '').trim(),
        phone: String(payload.phone || '').trim(),
        branches: (payload.branches || [])
          .map((branch) => String(branch || '').trim())
          .filter(Boolean),
        updatedAt: new Date().toISOString()
      }

      writeStorage(STORAGE_KEYS.restaurant, this.profile)
      return this.profile
    },
    clearRestaurant () {
      this.profile = null
      removeStorage(STORAGE_KEYS.restaurant)
    }
  }
})
