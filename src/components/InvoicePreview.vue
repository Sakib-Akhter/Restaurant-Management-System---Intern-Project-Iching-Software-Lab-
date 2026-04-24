<script setup>
import { computed } from 'vue'
import { formatCurrency, formatDateTime } from '@/utils/formatters'

const props = defineProps({
  order: {
    type: Object,
    required: true
  },
  restaurant: {
    type: Object,
    default: null
  }
})

const restaurantSnapshot = computed(() => {
  return props.restaurant || {
    name: 'Restaurant profile not configured',
    address: 'Add restaurant address in setup',
    phone: 'Add restaurant phone in setup',
    branches: []
  }
})

const branchText = computed(() => {
  return restaurantSnapshot.value.branches?.length
    ? restaurantSnapshot.value.branches.join(', ')
    : 'No branches saved'
})

const logoLabel = computed(() => {
  return restaurantSnapshot.value.name?.charAt(0)?.toUpperCase() || 'R'
})
</script>

<template>
  <q-card flat class="invoice-preview">
    <q-card-section>
      <div class="row q-col-gutter-lg">
        <div class="col-12 col-md-7">
          <div class="row items-center no-wrap q-gutter-md">
            <div class="logo-preview">
              <q-img
                v-if="restaurantSnapshot.logoDataUrl"
                :src="restaurantSnapshot.logoDataUrl"
                fit="cover"
                height="100%"
                width="100%"
              />
              <div v-else class="heading-font text-h5">
                {{ logoLabel }}
              </div>
            </div>

            <div>
              <div class="section-eyebrow">Restaurant profile</div>
              <h2 class="section-title">{{ restaurantSnapshot.name }}</h2>
              <div class="muted-text q-mt-sm">
                {{ restaurantSnapshot.address }}
              </div>
              <div class="muted-text">
                {{ restaurantSnapshot.phone }}
              </div>
              <div class="muted-text">
                {{ branchText }}
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-5 text-md-right">
          <div class="section-eyebrow">Invoice</div>
          <div class="invoice-preview__number heading-font">
            {{ order.orderNumber }}
          </div>
          <div class="muted-text q-mt-sm">
            {{ formatDateTime(order.createdAt) }}
          </div>
          <q-chip
            class="q-mt-md"
            :color="order.status === 'upcoming' ? 'warning' : 'positive'"
            square
            text-color="dark"
          >
            {{ order.status }}
          </q-chip>
        </div>
      </div>
    </q-card-section>

    <q-card-section class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <div class="invoice-preview__panel">
          <div class="section-eyebrow">Customer</div>
          <div class="text-weight-bold">{{ order.customerName }}</div>
          <div class="muted-text">{{ order.customerPhone }}</div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="invoice-preview__panel">
          <div class="section-eyebrow">Dining Details</div>
          <div class="text-weight-bold">
            Table {{ order.tableNumber }}
          </div>
          <div class="muted-text">
            Seat {{ order.seatNumber }}
          </div>
        </div>
      </div>
    </q-card-section>

    <q-card-section>
      <q-markup-table flat class="invoice-preview__table">
        <thead>
          <tr>
            <th class="text-left">Item</th>
            <th class="text-left">Category</th>
            <th class="text-right">Qty</th>
            <th class="text-right">Price</th>
            <th class="text-right">Line Total</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in order.items"
            :key="`${order.id}-${item.itemId}`"
          >
            <td>{{ item.name }}</td>
            <td>{{ item.category }}</td>
            <td class="text-right">{{ item.quantity }}</td>
            <td class="text-right">{{ formatCurrency(item.price) }}</td>
            <td class="text-right">{{ formatCurrency(item.lineTotal) }}</td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card-section>

    <q-card-section class="row justify-end">
      <div style="min-width: 280px">
        <div class="summary-list">
          <div class="summary-list__item row items-center justify-between">
            <span>Subtotal</span>
            <strong>{{ formatCurrency(order.subtotal) }}</strong>
          </div>
          <div class="summary-list__item row items-center justify-between">
            <span>Total</span>
            <strong>{{ formatCurrency(order.total) }}</strong>
          </div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>
