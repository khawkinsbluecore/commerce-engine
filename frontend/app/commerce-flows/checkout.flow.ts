import { AppError } from '~/core/errors/app-error'
import { hasCapability, resolveCapabilities } from '~/core/config/capabilities'
import { available } from '~/features/inventory/domain/inventory'
import { calculateQuote, type QuoteContext, type QuoteInput } from '~/features/checkout/domain/quote'
import { addressSchema, contactSchema } from '~/features/customers/domain/customer'
import type { DeliveryAddress } from '~/features/shipping/domain/shipping'
import type { Order } from '~/features/orders/domain/order'
import { enqueueNotification, moveStock, orderEvent, type FlowContext } from './flow-context'
import { expireReservations } from './payment.flow'

export interface PlaceOrderInput {
  cart: QuoteInput
  expectedTotalMinor: number
  quoteExpiresAt: string
  contact: { name: string; email: string; phone?: string }
  address?: DeliveryAddress
  marketingOptIn: boolean
  acceptTerms: boolean
  accountCustomerId?: string
}

export function capabilitiesOf(ctx: FlowContext) {
  return resolveCapabilities(ctx.db.config.profile, ctx.db.config.capabilityOverrides).resolved
}

export function buildQuoteContext(ctx: FlowContext): QuoteContext {
  const caps = capabilitiesOf(ctx)
  return {
    products: ctx.db.products,
    availableByVariant: new Map(ctx.db.inventory.map(p => [p.variantId, available(p)])),
    promotions: ctx.db.promotions.map(p => ({ ...p, usageCount: p.usageCount + ctx.db.orders.filter(o => o.promotionId === p.id && !o.promotionUsageCounted && o.status === 'pending' && o.stockReserved).length })),
    allowAutomaticPromotions: hasCapability(caps, 'promotions.advancedRules'),
    taxScheme: ctx.db.config.taxScheme,
    shippingMethods: ctx.db.shippingMethods,
    shippingZones: ctx.db.shippingZones,
    useZones: hasCapability(caps, 'shipping.zones'),
    now: ctx.clock.now(),
    ttlMinutes: ctx.db.config.quoteTtlMinutes,
    designs: new Map((ctx.db.designs ?? []).map(d => [d.id, d])),
    personalizationRules: ctx.db.personalization?.rules,
  }
}

export function quote(ctx: FlowContext, input: QuoteInput) {
  return calculateQuote(input, buildQuoteContext(ctx), ctx.ids.next('quo'))
}

/** Idempotent order creation: validates draft, revalidates quote, reserves stock and snapshots lines as one unit. */
export function placeOrder(ctx: FlowContext, input: PlaceOrderInput, idempotencyKey: string): Order {
  const existing = ctx.db.orders.find(o => o.idempotencyKey === idempotencyKey)
  if (existing) return existing
  expireReservations(ctx)
  const fieldErrors: Record<string, string> = {}
  const contact = contactSchema.safeParse(input.contact)
  if (!contact.success) contact.error.issues.forEach(i => { fieldErrors[`contact.${String(i.path[0])}`] = i.message })
  const method = ctx.db.shippingMethods.find(m => m.id === input.cart.shippingMethodId && m.enabled)
  if (!method) fieldErrors.shippingMethodId = 'Selecciona un método de entrega'
  if (method?.type === 'delivery') {
    const addr = addressSchema.safeParse(input.address ?? {})
    if (!addr.success) addr.error.issues.forEach(i => { fieldErrors[`address.${String(i.path[0])}`] = i.message })
  }
  if (!input.acceptTerms) fieldErrors.acceptTerms = 'Debes aceptar los términos para confirmar la compra'
  if (!input.cart.lines.length) fieldErrors.cart = 'El carrito está vacío'
  if (Object.keys(fieldErrors).length) throw new AppError('VALIDATION', undefined, fieldErrors)
  if (ctx.clock.now() > new Date(input.quoteExpiresAt)) throw new AppError('QUOTE_EXPIRED')

  const { quote: q, issues, shippingError } = quote(ctx, input.cart)
  if (issues.length) throw new AppError('STOCK_CHANGED')
  if (shippingError) throw new AppError('VALIDATION', shippingError, { shippingMethodId: shippingError })
  if (input.cart.couponCode && q.couponReason !== 'ok') throw new AppError('VALIDATION', 'El cupón ya no es válido.', { coupon: 'Cupón no válido' })
  if (q.totalMinor !== input.expectedTotalMinor) throw new AppError('CONFLICT', 'El total cambió desde tu revisión. Revisa el nuevo total.')

  ctx.db.counters.order += 1
  const prefix = ctx.db.config.storeId === 'studio-demo-cafe' ? 'SDC' : 'ADH'
  const now = ctx.clock.nowIso()
  const order: Order = {
    id: ctx.ids.next('ord'), storeId: ctx.db.config.storeId, orderNumber: `${prefix}-${String(1000 + ctx.db.counters.order)}`,
    accountCustomerId: input.accountCustomerId, status: 'pending', paymentStatus: 'pending', fulfillmentStatus: 'unfulfilled',
    lines: q.lineSnapshots, subtotalMinor: q.subtotalMinor, discountMinor: q.discountMinor, promotionId: q.promotionId, promotionName: q.promotionName,
    shippingMinor: q.shippingMinor, taxMinor: q.taxMinor, taxIncluded: q.taxIncluded, totalMinor: q.totalMinor, currency: 'USD',
    delivery: { type: method!.type, methodId: method!.id, methodName: method!.name, etaText: method!.etaText, address: method!.type === 'delivery' ? input.address : undefined, pickupAddress: method!.pickupLocation?.address },
    contact: { name: input.contact.name.trim(), email: input.contact.email.trim().toLowerCase(), phone: input.contact.phone?.trim() || undefined },
    policyAcceptances: { ...ctx.db.config.policyVersions, acceptedAt: now }, marketingOptIn: input.marketingOptIn,
    idempotencyKey, stockReserved: false, stockConsumed: false, promotionUsageCounted: false,
    reservationExpiresAt: new Date(ctx.clock.now().getTime() + ctx.db.config.reservationTtlMinutes * 60_000).toISOString(),
    notes: [], events: [], createdAt: now, updatedAt: now,
  }
  for (const l of order.lines) moveStock(ctx, l.variantId, 'reserve', l.quantity, { orderId: order.id })
  order.stockReserved = true
  orderEvent(ctx, order, 'created', 'Pedido creado y stock reservado')

  const accountCustomer = input.accountCustomerId ? ctx.db.customers.find(c => c.id === input.accountCustomerId && c.hasAccount) : undefined
  if (accountCustomer) {
    order.customerId = accountCustomer.id
    accountCustomer.orderIds.push(order.id)
    accountCustomer.updatedAt = now
  } else {
    // Guest purchase: registered per order; identities are not merged by email without future verification.
    const guestId = ctx.ids.next('cus')
    ctx.db.customers.unshift({ id: guestId, name: order.contact.name, email: order.contact.email, phone: order.contact.phone, hasAccount: false, orderIds: [order.id], addresses: [], preferences: { marketingEmail: input.marketingOptIn, orderUpdates: true }, notes: '', createdAt: now, updatedAt: now })
    order.customerId = guestId
  }
  ctx.db.orders.unshift(order)
  enqueueNotification(ctx, 'order_received', order)
  return order
}
