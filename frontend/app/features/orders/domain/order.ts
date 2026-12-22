import type { Minor } from '~/core/utils/money'
import type { LineSnapshot } from '~/features/checkout/domain/quote'
import type { DeliveryAddress } from '~/features/shipping/domain/shipping'
import { AppError } from '~/core/errors/app-error'

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed' | 'expired' | 'cancelled'
export type FulfillmentStatus = 'unfulfilled' | 'preparing' | 'ready_for_pickup' | 'shipped' | 'delivered' | 'cancelled'
export type OrderAction = 'process' | 'mark_ready' | 'ship' | 'deliver' | 'complete' | 'cancel'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = { pending: 'Pendiente de pago', confirmed: 'Pagado', processing: 'Procesándose', completed: 'Completado', cancelled: 'Cancelado' }
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = { pending: 'Pendiente', processing: 'En verificación', succeeded: 'Confirmado', failed: 'Rechazado', expired: 'Expirado', cancelled: 'Cancelado' }
export const FULFILLMENT_LABELS: Record<FulfillmentStatus, string> = { unfulfilled: 'Sin preparar', preparing: 'En preparación', ready_for_pickup: 'Listo para retirar', shipped: 'Enviado', delivered: 'Entregado', cancelled: 'Cancelado' }
export const ACTION_LABELS: Record<OrderAction, string> = { process: 'Procesar', mark_ready: 'Marcar listo para retiro', ship: 'Marcar enviado', deliver: 'Marcar entregado', complete: 'Completar entrega', cancel: 'Cancelar pedido pendiente' }

export interface OrderEvent { at: string; type: string; message: string; actor: string }
export interface OrderContact { name: string; email: string; phone?: string }
export interface Order {
  id: string
  storeId: string
  orderNumber: string
  customerId?: string
  accountCustomerId?: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  lines: LineSnapshot[]
  subtotalMinor: Minor
  discountMinor: Minor
  promotionId?: string
  promotionName?: string
  shippingMinor: Minor
  taxMinor: Minor
  taxIncluded: boolean
  totalMinor: Minor
  currency: 'USD'
  delivery: { type: 'pickup' | 'delivery'; methodId: string; methodName: string; etaText: string; address?: DeliveryAddress; pickupAddress?: string }
  contact: OrderContact
  policyAcceptances: { terms: string; privacy: string; returns: string; acceptedAt: string }
  marketingOptIn: boolean
  idempotencyKey: string
  stockReserved: boolean
  stockConsumed: boolean
  promotionUsageCounted: boolean
  buyerToken?: string
  reservationExpiresAt: string
  paidAt?: string
  notes: { at: string; author: string; text: string }[]
  events: OrderEvent[]
  createdAt: string
  updatedAt: string
}

export function allowedActions(o: Order): OrderAction[] {
  if (o.status === 'cancelled' || o.status === 'completed') return []
  if (o.paymentStatus !== 'succeeded') return o.status === 'pending' ? ['cancel'] : []
  switch (o.fulfillmentStatus) {
    case 'unfulfilled': return ['process']
    case 'preparing': return o.delivery.type === 'pickup' ? ['mark_ready'] : ['ship']
    case 'ready_for_pickup': return ['complete']
    case 'shipped': return ['deliver']
    default: return []
  }
}

export function cancellationBlockReason(o: Order): string | undefined {
  if (o.paymentStatus === 'succeeded' && o.status !== 'cancelled' && o.status !== 'completed')
    return 'El pedido ya está pagado: cancelarlo requiere un flujo de devolución (fuera del alcance de esta fase).'
  return undefined
}

/** Returns the next state for a valid transition; throws for invalid ones (use-case level guard). */
export function applyTransition(o: Order, action: OrderAction): Pick<Order, 'status' | 'fulfillmentStatus' | 'paymentStatus'> {
  if (!allowedActions(o).includes(action)) throw new AppError('CONFLICT', `La acción "${ACTION_LABELS[action]}" no está permitida en el estado actual.`)
  switch (action) {
    case 'process': return { status: 'processing', fulfillmentStatus: 'preparing', paymentStatus: o.paymentStatus }
    case 'mark_ready': return { status: 'processing', fulfillmentStatus: 'ready_for_pickup', paymentStatus: o.paymentStatus }
    case 'ship': return { status: 'processing', fulfillmentStatus: 'shipped', paymentStatus: o.paymentStatus }
    case 'deliver':
    case 'complete': return { status: 'completed', fulfillmentStatus: 'delivered', paymentStatus: o.paymentStatus }
    case 'cancel': return { status: 'cancelled', fulfillmentStatus: 'cancelled', paymentStatus: o.paymentStatus === 'succeeded' ? o.paymentStatus : 'cancelled' }
  }
}

/** Buyer-facing combined label. */
export function buyerStatusLabel(o: Pick<Order, 'status' | 'paymentStatus' | 'fulfillmentStatus'>): string {
  if (o.status === 'cancelled') return 'Cancelado'
  if (o.paymentStatus !== 'succeeded') return 'Pendiente de pago'
  if (o.fulfillmentStatus === 'ready_for_pickup') return 'Listo para retirar'
  if (o.fulfillmentStatus === 'shipped') return 'Enviado'
  if (o.fulfillmentStatus === 'delivered') return 'Entregado'
  if (o.fulfillmentStatus === 'preparing') return 'Procesándose'
  return 'Pagado'
}
