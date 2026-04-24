<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import EmptyState from '@/components/EmptyState.vue'
import ItemCard from '@/components/ItemCard.vue'
import ItemFormDialog from '@/components/ItemFormDialog.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useItemStore } from '@/stores/itemStore'
import { normalizeSearch } from '@/utils/formatters'

const $q = useQuasar()
const itemStore = useItemStore()

const dialogOpen = ref(false)
const editingItem = ref(null)
const searchText = ref('')
const categoryFilter = ref('All categories')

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

function openCreateDialog () {
  editingItem.value = null
  dialogOpen.value = true
}

function openEditDialog (item) {
  editingItem.value = item
  dialogOpen.value = true
}

function saveItem (payload) {
  if (editingItem.value) {
    itemStore.updateItem(editingItem.value.id, payload)
    $q.notify({
      type: 'positive',
      message: 'Menu item updated.'
    })
  }
  else {
    itemStore.addItem(payload)
    $q.notify({
      type: 'positive',
      message: 'Menu item added.'
    })
  }

  dialogOpen.value = false
  editingItem.value = null
}

function deleteItem (item) {
  $q.dialog({
    title: 'Delete item?',
    message: `Remove "${item.name}" from the saved menu list?`,
    cancel: {
      flat: true
    },
    ok: {
      color: 'negative',
      label: 'Delete'
    },
    persistent: true
  }).onOk(() => {
    itemStore.deleteItem(item.id)
    $q.notify({
      type: 'positive',
      message: 'Menu item deleted.'
    })
  })
}
</script>

<template>
  <q-page class="page-shell app-page">
    <PageHeader
      icon="inventory_2"
      subtitle="Create, edit, delete, and filter menu items that will appear in the ordering flow."
      title="All Items"
    >
      <template #actions>
        <q-btn
          class="gradient-button"
          icon="add"
          label="Add Item"
          no-caps
          unelevated
          @click="openCreateDialog"
        />
      </template>
    </PageHeader>

    <div class="inline-stats">
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ itemStore.items.length }}</div>
        <div class="metric-card__label">Saved menu items</div>
      </q-card>
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ itemStore.categories.length }}</div>
        <div class="metric-card__label">Unique categories</div>
      </q-card>
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ filteredItems.length }}</div>
        <div class="metric-card__label">Visible after filters</div>
      </q-card>
    </div>

    <div class="filter-bar">
      <q-input
        v-model="searchText"
        filled
        label="Search by name or category"
        :debounce="180"
      >
        <template #prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-select
        v-model="categoryFilter"
        filled
        label="Filter category"
        :options="categoryOptions"
      />
    </div>

    <transition-group
      v-if="filteredItems.length"
      class="row items-grid q-col-gutter-md"
      name="list-stagger"
      tag="div"
    >
      <div
        v-for="item in filteredItems"
        :key="item.id"
        class="col-12 col-sm-6 col-xl-4"
      >
        <ItemCard
          :item="item"
          @delete="deleteItem"
          @edit="openEditDialog"
        />
      </div>
    </transition-group>

    <EmptyState
      v-else-if="itemStore.items.length"
      icon="filter_alt_off"
      subtitle="Try clearing the search text or category filter to see more saved items."
      title="No items match the current filters"
    />

    <EmptyState
      v-else
      icon="restaurant_menu"
      subtitle="Add your first menu item to start building restaurant orders."
      title="The menu is empty"
    >
      <q-btn
        class="gradient-button q-mt-sm"
        icon="add"
        label="Add First Item"
        no-caps
        unelevated
        @click="openCreateDialog"
      />
    </EmptyState>

    <ItemFormDialog
      v-model="dialogOpen"
      :categories="itemStore.categories"
      :item="editingItem"
      @save="saveItem"
    />
  </q-page>
</template>
