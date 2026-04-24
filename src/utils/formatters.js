export function createId (prefix = 'id') {
  const uniqueValue = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.round(Math.random() * 100000)}`

  return `${prefix}-${uniqueValue}`
}

export function createOrderNumber () {
  const datePart = new Date().toISOString().slice(2, 10).replaceAll('-', '')
  const randomPart = Math.floor(Math.random() * 900 + 100)

  return `ORD-${datePart}-${randomPart}`
}

export function roundCurrency (value) {
  return Number((Number(value) || 0).toFixed(2))
}

export function formatCurrency (value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(Number(value) || 0)
}

export function formatDateTime (value) {
  if (!value) {
    return 'N/A'
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

export function normalizeSearch (value) {
  return String(value || '').trim().toLowerCase()
}
