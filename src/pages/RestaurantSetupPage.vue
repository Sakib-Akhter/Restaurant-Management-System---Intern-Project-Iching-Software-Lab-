<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import BranchEditor from '@/components/BranchEditor.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useRestaurantStore } from '@/stores/restaurantStore'
import { useThemeStore } from '@/stores/themeStore'
import { formatDateTime } from '@/utils/formatters'

const $q = useQuasar()
const restaurantStore = useRestaurantStore()
const themeStore = useThemeStore()

const formRef = ref(null)
const logoFile = ref(null)
const isEditing = ref(!restaurantStore.profile)

const form = reactive({
  name: '',
  logoDataUrl: '',
  address: '',
  phone: '',
  branches: []
})

const profile = computed(() => restaurantStore.profile)
const themeLabel = computed(() => themeStore.isDark ? 'Dark' : 'Light')

const requiredRule = (value) => {
  return Boolean(String(value || '').trim()) || 'This field is required.'
}

function createFormState (currentProfile = null) {
  return {
    name: currentProfile?.name || '',
    logoDataUrl: currentProfile?.logoDataUrl || '',
    address: currentProfile?.address || '',
    phone: currentProfile?.phone || '',
    branches: [...(currentProfile?.branches || [])]
  }
}

watch(() => restaurantStore.profile, (currentProfile) => {
  Object.assign(form, createFormState(currentProfile))

  if (!currentProfile) {
    isEditing.value = true
  }
}, { immediate: true })

function resetForm () {
  Object.assign(form, createFormState(restaurantStore.profile))
  logoFile.value = null

  if (restaurantStore.profile) {
    isEditing.value = false
  }
}

function startEdit () {
  Object.assign(form, createFormState(restaurantStore.profile))
  isEditing.value = true
}

