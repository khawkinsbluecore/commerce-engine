import type { FulfillmentStatus, OrderStatus, PaymentStatus } from '~/features/orders/domain/order'

export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info'
export const orderTone = (s: OrderStatus): Tone => (s === 'completed' || s === 'confirmed' ? 'success' : s === 'cancelled' ? 'danger' : s === 'processing' ? 'info' : 'warning')
export const paymentTone = (s: PaymentStatus): Tone => (s === 'succeeded' ? 'success' : s === 'failed' || s === 'expired' ? 'danger' : s === 'cancelled' ? 'neutral' : 'warning')
export const fulfillmentTone = (s: FulfillmentStatus): Tone => (s === 'delivered' ? 'success' : s === 'cancelled' ? 'neutral' : s === 'unfulfilled' ? 'neutral' : 'info')
export const download = (name: string, content: string, type = 'text/csv') => {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url)
}
