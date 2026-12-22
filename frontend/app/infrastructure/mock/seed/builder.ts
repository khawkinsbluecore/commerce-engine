import type { Clock, IdGenerator } from '~/core/ports/runtime'
import { generateCombinations, type Product, type ProductOption } from '~/features/products/domain/product'
import type { InventoryMovement, InventoryPosition } from '~/features/inventory/domain/inventory'
import type { Asset } from '~/features/media/domain/media'
import type { Page, Section } from '~/features/storefront/domain/content'
import type { NotificationTemplate } from '~/features/notifications/domain/notification'
import { ROLE_PRESETS, type StaffUser } from '~/features/security/domain/security'
import { slugify } from '~/core/utils/format'
import type { DemoDataset } from '../dataset'
import { placeOrder, quote } from '~/commerce-flows/checkout.flow'
import { simulateOutcome, startPayment } from '~/commerce-flows/payment.flow'
import { transitionOrder } from '~/commerce-flows/order.flow'
import type { FlowContext } from '~/commerce-flows/flow-context'


export const seedIds = (prefix: string): IdGenerator => {
  let n = 0
  return { next: (p: string) => `${p}_${prefix}${(n++).toString(36)}` }
}
export const fixedClock = (t: number): Clock & { set(t: number): void } => {
  let time = t
  return { now: () => new Date(time), nowIso: () => new Date(time).toISOString(), set: (x: number) => { time = x } }
}

export const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80`
export const pexels = (id: string) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb`

export function asset(id: string, name: string, src: string, altText: string, folder = 'productos', createdAt: string): Asset {
  return { id, name, mimeType: 'image/jpeg', width: 1200, height: 1200, size: 240_000, src, altText, folder, status: 'ready', createdAt }
}

interface ProductSeed {
  id: string; slug?: string; name: string; description: string; highlights?: string[]; categoryIds: string[]; collectionIds?: string[]
  assetIds: string[]; options?: ProductOption[]; skuBase: string; price: (combo: Record<string, string>) => number
  compareAt?: number; stock: (combo: Record<string, string>) => number; status?: Product['status']; taxCategory?: string; featured?: boolean; threshold?: number
  variantAsset?: (combo: Record<string, string>) => string | undefined
}

export function buildProducts(storeId: string, seeds: ProductSeed[], createdAt: string) {
  const products: Product[] = []
  const inventory: InventoryPosition[] = []
  const movements: InventoryMovement[] = []
  for (const s of seeds) {
    const options = s.options ?? []
    const variants = generateCombinations(options).map((combo, i) => {
      const code = Object.values(combo).map(v => slugify(v).replace(/-/g, '').toUpperCase().slice(0, 4)).join('-')
      const id = `${s.id}-v${i}`
      inventory.push({ variantId: id, locationId: 'loc_main', onHand: s.stock(combo), reserved: 0 })
      movements.push({ id: `mov_init_${id}`, variantId: id, locationId: 'loc_main', reason: 'initial', onHandDelta: s.stock(combo), reservedDelta: 0, actorId: 'system', createdAt })
      return { id, productId: s.id, sku: code ? `${s.skuBase}-${code}` : s.skuBase, optionValues: combo, priceMinor: s.price(combo), compareAtPriceMinor: s.compareAt, active: true, assetId: s.variantAsset?.(combo), inventoryPolicy: 'deny' as const }
    })
    products.push({
      id: s.id, storeId, slug: s.slug ?? slugify(s.name), name: s.name, description: s.description, highlights: s.highlights ?? [], categoryIds: s.categoryIds,
      collectionIds: s.collectionIds ?? [], assetIds: s.assetIds, options, variants, status: s.status ?? 'active', taxCategory: s.taxCategory ?? 'standard',
      seo: { title: `${s.name}`, description: s.description.slice(0, 150), indexable: true }, lowStockThreshold: s.threshold ?? 5, featured: s.featured ?? false, createdAt, updatedAt: createdAt,
    })
  }
  return { products, inventory, movements }
}

export function page(id: string, slug: string, kind: Page['kind'], title: string, sections: Section[], at: string, seoDescription: string): Page {
  return { id, slug, kind, published: { title, sections }, draft: { title, sections: structuredClone(sections) }, hasUnpublishedChanges: false, seo: { title, description: seoDescription, indexable: kind !== 'legal' }, updatedAt: at, publishedAt: at }
}

const legalNote = 'Texto de demostración. Debe revisarse con asesoría legal panameña antes de operar con datos o ventas reales.'
export function legalPages(storeName: string, contact: string, at: string): Page[] {
  const t = (id: string, slug: string, title: string, paragraphs: string[]) =>
    page(id, slug, 'legal', title, [{ type: 'richText', id: `${id}-s1`, visible: true, heading: title, paragraphs: [...paragraphs, legalNote] }], at, `${title} de ${storeName}`)
  return [
    t('pg_privacy', 'privacidad', 'Política de privacidad', [
      `${storeName} (responsable ficticio) trata los datos de contacto y entrega únicamente para gestionar pedidos, soporte y, si lo autorizas por separado, comunicaciones promocionales.`,
      'No solicitamos cédula, fecha de nacimiento ni datos sensibles. El carrito se guarda en tu navegador sin datos personales.',
      `Puedes ejercer tus derechos de acceso, rectificación, cancelación, oposición y portabilidad escribiendo a ${contact} o desde la página de derechos.`]),
    t('pg_terms', 'terminos', 'Términos y condiciones', ['Los precios se muestran en USD e incluyen el desglose de cargos antes de confirmar.', 'La confirmación de pedido de esta demo no es una factura fiscal.']),
    t('pg_shipping', 'entregas', 'Política de entregas', ['Ofrecemos retiro en tienda y entrega local según cobertura configurada. Los plazos son estimados, no garantizados.']),
    t('pg_returns', 'devoluciones', 'Cambios y devoluciones', ['Puedes solicitar cambios dentro del plazo informado por el comercio. Las devoluciones monetarias no se procesan en esta demo.']),
    t('pg_rights', 'derechos', 'Derechos del titular de datos', ['Acceso, rectificación, cancelación, oposición y portabilidad, según la Ley 81 de 2019 y su reglamento, en lo aplicable.', 'Invitados pueden usar el formulario público de contacto.']),
  ]
}

