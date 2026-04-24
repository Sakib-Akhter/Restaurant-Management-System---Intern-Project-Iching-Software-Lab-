import { defineStore } from 'pinia'
import { Dark } from 'quasar'
import { STORAGE_KEYS, readStorage, writeStorage } from '@/utils/localStorage'

export const useThemeStore = defineStore('themeStore', {
  state: () => ({
    mode: 'light',
    isHydrated: false
  }),
  getters: {
    isDark: (state) => state.mode === 'dark'
  },
  actions: {
    hydrate () {
      const storedMode = readStorage(STORAGE_KEYS.theme, 'light')
      this.mode = storedMode === 'dark' ? 'dark' : 'light'
      this.isHydrated = true
      this.applyTheme()
    },
    persist () {
      writeStorage(STORAGE_KEYS.theme, this.mode)
    },
    applyTheme () {
      const isDarkMode = this.mode === 'dark'

      if (typeof document !== 'undefined') {
        document.body.classList.toggle('theme-dark', isDarkMode)
        document.body.classList.toggle('theme-light', !isDarkMode)
      }

      Dark.set(isDarkMode)
    },
    setMode (mode) {
      this.mode = mode === 'dark' ? 'dark' : 'light'
      this.applyTheme()
      this.persist()
    },
    toggleTheme () {
      this.setMode(this.isDark ? 'light' : 'dark')
    }
  }
})
