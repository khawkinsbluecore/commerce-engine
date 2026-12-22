import { AppError } from '~/core/errors/app-error'
import { canReserve } from '~/features/inventory/domain/inventory'
import { canRetryPayment, type DemoPaymentOutcome, type PaymentAttempt } from '~/features/payments/domain/payment'
import type { PaymentStatus } from '~/features/orders/domain/order'
import { enqueueNotification, moveStock, orderEvent, type FlowContext } from './flow-context'

function getOrder(ctx: FlowContext, orderId: string) {
  const order = ctx.db.orders.find(o => o.id === orderId)
  if (!order) throw new AppError('NOT_FOUND', 'Pedido no encontrado.')
  return order
}

const attemptsOf = (ctx: FlowContext, orderId: string) => ctx.db.payments.filter(p => p.orderId === orderId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))

function setAttemptStatus(ctx: FlowContext, a: PaymentAttempt, status: PaymentStatus, note: string) {
  a.status = status
  a.updatedAt = ctx.clock.nowIso()
  a.history.push({ at: a.updatedAt, status, note })
}

/** Releases reservations of unpaid pending orders whose reservation expired. Exactly once per reservation. */
export function expireReservations(ctx: FlowContext) {
  const now = ctx.clock.now()
  for (const o of ctx.db.orders) {
    if (o.status !== 'pending' || !o.stockReserved || o.paymentStatus === 'succeeded' || now <= new Date(o.reservationExpiresAt)) continue
    for (const l of o.lines) moveStock(ctx, l.variantId, 'release', l.quantity, { orderId: o.id, note: 'Reserva vencida' })
    o.stockReserved = false
    for (const a of attemptsOf(ctx, o.id)) if (a.status === 'pending' || a.status === 'processing') setAttemptStatus(ctx, a, 'expired', 'Intento expirado junto con la reserva')
    o.paymentStatus = 'expired'
    orderEvent(ctx, o, 'reservation_expired', 'La reserva de stock venció y se liberó')
  }
}

/** Starts (or returns) the single effective payment attempt for an order. */
export function startPayment(ctx: FlowContext, orderId: string, idempotencyKey: string, channelAvailable: boolean): PaymentAttempt {
  expireReservations(ctx)
  const order = getOrder(ctx, orderId)
  const attempts = attemptsOf(ctx, orderId)
  const sameKey = attempts.find(a => a.idempotencyKey === idempotencyKey)
  if (sameKey && !['failed', 'expired', 'cancelled'].includes(sameKey.status)) return sameKey
  const succeeded = attempts.find(a => a.status === 'succeeded')
  if (succeeded) return succeeded
  const open = attempts.find(a => a.status === 'pending' || a.status === 'processing')
  if (open) return open
  if (order.status !== 'pending') throw new AppError('CONFLICT', 'El pedido ya no admite pagos.')
  if (!canRetryPayment(attempts)) throw new AppError('PAYMENT_PENDING')
  if (!channelAvailable) throw new AppError('PAYMENT_UNAVAILABLE')
  if (!order.stockReserved) {
    if (!order.lines.every(l => { const p = ctx.db.inventory.find(i => i.variantId === l.variantId); return p && canReserve(p, l.quantity) })) throw new AppError('STOCK_CHANGED', 'Ya no hay stock suficiente para reintentar este pedido.')
    for (const l of order.lines) moveStock(ctx, l.variantId, 'reserve', l.quantity, { orderId: order.id, note: 'Reserva readquirida para reintento' })
    order.stockReserved = true
    order.reservationExpiresAt = new Date(ctx.clock.now().getTime() + ctx.db.config.reservationTtlMinutes * 60_000).toISOString()
    orderEvent(ctx, order, 'reservation_reacquired', 'Reserva readquirida para nuevo intento de pago')
  }
  const now = ctx.clock.nowIso()
  const attempt: PaymentAttempt = {
    id: ctx.ids.next('pay'), orderId, orderNumber: order.orderNumber, provider: 'yappy-demo', status: 'pending', amountMinor: order.totalMinor, currency: 'USD',
    idempotencyKey: sameKey ? `${idempotencyKey}:${attempts.length}` : idempotencyKey, history: [{ at: now, status: 'pending', note: 'Intento creado en el simulador (sin tráfico a Yappy)' }], createdAt: now, updatedAt: now,
  }
  ctx.db.payments.push(attempt)
  order.paymentStatus = 'pending'
  orderEvent(ctx, order, 'payment_started', `Intento de pago demo ${attempt.id} iniciado`)
  return attempt
}

