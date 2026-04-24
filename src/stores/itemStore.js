import { defineStore } from 'pinia'
import { createId, roundCurrency } from '@/utils/formatters'
import { STORAGE_KEYS, readStorage, writeStorage } from '@/utils/localStorage'

export const useItemStore = defineStore('itemStore', {
  state: () => ({
    items: [],
    isHydrated: false
  }),
  getters: {
    categories: (state) => {
      return [...new Set(state.items.map((item) => item.category))]
        .filter(Boolean)
        .sort((left, right) => left.localeCompare(right))
    }
  },
  actions: {
    hydrate () {
      this.items = readStorage(STORAGE_KEYS.items, [])
      this.isHydrated = true
    },
    persist () {
      writeStorage(STORAGE_KEYS.items, this.items)
    },
    addItem (payload) {
      const timestamp = new Date().toISOString()
      const item = {
        id: createId('item'),
        name: String(payload.name || '').trim(),
        category: String(payload.category || '').trim(),
        price: roundCurrency(payload.price),
        createdAt: timestamp,
        updatedAt: timestamp
      }

      this.items = [item, ...this.items]
      this.persist()
      return item
    },
    updateItem (id, payload) {
      const timestamp = new Date().toISOString()

      this.items = this.items.map((item) => {
        if (item.id !== id) {
          return item
        }

        return {
          ...item,
          name: String(payload.name || '').trim(),
          category: String(payload.category || '').trim(),
          price: roundCurrency(payload.price),
          updatedAt: timestamp
        }
      })

      this.persist()
      return this.items.find((item) => item.id === id)
    },
    deleteItem (id) {
      this.items = this.items.filter((item) => item.id !== id)
      this.persist()
    }
  }
})
