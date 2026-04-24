<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import EmptyState from '@/components/EmptyState.vue'
import InvoiceDialog from '@/components/InvoiceDialog.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useOrderStore } from '@/stores/orderStore'
import { useRestaurantStore } from '@/stores/restaurantStore'
import { formatCurrency, formatDateTime, normalizeSearch } from '@/utils/formatters'
import { downloadInvoiceText, openInvoicePrintWindow } from '@/utils/invoice'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()
const restaurantStore = useRestaurantStore()

const searchText = ref('')
const statusFilter = ref('all')
const dialogOpen = ref(false)
const selectedOrderId = ref(null)

const statusOptions = [
  {
    label: 'All',
    value: 'all'
  },
  {
    label: 'Upcoming',
    value: 'upcoming'
  },
  {
    label: 'Previous',
    value: 'previous'
  }
]

const currentOrder = computed(() => {
  return orderStore.getOrderById(selectedOrderId.value)
})

function matchesSearch (order) {
  const query = normalizeSearch(searchText.value)

  if (!query) {
    return true
  }

  const itemText = order.items.map((item) => item.name).join(' ')
  const haystack = normalizeSearch([
    order.orderNumber,
    order.customerName,
    order.customerPhone,
    order.tableNumber,
    order.seatNumber,
    itemText
  ].join(' '))

  return haystack.includes(query)
}

const visibleUpcomingOrders = computed(() => {
  if (statusFilter.value === 'previous') {
    return []
  }

  return orderStore.upcomingOrders.filter(matchesSearch)
})

const visiblePreviousOrders = computed(() => {
  if (statusFilter.value === 'upcoming') {
    return []
  }

  return orderStore.previousOrders.filter(matchesSearch)
})

watch(() => route.query.highlight, (highlightOrderId) => {
  if (
    typeof highlightOrderId === 'string' &&
    orderStore.getOrderById(highlightOrderId)
  ) {
    selectedOrderId.value = highlightOrderId
    dialogOpen.value = true
  }
}, { immediate: true })

watch(dialogOpen, (isOpen) => {
  if (!isOpen && route.query.highlight) {
    const nextQuery = {
      ...route.query
    }

    delete nextQuery.highlight
    router.replace({
      query: nextQuery
    })
  }
})

function viewInvoice (order) {
  selectedOrderId.value = order.id
  dialogOpen.value = true
  router.replace({
    query: {
      ...route.query,
      highlight: order.id
    }
  })
}

function downloadInvoice (order) {
  downloadInvoiceText(order, restaurantStore.profile)
  $q.notify({
    type: 'positive',
    message: `${order.orderNumber} downloaded as text.`
  })
}

function printInvoice (order) {
  const didOpen = openInvoicePrintWindow(order, restaurantStore.profile)

  $q.notify({
    type: didOpen ? 'positive' : 'negative',
    message: didOpen
      ? 'Print dialog opened in a new window.'
      : 'Pop-up was blocked. Please allow pop-ups for printing.'
  })
}

function markCompleted (order) {
  orderStore.markCompleted(order.id)
  $q.notify({
    type: 'positive',
    message: `${order.orderNumber} moved to previous orders.`
  })
}

function confirmComplete (order) {
  $q.dialog({
    title: 'Complete this order?',
    message: `Move ${order.orderNumber} into Previous Orders?`,
    cancel: {
      flat: true
    },
    ok: {
      color: 'positive',
      label: 'Complete'
    },
    persistent: true
  }).onOk(() => {
    markCompleted(order)
  })
}
</script>