/** Mock provider decision. `offline` simulates a communication failure: nothing changes, UI shows "verificando". */
export function simulateOutcome(ctx: FlowContext, attemptId: string, outcome: DemoPaymentOutcome): PaymentAttempt {
  const attempt = ctx.db.payments.find(p => p.id === attemptId)
  if (!attempt) throw new AppError('NOT_FOUND', 'Intento de pago no encontrado.')
  if (outcome === 'offline') throw new AppError('NETWORK', 'Falla de comunicación simulada. El estado del pago no pudo verificarse.')
  if (attempt.status === 'succeeded') return attempt // repeated success event: no duplicated effects
  if (!['pending', 'processing'].includes(attempt.status)) throw new AppError('CONFLICT', 'Este intento ya finalizó.')
  const order = getOrder(ctx, attempt.orderId)
  if (outcome === 'pending') {
    setAttemptStatus(ctx, attempt, 'processing', 'El proveedor demo reporta pago en verificación')
    order.paymentStatus = 'processing'
    orderEvent(ctx, order, 'payment_processing', 'Pago en verificación')
  } else if (outcome === 'rejected') {
    attempt.failureReason = 'Rechazado por el simulador (fondos insuficientes ficticios)'
    setAttemptStatus(ctx, attempt, 'failed', attempt.failureReason)
    order.paymentStatus = 'failed'
    orderEvent(ctx, order, 'payment_failed', 'Pago rechazado; el pedido sigue pendiente y admite reintento')
  } else if (outcome === 'timeout') {
    attempt.failureReason = 'Tiempo de espera agotado en el simulador'
    setAttemptStatus(ctx, attempt, 'expired', attempt.failureReason)
    order.paymentStatus = 'expired'
    orderEvent(ctx, order, 'payment_expired', 'Intento de pago expirado; admite reintento')
  } else {
    confirmPayment(ctx, attempt)
  }
  return attempt
}

/** Reconciliation: consumes reservation once, confirms order, counts promotion usage once, notifies once. */
function confirmPayment(ctx: FlowContext, attempt: PaymentAttempt) {
  const order = getOrder(ctx, attempt.orderId)
  if (order.status === 'cancelled') throw new AppError('CONFLICT', 'El pedido fue cancelado; el pago no puede confirmarse.')
  if (!order.stockReserved && !order.stockConsumed) {
    for (const l of order.lines) moveStock(ctx, l.variantId, 'reserve', l.quantity, { orderId: order.id, note: 'Reserva previa a confirmación' })
    order.stockReserved = true
  }
  attempt.providerRef = `YDEMO-${attempt.id.slice(-6).toUpperCase()}`
  setAttemptStatus(ctx, attempt, 'succeeded', 'Pago confirmado por el adaptador mock')
  if (!order.stockConsumed) {
    for (const l of order.lines) moveStock(ctx, l.variantId, 'consume', l.quantity, { orderId: order.id })
    order.stockConsumed = true
    order.stockReserved = false
  }
  if (order.promotionId && !order.promotionUsageCounted) {
    const promo = ctx.db.promotions.find(p => p.id === order.promotionId)
    if (promo) promo.usageCount += 1
    order.promotionUsageCounted = true
  }
  order.paymentStatus = 'succeeded'
  order.status = 'confirmed'
  order.paidAt = attempt.updatedAt
  orderEvent(ctx, order, 'payment_succeeded', `Pago confirmado (ref. ${attempt.providerRef})`)
  enqueueNotification(ctx, 'payment_confirmed', order)
}

export const paymentAttemptsForOrder = attemptsOf
