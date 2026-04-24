export const STORAGE_KEYS = Object.freeze({
  authUsers: 'rmp_pos_auth_users',
  authSession: 'rmp_pos_auth_session',
  restaurant: 'rmp_pos_restaurant',
  items: 'rmp_pos_items',
  orders: 'rmp_pos_orders',
  theme: 'rmp_pos_theme'
})

function cloneFallback (fallback) {
  if (Array.isArray(fallback)) {
    return [...fallback]
  }

  if (fallback && typeof fallback === 'object') {
    return JSON.parse(JSON.stringify(fallback))
  }

  return fallback
}

function storageAvailable () {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function readStorage (key, fallback) {
  if (!storageAvailable()) {
    return cloneFallback(fallback)
  }

  try {
    const rawValue = window.localStorage.getItem(key)
    return rawValue ? JSON.parse(rawValue) : cloneFallback(fallback)
  }
  catch (error) {
    console.warn(`Unable to read local storage key "${key}".`, error)
    return cloneFallback(fallback)
  }
}

export function writeStorage (key, value) {
  if (!storageAvailable()) {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  }
  catch (error) {
    console.warn(`Unable to write local storage key "${key}".`, error)
  }
}

export function removeStorage (key) {
  if (!storageAvailable()) {
    return
  }

  try {
    window.localStorage.removeItem(key)
  }
  catch (error) {
    console.warn(`Unable to remove local storage key "${key}".`, error)
  }
}
