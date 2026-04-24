import { formatCurrency, formatDateTime } from './formatters'

function getRestaurantSnapshot (restaurant) {
  return restaurant || {
    name: 'Restaurant profile not configured',
    address: 'Add restaurant address in setup',
    phone: 'Add restaurant phone in setup',
    branches: []
  }
}

function escapeHtml (value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function buildInvoiceText (order, restaurant) {
  const restaurantSnapshot = getRestaurantSnapshot(restaurant)
  const lineItems = order.items
    .map((item) => {
      return `${item.name} x${item.quantity} @ ${formatCurrency(item.price)} = ${formatCurrency(item.lineTotal)}`
    })
    .join('\n')

  return [
    restaurantSnapshot.name,
    restaurantSnapshot.address,
    restaurantSnapshot.phone,
    restaurantSnapshot.branches?.length
      ? `Branches: ${restaurantSnapshot.branches.join(', ')}`
      : 'Branches: N/A',
    '',
    `Invoice: ${order.orderNumber}`,
    `Date: ${formatDateTime(order.createdAt)}`,
    '',
    `Customer: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `Table: ${order.tableNumber}`,
    `Seat: ${order.seatNumber}`,
    '',
    'Items',
    lineItems,
    '',
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    `Total: ${formatCurrency(order.total)}`
  ].join('\n')
}

function buildInvoiceHtml (order, restaurant) {
  const restaurantSnapshot = getRestaurantSnapshot(restaurant)
  const rows = order.items
    .map((item) => {
      return `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.category || 'General')}</td>
          <td>${item.quantity}</td>
          <td>${formatCurrency(item.price)}</td>
          <td>${formatCurrency(item.lineTotal)}</td>
        </tr>
      `
    })
    .join('')

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(order.orderNumber)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #1d1d1d;
            margin: 32px;
          }
          .header,
          .meta,
          .customer {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            margin-bottom: 24px;
          }
          .panel {
            flex: 1;
          }
          h1, h2, h3, p {
            margin: 0 0 8px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 24px;
          }
          th,
          td {
            border: 1px solid #d0d0d0;
            padding: 10px;
            text-align: left;
          }
          .totals {
            margin-top: 20px;
            text-align: right;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="panel">
            <h1>${escapeHtml(restaurantSnapshot.name)}</h1>
            <p>${escapeHtml(restaurantSnapshot.address)}</p>
            <p>${escapeHtml(restaurantSnapshot.phone)}</p>
            <p>${escapeHtml(restaurantSnapshot.branches?.join(', ') || 'No branches listed')}</p>
          </div>
          <div class="panel">
            <h2>Invoice</h2>
            <p>${escapeHtml(order.orderNumber)}</p>
            <p>${escapeHtml(formatDateTime(order.createdAt))}</p>
          </div>
        </div>

        <div class="customer">
          <div class="panel">
            <h3>Customer</h3>
            <p>${escapeHtml(order.customerName)}</p>
            <p>${escapeHtml(order.customerPhone)}</p>
          </div>
          <div class="panel">
            <h3>Dining</h3>
            <p>Table ${escapeHtml(order.tableNumber)}</p>
            <p>Seat ${escapeHtml(order.seatNumber)}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Line Total</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="totals">
          <p>Subtotal: ${formatCurrency(order.subtotal)}</p>
          <p><strong>Total: ${formatCurrency(order.total)}</strong></p>
        </div>
      </body>
    </html>
  `
}

export function downloadInvoiceText (order, restaurant) {
  if (typeof window === 'undefined') {
    return
  }

  const fileName = `${order.orderNumber.toLowerCase()}.txt`
  const blob = new Blob([buildInvoiceText(order, restaurant)], {
    type: 'text/plain;charset=utf-8'
  })
  const objectUrl = window.URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = objectUrl
  link.download = fileName
  link.click()

  window.URL.revokeObjectURL(objectUrl)
}

export function openInvoicePrintWindow (order, restaurant) {
  if (typeof window === 'undefined') {
    return false
  }

  const printWindow = window.open('', '_blank', 'width=960,height=720')

  if (!printWindow) {
    return false
  }

  printWindow.document.open()
  printWindow.document.write(buildInvoiceHtml(order, restaurant))
  printWindow.document.close()
  printWindow.focus()

  window.setTimeout(() => {
    printWindow.print()
  }, 250)

  return true
}
