<script setup>
import { formatCurrency } from '@/utils/formatters'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  selectable: {
    type: Boolean,
    default: false
  },
  selected: {
    type: Boolean,
    default: false
  },
  quantity: {
    type: Number,
    default: 0
  },
  showActions: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['select', 'edit', 'delete'])

function handleSelect () {
  if (props.selectable) {
    emit('select', props.item)
  }
}
</script>

<template>
  <q-card
    :class="{
      'item-card--interactive': selectable,
      'item-card--selected': selected
    }"
    class="item-card surface-card"
    @click="handleSelect"
  >
    <q-card-section class="row items-start no-wrap">
      <div class="col">
        <div class="item-card__category text-caption text-uppercase">
          {{ item.category }}
        </div>
        <div class="item-card__name heading-font">
          {{ item.name }}
        </div>
      </div>

      <q-badge
        v-if="selected && quantity"
        class="item-card__badge"
        color="primary"
      >
        x{{ quantity }}
      </q-badge>
    </q-card-section>

    <q-card-section class="q-pt-none row items-end">
      <div class="col">
        <div class="item-card__price">
          {{ formatCurrency(item.price) }}
        </div>
        <div v-if="selectable" class="item-card__hint q-mt-xs">
          Tap card to add into the live order.
        </div>
      </div>

      <div v-if="showActions" class="col-auto row no-wrap q-gutter-xs">
        <q-btn
          dense
          flat
          icon="edit"
          round
          @click.stop="$emit('edit', item)"
        />
        <q-btn
          color="negative"
          dense
          flat
          icon="delete"
          round
          @click.stop="$emit('delete', item)"
        />
      </div>
    </q-card-section>
  </q-card>
</template>
