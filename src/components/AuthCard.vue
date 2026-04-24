<script setup>
import { reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'

const emit = defineEmits(['success'])

const $q = useQuasar()
const authStore = useAuthStore()

const mode = ref('login')
const isSubmitting = ref(false)
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)
const loginFormRef = ref(null)
const registerFormRef = ref(null)

const loginForm = reactive({
  email: '',
  password: ''
})

const registerForm = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const requiredRule = (value) => {
  return Boolean(String(value || '').trim()) || 'This field is required.'
}

const emailRule = (value) => {
  return /\S+@\S+\.\S+/.test(String(value || '').trim()) || 'Enter a valid email.'
}

const passwordRule = (value) => {
  return String(value || '').length >= 6 || 'Use at least 6 characters.'
}

const confirmRule = (value) => {
  return value === registerForm.password || 'Passwords must match.'
}

function resetRegisterForm () {
  registerForm.name = ''
  registerForm.email = ''
  registerForm.password = ''
  registerForm.confirmPassword = ''
  registerForm.phone = ''
}

async function handleLogin () {
  const isValid = await loginFormRef.value.validate()

  if (!isValid) {
    return
  }

  isSubmitting.value = true
  const result = authStore.login(loginForm)
  isSubmitting.value = false

  if (!result.ok) {
    $q.notify({
      type: 'negative',
      message: result.message
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: `Welcome back, ${result.user.name}.`
  })
  emit('success', result.user)
}

async function handleRegister () {
  const isValid = await registerFormRef.value.validate()

  if (!isValid) {
    return
  }

  isSubmitting.value = true
  const result = authStore.register(registerForm)

  if (!result.ok) {
    isSubmitting.value = false
    $q.notify({
      type: 'negative',
      message: result.message
    })
    return
  }

  const loginResult = authStore.login({
    email: registerForm.email,
    password: registerForm.password
  })

  isSubmitting.value = false

  if (!loginResult.ok) {
    $q.notify({
      type: 'negative',
      message: 'Registration succeeded, but auto-login failed.'
    })
    return
  }

  resetRegisterForm()
  $q.notify({
    type: 'positive',
    message: 'Registration complete. You are signed in now.'
  })
  emit('success', loginResult.user)
}
</script>

<template>
  <q-card class="surface-card elevated-card">
    <q-card-section class="q-pa-lg">
      <div class="auth-card__top row items-start justify-between no-wrap">
        <div>
          <p class="section-eyebrow">Local-first access</p>
          <h2 class="auth-card__title">
            {{ mode === 'login' ? 'Welcome back to service.' : 'Create a staff account.' }}
          </h2>
          <p class="auth-card__subtitle">
            {{
              mode === 'login'
                ? 'Only registered team members can access the POS dashboard.'
                : 'Register once in this card, then continue straight to restaurant setup.'
            }}
          </p>
        </div>

        <q-btn-toggle
          v-model="mode"
          class="auth-card__toggle"
          no-caps
          spread
          unelevated
          :options="[
            { label: 'Login', value: 'login' },
            { label: 'Register', value: 'register' }
          ]"
        />
      </div>

      <transition mode="out-in" name="card-switch">
        <q-form
          v-if="mode === 'login'"
          key="login"
          ref="loginFormRef"
          class="q-gutter-md q-mt-lg"
          @submit.prevent="handleLogin"
        >
          <q-input
            v-model="loginForm.email"
            filled
            label="Email"
            lazy-rules
            type="email"
            :rules="[requiredRule, emailRule]"
          />

          <q-input
            v-model="loginForm.password"
            filled
            label="Password"
            lazy-rules
            :rules="[requiredRule, passwordRule]"
            :type="showLoginPassword ? 'text' : 'password'"
          >
            <template #append>
              <q-btn
                dense
                flat
                :icon="showLoginPassword ? 'visibility_off' : 'visibility'"
                round
                @click="showLoginPassword = !showLoginPassword"
              />
            </template>
          </q-input>

          <q-btn
            class="gradient-button full-width"
            :loading="isSubmitting"
            no-caps
            size="lg"
            type="submit"
            unelevated
            label="Enter Dashboard"
          />
        </q-form>

        <q-form
          v-else
          key="register"
          ref="registerFormRef"
          class="q-gutter-md q-mt-lg"
          @submit.prevent="handleRegister"
        >
          <q-input
            v-model="registerForm.name"
            filled
            label="Full name"
            lazy-rules
            :rules="[requiredRule]"
          />

          <q-input
            v-model="registerForm.email"
            filled
            label="Email"
            lazy-rules
            type="email"
            :rules="[requiredRule, emailRule]"
          />

          <q-input
            v-model="registerForm.phone"
            filled
            label="Phone"
            lazy-rules
            type="tel"
            :rules="[requiredRule]"
          />

          <q-input
            v-model="registerForm.password"
            filled
            label="Password"
            lazy-rules
            :rules="[requiredRule, passwordRule]"
            :type="showRegisterPassword ? 'text' : 'password'"
          >
            <template #append>
              <q-btn
                dense
                flat
                :icon="showRegisterPassword ? 'visibility_off' : 'visibility'"
                round
                @click="showRegisterPassword = !showRegisterPassword"
              />
            </template>
          </q-input>

          <q-input
            v-model="registerForm.confirmPassword"
            filled
            label="Confirm password"
            lazy-rules
            :rules="[requiredRule, confirmRule]"
            :type="showConfirmPassword ? 'text' : 'password'"
          >
            <template #append>
              <q-btn
                dense
                flat
                :icon="showConfirmPassword ? 'visibility_off' : 'visibility'"
                round
                @click="showConfirmPassword = !showConfirmPassword"
              />
            </template>
          </q-input>

          <q-btn
            class="gradient-button full-width"
            :loading="isSubmitting"
            no-caps
            size="lg"
            type="submit"
            unelevated
            label="Register and Continue"
          />
        </q-form>
      </transition>
    </q-card-section>
  </q-card>
</template>
