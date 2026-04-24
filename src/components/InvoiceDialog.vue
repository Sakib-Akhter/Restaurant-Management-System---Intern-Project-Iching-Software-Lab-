<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import InvoicePreview from './InvoicePreview.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  order: {
    type: Object,
    default: null
  },
  restaurant: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'download', 'print', 'complete'])

const $q = useQuasar()

const dialogModel = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  }
})
</script>

<template>
  <q-dialog v-model="dialogModel" :maximized="$q.screen.lt.md">
    <q-card class="surface-card elevated-card invoice-dialog">
      <q-bar class="invoice-dialog__bar">
        <div class="text-weight-bold">
          {{ order ? order.orderNumber : 'Invoice' }}
        </div>
        <q-space />
        <q-btn dense flat icon="close" round v-close-popup />
      </q-bar>

      <q-card-section class="invoice-dialog__body">
        <InvoicePreview
          v-if="order"
          :order="order"
          :restaurant="restaurant"
        />
      </q-card-section>

      <q-separator />

      <q-card-actions align="right" class="q-pa-md wrap q-gutter-sm">
        <q-btn
          flat
          icon="download"
          no-caps
          label="Download Text"
          @click="$emit('download', order)"
        />
        <q-btn
          flat
          icon="print"
          no-caps
          label="Print Invoice"
          @click="$emit('print', order)"
        />
        <q-btn
          v-if="order?.status === 'upcoming'"
          color="positive"
          icon="done_all"
          no-caps
          outline
          label="Complete Order"
          @click="$emit('complete', order)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
