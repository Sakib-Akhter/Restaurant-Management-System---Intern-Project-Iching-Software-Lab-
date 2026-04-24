import { defineStore } from 'pinia'
import {
  createId,
  createOrderNumber,
  roundCurrency
} from '@/utils/formatters'
import { STORAGE_KEYS, readStorage, writeStorage } from '@/utils/localStorage'

export const useOrderStore = defineStore('orderStore', {
  state: () => ({
    orders: [],
    isHydrated: false
  }),
  getters: {
    upcomingOrders: (state) => {
      return [...state.orders]
        .filter((order) => order.status === 'upcoming')
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    },
    previousOrders: (state) => {
      return [...state.orders]
        .filter((order) => order.status === 'previous')
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    },
    getOrderById: (state) => (id) => {
      return state.orders.find((order) => order.id === id) || null
    }
  },
  actions: {
    hydrate () {
      this.orders = readStorage(STORAGE_KEYS.orders, [])
      this.isHydrated = true
    },
    persist () {
      writeStorage(STORAGE_KEYS.orders, this.orders)
    },
    createOrder (payload) {
      const order = {
        id: createId('order'),
        orderNumber: createOrderNumber(),
        status: 'upcoming',
        customerName: String(payload.customerName || '').trim(),
        customerPhone: String(payload.customerPhone || '').trim(),
        tableNumber: String(payload.tableNumber || '').trim(),
        seatNumber: String(payload.seatNumber || '').trim(),
        items: (payload.items || []).map((item) => ({
          itemId: item.itemId,
          name: item.name,
          category: item.category,
          price: roundCurrency(item.price),
          quantity: Number(item.quantity),
          lineTotal: roundCurrency(item.lineTotal)
        })),
        subtotal: roundCurrency(payload.subtotal),
        total: roundCurrency(payload.total),
        createdAt: new Date().toISOString()
      }

      this.orders = [order, ...this.orders]
      this.persist()
      return order
    },
    markCompleted (id) {
      this.orders = this.orders.map((order) => {
        if (order.id !== id) {
          return order
        }

        return {
          ...order,
          status: 'previous',
          completedAt: new Date().toISOString()
        }
      })

      this.persist()
      return this.orders.find((order) => order.id === id) || null
    }
  }
})
