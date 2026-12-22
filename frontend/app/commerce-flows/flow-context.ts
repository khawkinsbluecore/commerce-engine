import type { Clock, IdGenerator } from '~/core/ports/runtime'
import type { DemoDataset } from '~/infrastructure/mock/dataset'
import { AppError } from '~/core/errors/app-error'
import { consume, release, reserve, adjust, type MovementReason } from '~/features/inventory/domain/inventory'
import { formatMoney } from '~/core/utils/money'
import { NOTIFICATION_TYPE_LABELS, maskRecipient, renderTemplate, type NotificationType } from '~/features/notifications/domain/notification'
import { buyerStatusLabel, type Order } from '~/features/orders/domain/order'

export interface FlowActor { id: string; name: string }
export interface FlowContext {
  db: DemoDataset
  clock: Clock
  ids: IdGenerator
  actor: FlowActor
  scenario: { notificationFailure: boolean }
}

export const SYSTEM_ACTOR: FlowActor = { id: 'system', name: 'Sistema demo' }

function position(ctx: FlowContext, variantId: string) {
  const p = ctx.db.inventory.find(i => i.variantId === variantId)
  if (!p) throw new AppError('STOCK_CHANGED', 'Variante sin inventario registrado.')
  return p
}

/** Applies a stock operation to the single demo location and records an immutable ledger movement. */
export function moveStock(ctx: FlowContext, variantId: string, op: 'reserve' | 'release' | 'consume' | 'adjust', qty: number, extra: { orderId?: string; reason?: MovementReason; note?: string } = {}) {
  const current = position(ctx, variantId)
  const next = op === 'reserve' ? reserve(current, qty) : op === 'release' ? release(current, qty) : op === 'consume' ? consume(current, qty) : adjust(current, qty)
  Object.assign(current, next)
  const reason: MovementReason = extra.reason ?? (op === 'reserve' ? 'reservation' : op === 'release' ? 'reservation_release' : op === 'consume' ? 'sale' : qty > 0 ? 'adjustment_in' : 'adjustment_out')
  ctx.db.movements.unshift({
    id: ctx.ids.next('mov'), variantId, locationId: current.locationId, reason,
    onHandDelta: op === 'consume' ? -qty : op === 'adjust' ? qty : 0,
    reservedDelta: op === 'reserve' ? qty : op === 'release' || op === 'consume' ? -qty : 0,
    orderId: extra.orderId, note: extra.note, actorId: ctx.actor.id, createdAt: ctx.clock.nowIso(),
  })
}

export function appendAudit(ctx: FlowContext, action: string, subjectRef: string, result: 'ok' | 'denied' | 'error' = 'ok') {
  ctx.db.audit.unshift({ id: ctx.ids.next('aud'), actorId: ctx.actor.id, actorName: ctx.actor.name, action, subjectRef, result, createdAt: ctx.clock.nowIso() })
}

export function orderEvent(ctx: FlowContext, order: Order, type: string, message: string) {
  order.events.push({ at: ctx.clock.nowIso(), type, message, actor: ctx.actor.name })
  order.updatedAt = ctx.clock.nowIso()
}

/** One notification per (order, type); a simulated failure never reverts the order. */
export function enqueueNotification(ctx: FlowContext, type: NotificationType, order: Order, dedupeKey = `${order.id}:${type}`) {
  if (ctx.db.notificationLogs.some(l => l.dedupeKey === dedupeKey)) return
  const tpl = ctx.db.templates.find(t => t.type === type)
  if (!tpl?.enabled) return
  const vars = { orderNumber: order.orderNumber, status: buyerStatusLabel(order), storeName: ctx.db.config.name, totalFormatted: formatMoney(order.totalMinor) }
  const failed = ctx.scenario.notificationFailure
  ctx.db.notificationLogs.unshift({
    id: ctx.ids.next('ntf'), dedupeKey, type, channel: 'email', orderId: order.id, orderNumber: order.orderNumber,
    recipientMasked: maskRecipient(order.contact.email), subject: renderTemplate(tpl.subject, vars), body: renderTemplate(tpl.body, vars),
    status: failed ? 'simulated_failed' : 'simulated_sent', failureReason: failed ? 'Fallo simulado del proveedor (escenario demo)' : undefined, createdAt: ctx.clock.nowIso(),
  })
  orderEvent(ctx, order, 'notification', `Notificación demo "${NOTIFICATION_TYPE_LABELS[type]}" ${failed ? 'falló (simulado)' : 'registrada (no se envió correo real)'}`)
}
