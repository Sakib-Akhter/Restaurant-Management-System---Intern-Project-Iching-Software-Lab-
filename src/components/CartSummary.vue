<script setup>
import { computed, ref } from 'vue'
import { formatCurrency } from '@/utils/formatters'

const props = defineProps({
  cartItems: {
    type: Array,
    default: () => []
  },
  customer: {
    type: Object,
    required: true
  },
  subtotal: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },
  disabled: {
    type: Boolean,
    default: false
  },
  submitting: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:customer',
  'increment',
  'decrement',
  'remove',
  'submit',
  'clear'
])

const formRef = ref(null)

const totalQuantity = computed(() => {
  return props.cartItems.reduce((sum, item) => sum + item.quantity, 0)
})

const requiredRule = (value) => {
  return Boolean(String(value || '').trim()) || 'This field is required.'
}

function updateField (field, value) {
  emit('update:customer', {
    ...props.customer,
    [field]: value
  })
}

async function handleSubmit () {
  const isValid = await formRef.value.validate()

  if (!isValid) {
    return
  }

  emit('submit')
}
</script>

<template>
  <q-card class="surface-card elevated-card cart-summary">
    <q-card-section class="row items-start no-wrap">
      <div>
        <div class="section-eyebrow">Live ticket</div>
        <h2 class="section-title">Order Summary</h2>
      </div>

      <q-space />

      <div class="text-right">
        <q-chip class="soft-chip" square>
          {{ totalQuantity }} item{{ totalQuantity === 1 ? '' : 's' }}
        </q-chip>
        <div v-if="cartItems.length" class="q-mt-sm">
          <q-btn
            dense
            flat
            icon="delete_sweep"
            no-caps
            label="Clear"
            @click="$emit('clear')"
          />
        </div>
      </div>
    </q-card-section>

    <q-separator />

    <q-card-section>
      <q-list v-if="cartItems.length" separator>
        <q-item
          v-for="line in cartItems"
          :key="line.itemId"
          class="cart-line"
        >
          <q-item-section>
            <div class="cart-line__name">{{ line.name }}</div>
            <div class="cart-line__meta">
              {{ line.category }} • {{ formatCurrency(line.price) }} each
            </div>
          </q-item-section>

          <q-item-section side>
            <div class="row items-center no-wrap q-gutter-xs">
              <q-btn
                dense
                flat
                icon="remove"
                round
                @click="$emit('decrement', line.itemId)"
              />
              <q-chip class="soft-chip" dense square>
                {{ line.quantity }}
              </q-chip>
              <q-btn
                dense
                flat
                icon="add"
                round
                @click="$emit('increment', line.itemId)"
              />
              <q-btn
                color="negative"
                dense
                flat
                icon="close"
                round
                @click="$emit('remove', line.itemId)"
              />
            </div>
            <div class="text-right text-weight-bold q-mt-sm">
              {{ formatCurrency(line.lineTotal) }}
            </div>
          </q-item-section>
        </q-item>
      </q-list>

      <div v-else class="text-center q-py-lg muted-text">
        Select menu cards on the left to build the order.
      </div>

      <q-separator class="q-my-lg" />

      <q-form
        ref="formRef"
        class="q-gutter-md"
        @submit.prevent="handleSubmit"
      >
        <q-input
          :model-value="customer.customerName"
          filled
          label="Customer name"
          lazy-rules
          :rules="[requiredRule]"
          @update:model-value="updateField('customerName', $event)"
        />

        <q-input
          :model-value="customer.customerPhone"
          filled
          label="Phone number"
          lazy-rules
          type="tel"
          :rules="[requiredRule]"
          @update:model-value="updateField('customerPhone', $event)"
        />

        <div class="row q-col-gutter-md">
          <div class="col-6">
            <q-input
              :model-value="customer.tableNumber"
              filled
              label="Table number"
              lazy-rules
              :rules="[requiredRule]"
              @update:model-value="updateField('tableNumber', $event)"
            />
          </div>

          <div class="col-6">
            <q-input
              :model-value="customer.seatNumber"
              filled
              label="Seat number"
              lazy-rules
              :rules="[requiredRule]"
              @update:model-value="updateField('seatNumber', $event)"
            />
          </div>
        </div>

        <div class="summary-list q-mt-lg">
          <div class="summary-list__item row items-center justify-between">
            <span>Subtotal</span>
            <strong>{{ formatCurrency(subtotal) }}</strong>
          </div>
          <div class="summary-list__item row items-center justify-between">
            <span>Total</span>
            <strong>{{ formatCurrency(total) }}</strong>
          </div>
        </div>

        <q-btn
          class="gradient-button full-width q-mt-lg"
          :disable="disabled || !cartItems.length"
          :loading="submitting"
          no-caps
          size="lg"
          type="submit"
          unelevated
          label="Submit Order"
        />
      </q-form>
    </q-card-section>
  </q-card>
</template>
