import { AppError } from '~/core/errors/app-error'
import { ACTION_LABELS, applyTransition, cancellationBlockReason, type OrderAction } from '~/features/orders/domain/order'
import type { NotificationType } from '~/features/notifications/domain/notification'
import { appendAudit, enqueueNotification, moveStock, orderEvent, type FlowContext } from './flow-context'

const NOTIFY: Partial<Record<OrderAction, NotificationType>> = {
  process: 'order_preparing', mark_ready: 'order_ready_for_pickup', ship: 'order_shipped', cancel: 'order_cancelled',
}

export function transitionOrder(ctx: FlowContext, orderId: string, action: OrderAction, reason?: string) {
  const order = ctx.db.orders.find(o => o.id === orderId)
  if (!order) throw new AppError('NOT_FOUND', 'Pedido no encontrado.')
  if (action === 'cancel') {
    const blocked = cancellationBlockReason(order)
    if (blocked) throw new AppError('CONFLICT', blocked)
    if (!reason?.trim() || reason.trim().length < 5) throw new AppError('VALIDATION', 'Indica el motivo de la cancelación.', { reason: 'Mínimo 5 caracteres' })
  }
  const next = applyTransition(order, action)
  if (action === 'cancel') {
    if (order.stockReserved) {
      for (const l of order.lines) moveStock(ctx, l.variantId, 'release', l.quantity, { orderId: order.id, note: 'Cancelación de pedido pendiente' })
      order.stockReserved = false
    }
    for (const a of ctx.db.payments.filter(p => p.orderId === order.id && ['pending', 'processing'].includes(p.status))) {
      a.status = 'cancelled'
      a.updatedAt = ctx.clock.nowIso()
      a.history.push({ at: a.updatedAt, status: 'cancelled', note: 'Cancelado junto con el pedido' })
    }
  }
  Object.assign(order, next)
  orderEvent(ctx, order, `transition:${action}`, action === 'cancel' ? `Pedido cancelado. Motivo: ${reason!.trim()}` : ACTION_LABELS[action])
  const notify = NOTIFY[action]
  if (notify) enqueueNotification(ctx, notify, order)
  appendAudit(ctx, `order.${action}`, order.orderNumber)
  return order
}

export function addOrderNote(ctx: FlowContext, orderId: string, text: string) {
  const order = ctx.db.orders.find(o => o.id === orderId)
  if (!order) throw new AppError('NOT_FOUND', 'Pedido no encontrado.')
  const t = text.trim()
  if (t.length < 2 || t.length > 500) throw new AppError('VALIDATION', 'La nota debe tener entre 2 y 500 caracteres.', { note: 'Entre 2 y 500 caracteres' })
  order.notes.push({ at: ctx.clock.nowIso(), author: ctx.actor.name, text: t })
  appendAudit(ctx, 'order.note_added', order.orderNumber)
  return order
}
