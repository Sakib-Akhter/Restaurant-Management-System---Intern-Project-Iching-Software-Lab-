import { createApp } from 'vue'
import { Dark, Dialog, Notify, Quasar } from 'quasar'
import iconSet from 'quasar/icon-set/material-icons'
import lang from 'quasar/lang/en-US'
import '@quasar/extras/material-icons/material-icons.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'
import '@fontsource/outfit/600.css'
import '@fontsource/outfit/700.css'
import 'quasar/src/css/index.sass'
import './styles/app.scss'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/authStore'
import { useItemStore } from './stores/itemStore'
import { useOrderStore } from './stores/orderStore'
import { pinia } from './stores/pinia'
import { useRestaurantStore } from './stores/restaurantStore'
import { useThemeStore } from './stores/themeStore'

const app = createApp(App)

app.use(pinia)

const authStore = useAuthStore(pinia)
const restaurantStore = useRestaurantStore(pinia)
const itemStore = useItemStore(pinia)
const orderStore = useOrderStore(pinia)
const themeStore = useThemeStore(pinia)

authStore.hydrate()
restaurantStore.hydrate()
itemStore.hydrate()
orderStore.hydrate()

app.use(Quasar, {
  plugins: {
    Dark,
    Dialog,
    Notify
  },
  iconSet,
  lang,
  config: {
    notify: {
      position: 'top-right',
      timeout: 2200,
      progress: true,
      actions: [
        {
          icon: 'close',
          color: 'white'
        }
      ]
    }
  }
})

themeStore.hydrate()

app.use(router)
app.mount('#app')
