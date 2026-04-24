import { defineStore } from 'pinia'
import { createId } from '@/utils/formatters'
import {
  STORAGE_KEYS,
  readStorage,
  removeStorage,
  writeStorage
} from '@/utils/localStorage'

export const useAuthStore = defineStore('authStore', {
  state: () => ({
    users: [],
    currentUser: null,
    isHydrated: false
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.currentUser)
  },
  actions: {
    hydrate () {
      this.users = readStorage(STORAGE_KEYS.authUsers, [])
      this.currentUser = readStorage(STORAGE_KEYS.authSession, null)

      if (
        this.currentUser &&
        !this.users.find((user) => user.id === this.currentUser.id)
      ) {
        this.currentUser = null
        removeStorage(STORAGE_KEYS.authSession)
      }

      this.isHydrated = true
    },
    persistUsers () {
      writeStorage(STORAGE_KEYS.authUsers, this.users)
    },
    persistSession () {
      writeStorage(STORAGE_KEYS.authSession, this.currentUser)
    },
    register (payload) {
      const email = String(payload.email || '').trim().toLowerCase()

      if (this.users.some((user) => user.email === email)) {
        return {
          ok: false,
          message: 'An account with this email already exists.'
        }
      }

      const user = {
        id: createId('user'),
        name: String(payload.name || '').trim(),
        email,
        password: String(payload.password || ''),
        phone: String(payload.phone || '').trim(),
        createdAt: new Date().toISOString()
      }

      this.users = [user, ...this.users]
      this.persistUsers()

      return {
        ok: true,
        user
      }
    },
    login (payload) {
      const email = String(payload.email || '').trim().toLowerCase()
      const password = String(payload.password || '')
      const user = this.users.find(
        (entry) => entry.email === email && entry.password === password
      )

      if (!user) {
        return {
          ok: false,
          message: 'No matching account found for that email and password.'
        }
      }

      this.currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        loggedInAt: new Date().toISOString()
      }
      this.persistSession()

      return {
        ok: true,
        user: this.currentUser
      }
    },
    logout () {
      this.currentUser = null
      removeStorage(STORAGE_KEYS.authSession)
    }
  }
})