<template>
  <q-page class="page-shell app-page">
    <PageHeader
      icon="receipt_long"
      subtitle="Search and filter upcoming or previous invoices, then view, download, print, or complete orders."
      title="Invoice Page"
    />

    <div class="filter-bar">
      <q-input
        v-model="searchText"
        filled
        label="Search orders, phone, table, or item"
        :debounce="180"
      >
        <template #prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-btn-toggle
        v-model="statusFilter"
        class="surface-card q-pa-xs"
        no-caps
        spread
        unelevated
        :options="statusOptions"
      />
    </div>

    <div class="row invoices-layout q-col-gutter-lg">
      <div class="col-12 col-xl-6">
        <q-card class="surface-card">
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="section-eyebrow">Queue</div>
              <h2 class="section-title">Upcoming Orders</h2>
            </div>
            <q-chip color="warning" square text-color="dark">
              {{ visibleUpcomingOrders.length }}
            </q-chip>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <transition-group
              v-if="visibleUpcomingOrders.length"
              name="list-stagger"
              tag="div"
              class="row q-col-gutter-md"
            >
              <div
                v-for="order in visibleUpcomingOrders"
                :key="order.id"
                class="col-12"
              >
                <q-card class="surface-card order-card">
                  <q-card-section class="row items-start no-wrap">
                    <div class="col">
                      <div class="section-eyebrow">{{ order.orderNumber }}</div>
                      <div class="order-card__title heading-font">{{ order.customerName }}</div>
                      <div class="order-card__meta q-mt-sm">
                        {{ formatDateTime(order.createdAt) }}
                      </div>
                    </div>

                    <q-chip color="warning" square text-color="dark">
                      {{ formatCurrency(order.total) }}
                    </q-chip>
                  </q-card-section>

                  <q-card-section class="q-pt-none">
                    <div class="summary-list">
                      <div class="summary-list__item">
                        <strong>Table {{ order.tableNumber }}</strong> • Seat {{ order.seatNumber }}
                      </div>
                      <div class="summary-list__item">
                        {{ order.customerPhone }}
                      </div>
                      <div class="summary-list__item">
                        {{ order.items.map((item) => item.name).join(', ') }}
                      </div>
                    </div>
                  </q-card-section>

                  <q-card-actions align="right" class="q-pa-md wrap q-gutter-sm">
                    <q-btn flat icon="visibility" no-caps label="View Invoice" @click="viewInvoice(order)" />
                    <q-btn flat icon="download" no-caps label="Download" @click="downloadInvoice(order)" />
                    <q-btn flat icon="print" no-caps label="Print" @click="printInvoice(order)" />
                    <q-btn color="positive" flat icon="done_all" no-caps label="Complete" @click="confirmComplete(order)" />
                  </q-card-actions>
                </q-card>
              </div>
            </transition-group>

            <EmptyState
              v-else
              icon="schedule"
              subtitle="Newly submitted orders will appear here first, sorted from newest to oldest."
              title="No upcoming orders"
            />
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-xl-6">
        <q-card class="surface-card">
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="section-eyebrow">History</div>
              <h2 class="section-title">Previous Orders</h2>
            </div>
            <q-chip color="positive" square text-color="white">
              {{ visiblePreviousOrders.length }}
            </q-chip>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <transition-group
              v-if="visiblePreviousOrders.length"
              name="list-stagger"
              tag="div"
              class="row q-col-gutter-md"
            >
              <div
                v-for="order in visiblePreviousOrders"
                :key="order.id"
                class="col-12"
              >
                <q-card class="surface-card order-card">
                  <q-card-section class="row items-start no-wrap">
                    <div class="col">
                      <div class="section-eyebrow">{{ order.orderNumber }}</div>
                      <div class="order-card__title heading-font">{{ order.customerName }}</div>
                      <div class="order-card__meta q-mt-sm">
                        {{ formatDateTime(order.createdAt) }}
                      </div>
                    </div>

                    <q-chip color="positive" square text-color="white">
                      {{ formatCurrency(order.total) }}
                    </q-chip>
                  </q-card-section>

                  <q-card-section class="q-pt-none">
                    <div class="summary-list">
                      <div class="summary-list__item">
                        <strong>Table {{ order.tableNumber }}</strong> • Seat {{ order.seatNumber }}
                      </div>
                      <div class="summary-list__item">
                        {{ order.customerPhone }}
                      </div>
                      <div class="summary-list__item">
                        {{ order.items.map((item) => item.name).join(', ') }}
                      </div>
                    </div>
                  </q-card-section>

                  <q-card-actions align="right" class="q-pa-md wrap q-gutter-sm">
                    <q-btn flat icon="visibility" no-caps label="View Invoice" @click="viewInvoice(order)" />
                    <q-btn flat icon="download" no-caps label="Download" @click="downloadInvoice(order)" />
                    <q-btn flat icon="print" no-caps label="Print" @click="printInvoice(order)" />
                  </q-card-actions>
                </q-card>
              </div>
            </transition-group>

            <EmptyState
              v-else
              icon="history"
              subtitle="Completed orders will move here from the upcoming queue."
              title="No previous orders"
            />
          </q-card-section>
        </q-card>
      </div>
    </div>

    <InvoiceDialog
      v-model="dialogOpen"
      :order="currentOrder"
      :restaurant="restaurantStore.profile"
      @complete="confirmComplete"
      @download="downloadInvoice"
      @print="printInvoice"
    />
  </q-page>
</template>
