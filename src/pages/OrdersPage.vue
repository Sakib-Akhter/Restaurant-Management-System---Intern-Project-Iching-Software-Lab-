<script setup>
import { computed, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import CartSummary from '@/components/CartSummary.vue'
import EmptyState from '@/components/EmptyState.vue'
import ItemCard from '@/components/ItemCard.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useItemStore } from '@/stores/itemStore'
import { useOrderStore } from '@/stores/orderStore'
import { useRestaurantStore } from '@/stores/restaurantStore'
import { normalizeSearch, roundCurrency } from '@/utils/formatters'
import { useRouter } from 'vue-router'

const $q = useQuasar()
const router = useRouter()
const itemStore = useItemStore()
const orderStore = useOrderStore()
const restaurantStore = useRestaurantStore()

const searchText = ref('')
const categoryFilter = ref('All categories')
const submitting = ref(false)
const cartItems = ref([])

const customer = reactive({
  customerName: '',
  customerPhone: '',
  tableNumber: '',
  seatNumber: ''
})

const categoryOptions = computed(() => {
  return ['All categories', ...itemStore.categories]
})

const filteredItems = computed(() => {
  const query = normalizeSearch(searchText.value)

  return [...itemStore.items]
    .filter((item) => {
      if (categoryFilter.value === 'All categories') {
        return true
      }

      return item.category === categoryFilter.value
    })
    .filter((item) => {
      if (!query) {
        return true
      }

      return normalizeSearch(`${item.name} ${item.category}`).includes(query)
    })
    .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt))
})

const selectedCounts = computed(() => {
  return cartItems.value.reduce((result, item) => {
    result[item.itemId] = item.quantity
    return result
  }, {})
})

const subtotal = computed(() => {
  return roundCurrency(
    cartItems.value.reduce((sum, item) => sum + item.lineTotal, 0)
  )
})

const total = computed(() => subtotal.value)

function resetCustomer () {
  customer.customerName = ''
  customer.customerPhone = ''
  customer.tableNumber = ''
  customer.seatNumber = ''
}

function resetOrderState () {
  cartItems.value = []
  resetCustomer()
}

function syncCustomer (nextCustomer) {
  Object.assign(customer, nextCustomer)
}

function addItemToCart (item) {
  const existingLine = cartItems.value.find((line) => line.itemId === item.id)

  if (existingLine) {
    existingLine.quantity += 1
    existingLine.lineTotal = roundCurrency(existingLine.quantity * existingLine.price)
    return
  }

  cartItems.value = [
    {
      itemId: item.id,
      name: item.name,
      category: item.category,
      price: roundCurrency(item.price),
      quantity: 1,
      lineTotal: roundCurrency(item.price)
    },
    ...cartItems.value
  ]
}

function updateQuantity (itemId, delta) {
  cartItems.value = cartItems.value
    .map((line) => {
      if (line.itemId !== itemId) {
        return line
      }

      const nextQuantity = line.quantity + delta

      if (nextQuantity <= 0) {
        return null
      }

      return {
        ...line,
        quantity: nextQuantity,
        lineTotal: roundCurrency(nextQuantity * line.price)
      }
    })
    .filter(Boolean)
}

function removeLine (itemId) {
  cartItems.value = cartItems.value.filter((line) => line.itemId !== itemId)
}

function submitOrder () {
  if (!cartItems.value.length) {
    $q.notify({
      type: 'negative',
      message: 'Add at least one item before submitting the order.'
    })
    return
  }

  submitting.value = true
  const order = orderStore.createOrder({
    customerName: customer.customerName,
    customerPhone: customer.customerPhone,
    tableNumber: customer.tableNumber,
    seatNumber: customer.seatNumber,
    items: cartItems.value,
    subtotal: subtotal.value,
    total: total.value
  })
  submitting.value = false

  resetOrderState()

  $q.notify({
    type: 'positive',
    message: `${order.orderNumber} saved and ready for invoice review.`
  })

  router.push({
    path: '/invoices',
    query: {
      highlight: order.id
    }
  })
}
</script>

<template>
  <q-page class="page-shell app-page">
    <PageHeader
      icon="point_of_sale"
      subtitle="Pick menu cards, capture customer and table details, and save the order straight into the invoice queue."
      title="Order Page"
    >
      <template #actions>
        <q-btn color="primary" flat icon="receipt_long" label="Invoices" no-caps to="/invoices" />
      </template>
    </PageHeader>

    <q-banner
      v-if="!restaurantStore.profile"
      class="surface-card q-mb-lg"
      inline-actions
      rounded
    >
      Restaurant profile is still missing. Orders will save normally, but invoices will use setup placeholders until you complete the setup page.
      <template #action>
        <q-btn color="primary" flat label="Open Setup" no-caps to="/setup" />
      </template>
    </q-banner>

    <div class="inline-stats">
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ itemStore.items.length }}</div>
        <div class="metric-card__label">Available menu cards</div>
      </q-card>
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ cartItems.length }}</div>
        <div class="metric-card__label">Lines in current cart</div>
      </q-card>
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ total.toFixed(2) }}</div>
        <div class="metric-card__label">Running total</div>
      </q-card>
    </div>

    <div class="row orders-layout q-col-gutter-lg">
      <div class="col-12 col-lg-7">
        <q-card class="surface-card q-pa-lg">
          <div class="section-eyebrow">Item selection</div>
          <h2 class="section-title">Pick items for this order</h2>
          <p class="hero-note q-mt-sm">
            Select any item card to add it into the order summary on the right.
          </p>

          <div class="filter-bar q-mt-lg">
            <q-input
              v-model="searchText"
              filled
              label="Search items"
              :debounce="180"
            >
              <template #prepend>
                <q-icon name="search" />
              </template>
            </q-input>

            <q-select
              v-model="categoryFilter"
              filled
              label="Category"
              :options="categoryOptions"
            />
          </div>

          <transition-group
            v-if="filteredItems.length"
            class="row orders-grid q-col-gutter-md"
            name="list-stagger"
            tag="div"
          >
            <div
              v-for="item in filteredItems"
              :key="item.id"
              class="col-12 col-sm-6"
            >
              <ItemCard
                :item="item"
                :quantity="selectedCounts[item.id] || 0"
                :selected="Boolean(selectedCounts[item.id])"
                :show-actions="false"
                selectable
                @select="addItemToCart"
              />
            </div>
          </transition-group>

          <EmptyState
            v-else-if="itemStore.items.length"
            icon="filter_alt_off"
            subtitle="Try adjusting the current search text or category filter."
            title="No menu items match the current filter"
          />

          <EmptyState
            v-else
            icon="restaurant_menu"
            subtitle="Create menu items first so you can start building new restaurant orders."
            title="There are no items available to order"
          >
            <q-btn
              class="gradient-button q-mt-sm"
              icon="inventory_2"
              label="Manage Items"
              no-caps
              to="/items"
              unelevated
            />
          </EmptyState>
        </q-card>
      </div>

      <div class="col-12 col-lg-5">
        <CartSummary
          :cart-items="cartItems"
          :customer="customer"
          :disabled="!itemStore.items.length"
          :subtotal="subtotal"
          :submitting="submitting"
          :total="total"
          @clear="resetOrderState"
          @decrement="updateQuantity($event, -1)"
          @increment="updateQuantity($event, 1)"
          @remove="removeLine"
          @submit="submitOrder"
          @update:customer="syncCustomer"
        />
      </div>
    </div>
  </q-page>
</template>
