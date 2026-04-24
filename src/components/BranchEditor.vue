<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue'])

const draft = ref('')
const editingIndex = ref(-1)

const branches = computed(() => props.modelValue || [])

function pushUpdate (nextBranches) {
  emit('update:modelValue', nextBranches)
}

function resetEditor () {
  draft.value = ''
  editingIndex.value = -1
}

function startEdit (branch, index) {
  draft.value = branch
  editingIndex.value = index
}

function saveBranch () {
  const value = String(draft.value || '').trim()

  if (!value) {
    return
  }

  const normalizedValue = value.toLowerCase()
  const nextBranches = [...branches.value]
  const duplicateIndex = nextBranches.findIndex((branch) => {
    return branch.toLowerCase() === normalizedValue
  })

  if (duplicateIndex > -1 && duplicateIndex !== editingIndex.value) {
    return
  }

  if (editingIndex.value > -1) {
    nextBranches.splice(editingIndex.value, 1, value)
  }
  else {
    nextBranches.push(value)
  }

  pushUpdate(nextBranches)
  resetEditor()
}

function removeBranch (index) {
  const nextBranches = branches.value.filter((_, currentIndex) => currentIndex !== index)
  pushUpdate(nextBranches)

  if (editingIndex.value === index) {
    resetEditor()
  }
}
</script>

<template>
  <div>
    <div class="row items-center q-col-gutter-sm">
      <div class="col">
        <q-input
          v-model="draft"
          filled
          label="Branch name"
          maxlength="40"
          @keyup.enter="saveBranch"
        >
          <template #append>
            <q-icon name="store" />
          </template>
        </q-input>
      </div>

      <div class="col-auto">
        <q-btn
          class="gradient-button"
          no-caps
          unelevated
          :label="editingIndex > -1 ? 'Update' : 'Add'"
          @click="saveBranch"
        />
      </div>

      <div v-if="editingIndex > -1" class="col-auto">
        <q-btn
          flat
          no-caps
          label="Cancel"
          @click="resetEditor"
        />
      </div>
    </div>

    <div class="row q-gutter-sm q-mt-md">
      <q-chip
        v-for="(branch, index) in branches"
        :key="`${branch}-${index}`"
        class="branch-chip"
        clickable
        removable
        @click="startEdit(branch, index)"
        @remove="removeBranch(index)"
      >
        {{ branch }}
      </q-chip>
    </div>
  </div>
</template>