function convertFileToDataUrl (file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function handleLogoChange (file) {
  const selectedFile = Array.isArray(file) ? file[0] : file

  if (!selectedFile) {
    form.logoDataUrl = ''
    return
  }

  form.logoDataUrl = await convertFileToDataUrl(selectedFile)
}

async function saveRestaurant () {
  const isValid = await formRef.value.validate()

  if (!isValid) {
    return
  }

  restaurantStore.saveRestaurant(form)
  isEditing.value = false
  logoFile.value = null

  $q.notify({
    type: 'positive',
    message: 'Restaurant profile saved locally.'
  })
}

function deleteRestaurant () {
  $q.dialog({
    title: 'Delete restaurant info?',
    message: 'This clears the saved restaurant profile from local storage.',
    cancel: {
      flat: true
    },
    ok: {
      color: 'negative',
      label: 'Delete'
    },
    persistent: true
  }).onOk(() => {
    restaurantStore.clearRestaurant()
    Object.assign(form, createFormState())
    logoFile.value = null
    isEditing.value = true

    $q.notify({
      type: 'positive',
      message: 'Restaurant profile deleted.'
    })
  })
}
</script>

<template>
  <q-page class="page-shell app-page">
    <PageHeader
      icon="storefront"
      subtitle="Configure the restaurant identity, logo, branches, and quick navigation for the POS workspace."
      title="Restaurant Setup"
    >
      <template #actions>
        <div class="quick-nav">
          <q-btn class="gradient-button" icon="inventory_2" label="All Items" no-caps to="/items" unelevated />
          <q-btn color="primary" flat icon="point_of_sale" label="Orders" no-caps to="/orders" />
          <q-btn color="primary" flat icon="receipt_long" label="Invoices" no-caps to="/invoices" />
        </div>
      </template>
    </PageHeader>

    <div class="inline-stats">
      <q-card class="surface-card metric-card">
        <div class="metric-card__value">
          {{ profile ? 'Ready' : 'Pending' }}
        </div>
        <div class="metric-card__label">Restaurant profile status</div>
      </q-card>

      <q-card class="surface-card metric-card">
        <div class="metric-card__value">
          {{ profile?.branches?.length || 0 }}
        </div>
        <div class="metric-card__label">Saved branch names</div>
      </q-card>

      <q-card class="surface-card metric-card">
        <div class="metric-card__value">{{ themeLabel }}</div>
        <div class="metric-card__label">Current dashboard theme</div>
      </q-card>
    </div>

    <div class="row setup-grid q-col-gutter-lg">
      <div class="col-12 col-lg-7">
        <q-card v-if="isEditing" class="surface-card elevated-card">
          <q-card-section>
            <div class="section-eyebrow">Profile editor</div>
            <h2 class="section-title">
              {{ profile ? 'Update restaurant information' : 'Add your restaurant profile' }}
            </h2>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <q-form
              ref="formRef"
              class="q-gutter-md"
              @submit.prevent="saveRestaurant"
            >
              <q-input
                v-model="form.name"
                filled
                label="Restaurant name"
                lazy-rules
                :rules="[requiredRule]"
              />

              <div class="row items-center q-col-gutter-md">
                <div class="col-12 col-md-8">
                  <q-file
                    v-model="logoFile"
                    accept="image/*"
                    clearable
                    filled
                    label="Upload logo"
                    @clear="form.logoDataUrl = ''"
                    @update:model-value="handleLogoChange"
                  />
                </div>

                <div class="col-12 col-md-4">
                  <div class="logo-preview">
                    <q-img
                      v-if="form.logoDataUrl"
                      :src="form.logoDataUrl"
                      fit="cover"
                      height="100%"
                      width="100%"
                    />
                    <q-icon v-else name="photo_camera" size="32px" />
                  </div>
                </div>
              </div>

              <q-input
                v-model="form.address"
                autogrow
                filled
                label="Address"
                lazy-rules
                :rules="[requiredRule]"
              />

              <q-input
                v-model="form.phone"
                filled
                label="Phone number"
                lazy-rules
                type="tel"
                :rules="[requiredRule]"
              />

              <div>
                <div class="section-eyebrow q-mb-sm">Branch names</div>
                <BranchEditor v-model="form.branches" />
              </div>

              <div class="row justify-end q-gutter-sm q-pt-sm">
                <q-btn
                  flat
                  no-caps
                  :label="profile ? 'Cancel' : 'Reset'"
                  @click="resetForm"
                />
                <q-btn
                  class="gradient-button"
                  no-caps
                  type="submit"
                  unelevated
                  label="Save Restaurant"
                />
              </div>
            </q-form>
          </q-card-section>
        </q-card>

        <q-card v-else class="surface-card elevated-card">
          <q-card-section class="row items-start no-wrap q-col-gutter-md">
            <div class="col-auto">
              <div class="logo-preview">
                <q-img
                  v-if="profile?.logoDataUrl"
                  :src="profile.logoDataUrl"
                  fit="cover"
                  height="100%"
                  width="100%"
                />
                <span v-else class="heading-font text-h5">
                  {{ profile?.name?.charAt(0)?.toUpperCase() || 'R' }}
                </span>
              </div>
            </div>

            <div class="col">
              <div class="section-eyebrow">Saved profile</div>
              <h2 class="section-title">{{ profile?.name }}</h2>
              <p class="hero-note q-mt-sm">
                Keep this information updated so invoices always include the latest restaurant branding and branch details.
              </p>
            </div>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <div class="summary-list">
              <div class="summary-list__item">
                <div class="section-eyebrow">Address</div>
                <div>{{ profile?.address }}</div>
              </div>

              <div class="summary-list__item">
                <div class="section-eyebrow">Phone number</div>
                <div>{{ profile?.phone }}</div>
              </div>

              <div class="summary-list__item">
                <div class="section-eyebrow">Branches</div>
                <div>{{ profile?.branches?.join(', ') || 'No branches added' }}</div>
              </div>

              <div class="summary-list__item">
                <div class="section-eyebrow">Last updated</div>
                <div>{{ formatDateTime(profile?.updatedAt) }}</div>
              </div>
            </div>
          </q-card-section>

          <q-card-actions align="right" class="q-pa-md q-gutter-sm">
            <q-btn flat icon="edit" no-caps label="Edit" @click="startEdit" />
            <q-btn color="negative" flat icon="delete" no-caps label="Delete" @click="deleteRestaurant" />
          </q-card-actions>
        </q-card>
      </div>

      <div class="col-12 col-lg-5">
        <q-card class="surface-card q-mb-lg">
          <q-card-section>
            <div class="section-eyebrow">Quick navigation</div>
            <h2 class="section-title">Jump straight into operations</h2>
            <p class="hero-note q-mt-sm">
              Once the restaurant profile is ready, continue with menu setup, live ordering, and invoice review.
            </p>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <div class="quick-nav">
              <q-btn class="gradient-button" icon="inventory_2" label="Manage Items" no-caps to="/items" unelevated />
              <q-btn color="primary" flat icon="point_of_sale" label="Create Order" no-caps to="/orders" />
              <q-btn color="primary" flat icon="receipt_long" label="View Invoices" no-caps to="/invoices" />
            </div>
          </q-card-section>
        </q-card>

        <EmptyState
          v-if="!profile"
          icon="tips_and_updates"
          subtitle="Add the restaurant profile first so invoices and dashboard branding show the correct details."
          title="Profile is not saved yet"
        />
      </div>
    </div>
  </q-page>
</template>
