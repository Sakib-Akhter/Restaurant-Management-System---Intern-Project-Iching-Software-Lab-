<script setup>
import { computed, reactive, ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  item: {
    type: Object,
    default: null
  },
  categories: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'save'])

const formRef = ref(null)
const form = reactive({
  name: '',
  category: '',
  price: ''
})

const dialogModel = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const dialogTitle = computed(() => {
  return props.item ? 'Edit Menu Item' : 'Add Menu Item'
})

const requiredRule = (value) => {
  return Boolean(String(value || '').trim()) || 'This field is required.'
}

const priceRule = (value) => {
  return Number(value) > 0 || 'Price must be greater than zero.'
}

function syncForm () {
  form.name = props.item?.name || ''
  form.category = props.item?.category || ''
  form.price = props.item?.price || ''
}

watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    syncForm()
  }
})

watch(() => props.item, () => {
  if (props.modelValue) {
    syncForm()
  }
})

async function handleSubmit () {
  const isValid = await formRef.value.validate()

  if (!isValid) {
    return
  }

  emit('save', {
    name: form.name,
    category: form.category,
    price: Number(form.price)
  })
  dialogModel.value = false
}
</script>

<template>
  <q-dialog v-model="dialogModel">
    <q-card class="surface-card" style="width: 520px; max-width: calc(100vw - 24px)">
      <q-card-section>
        <div class="section-eyebrow">Menu Management</div>
        <h3 class="section-title">{{ dialogTitle }}</h3>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <q-form
          ref="formRef"
          class="q-gutter-md"
          @submit.prevent="handleSubmit"
        >
          <q-input
            v-model="form.name"
            filled
            label="Item name"
            lazy-rules
            :rules="[requiredRule]"
          />

          <q-select
            v-model="form.category"
            filled
            fill-input
            hide-selected
            input-debounce="0"
            label="Category"
            :options="categories"
            use-input
            new-value-mode="add-unique"
            :rules="[requiredRule]"
          />

          <q-input
            v-model="form.price"
            filled
            label="Price"
            lazy-rules
            min="0"
            step="0.01"
            type="number"
            :rules="[requiredRule, priceRule]"
          />

          <div class="row justify-end q-gutter-sm">
            <q-btn
              flat
              no-caps
              label="Cancel"
              @click="dialogModel = false"
            />
            <q-btn
              class="gradient-button"
              no-caps
              type="submit"
              unelevated
              :label="props.item ? 'Save Changes' : 'Add Item'"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