export function defaultTemplates(at: string): NotificationTemplate[] {
  const t = (type: NotificationTemplate['type'], subject: string, body: string): NotificationTemplate => ({ id: `tpl_${type}`, type, channel: 'email', subject, body, enabled: true, updatedAt: at })
  return [
    t('order_received', 'Recibimos tu pedido {{orderNumber}}', 'Hola, {{storeName}} recibió tu pedido {{orderNumber}} por {{totalFormatted}}. Estado: {{status}}.'),
    t('payment_confirmed', 'Pago confirmado – {{orderNumber}}', 'Confirmamos el pago de tu pedido {{orderNumber}} por {{totalFormatted}}. Esta confirmación no es una factura fiscal.'),
    t('order_preparing', 'Estamos preparando {{orderNumber}}', 'Tu pedido {{orderNumber}} está en preparación en {{storeName}}.'),
    t('order_ready_for_pickup', '{{orderNumber}} está listo para retirar', 'Tu pedido {{orderNumber}} está listo para retirar en {{storeName}}.'),
    t('order_shipped', '{{orderNumber}} va en camino', 'Tu pedido {{orderNumber}} fue enviado. Estado: {{status}}.'),
    t('order_cancelled', 'Pedido {{orderNumber}} cancelado', 'Tu pedido {{orderNumber}} fue cancelado. Si tienes dudas, contáctanos.'),
  ]
}

export function staffUsers(domain: string, at: string): StaffUser[] {
  return [
    { id: 'usr_owner', name: 'Olga Demo (Owner)', email: `owner@${domain}`, roleId: 'role_owner', status: 'active', lastSeenAt: at },
    { id: 'usr_catalog', name: 'Carlos Demo (Catálogo)', email: `catalogo@${domain}`, roleId: 'role_catalog', status: 'active', lastSeenAt: at },
    { id: 'usr_operator', name: 'Paula Demo (Operaciones)', email: `operaciones@${domain}`, roleId: 'role_operator', status: 'active', lastSeenAt: at },
    { id: 'usr_analyst', name: 'Andrés Demo (Análisis)', email: `analisis@${domain}`, roleId: 'role_analyst', status: 'active', lastSeenAt: at },
  ]
}
export const defaultRoles = () => structuredClone(ROLE_PRESETS)

export interface HistorySeed { daysAgo: number; lines: [string, number][]; methodId: string; coupon?: string; outcome: 'success' | 'rejected' | 'pending' | 'none'; advance?: ('process' | 'mark_ready' | 'ship' | 'deliver' | 'complete')[]; cancel?: boolean; customer: { name: string; email: string }; accountCustomerId?: string; address?: { province: string; district: string } }

/** Generates realistic history by running the same flows the UI uses, at past timestamps. */
export function runHistory(db: DemoDataset, baseTime: number, seeds: HistorySeed[]) {
  const clock = fixedClock(baseTime)
  const ctx: FlowContext = { db, clock, ids: seedIds(`h${db.config.storeId.slice(0, 2)}`), actor: { id: 'usr_operator', name: 'Paula Demo (Operaciones)' }, scenario: { notificationFailure: false } }
  seeds.forEach((s, i) => {
    clock.set(baseTime - s.daysAgo * 86_400_000 + (i % 5) * 3_600_000)
    const cart = { lines: s.lines.map(([variantId, quantity]) => ({ variantId, quantity })), couponCode: s.coupon, shippingMethodId: s.methodId, address: s.address, cartVersion: 1 }
    const q = (ctx.db.shippingMethods.find(m => m.id === s.methodId)?.type === 'delivery')
      ? { ...cart } : cart
    const fullAddress = s.address ? { ...s.address, corregimiento: 'Bella Vista', line1: 'Calle Ficticia 123, Edificio Demo', reference: 'Frente al parque demo' } : undefined
    const quoteResult = placeOrderQuote(ctx, q)
    const order = placeOrder(ctx, { cart: q, expectedTotalMinor: quoteResult, quoteExpiresAt: new Date(clock.now().getTime() + 60_000).toISOString(), contact: { ...s.customer, phone: '+507 6000-0000' }, address: fullAddress, marketingOptIn: i % 3 === 0, acceptTerms: true, accountCustomerId: s.accountCustomerId }, `seed-${db.config.storeId}-${i}`)
    if (s.outcome !== 'none') {
      const attempt = startPayment(ctx, order.id, `seed-pay-${i}`, true)
      simulateOutcome(ctx, attempt.id, s.outcome)
    }
    for (const a of s.advance ?? []) { clock.set(clock.now().getTime() + 3_600_000); transitionOrder(ctx, order.id, a) }
    if (s.cancel) transitionOrder(ctx, order.id, 'cancel', 'Cliente solicitó cancelar (demo)')
  })
  db.audit = []
}
function placeOrderQuote(ctx: FlowContext, cart: Parameters<typeof quote>[1]) {
  return quote(ctx, cart).quote.totalMinor
}
