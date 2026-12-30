import { designBaseUnitMinor, designSummary, PRODUCTION_NEXT, validateDesign, type B2BQuote, type Design, type DesignElement, type PersonalizationTemplate, type PriceRules, type ProductionStatus } from '~/features/personalization/domain/personalization'
import { AppError, notFound } from '~/core/errors/app-error'
import type { Clock, IdGenerator, KeyValueStorage } from '~/core/ports/runtime'
import { resolveCapabilities } from '~/core/config/capabilities'
import type { DemoStoreId } from '~/core/config/store-config'
import { can, wouldRemoveLastOwner, type Permission, type Role, type StaffUser } from '~/features/security/domain/security'
import type { Product, Category, Collection, SeoMetadata } from '~/features/products/domain/product'
import { normalizeSku, validateProduct, wouldCreateCycle } from '~/features/products/domain/product'
import { available } from '~/features/inventory/domain/inventory'
import type { QuoteInput } from '~/features/checkout/domain/quote'
import type { OrderAction, Order } from '~/features/orders/domain/order'
import type { DemoPaymentOutcome } from '~/features/payments/domain/payment'
import { promotionSchema, type Promotion } from '~/features/promotions/domain/promotion'
import type { ShippingMethod, ShippingZone } from '~/features/shipping/domain/shipping'
import { brandTokensSchema, checkContrast, type BrandTokens } from '~/features/branding/domain/brand'
import type { PageContent } from '~/features/storefront/domain/content'
import { isSafeCta, sectionCtas } from '~/features/storefront/domain/content'
import { validateFile, type Asset } from '~/features/media/domain/media'
import { validateTemplate, type NotificationTemplate } from '~/features/notifications/domain/notification'
import { aggregate, type DateRange } from '~/features/analytics/domain/analytics'
import { buildSeoEntities } from '~/features/seo/domain/seo'
import { privacyRequestSchema, type Customer, type PrivacyRequest, type PrivacyRequestStatus } from '~/features/customers/domain/customer'
import { maskEmail } from '~/core/utils/format'
import { placeOrder, quote, type PlaceOrderInput } from '~/commerce-flows/checkout.flow'
import { expireReservations, paymentAttemptsForOrder, simulateOutcome, startPayment } from '~/commerce-flows/payment.flow'
import { addOrderNote, transitionOrder } from '~/commerce-flows/order.flow'
import { appendAudit, enqueueNotification, moveStock, SYSTEM_ACTOR, type FlowContext } from '~/commerce-flows/flow-context'
import { datasetKey, type DemoDataset } from './dataset'
import { seedStudioCafe } from './seed/studio-cafe'
import { seedAtelierHome } from './seed/atelier-home'

export interface DemoScenario { latencyMs: number; networkError: boolean; paymentUnavailable: boolean; notificationFailure: boolean; emptyCatalog: boolean }
export interface DemoSession { kind: 'staff' | 'customer'; userId: string; name: string; roleId?: string; permissions: Permission[]; expiresAt: string }
export interface ListQuery { page?: number; pageSize?: number; search?: string; sort?: string; filters?: Record<string, string | undefined> }
export interface PageResult<T> { items: T[]; total: number; page: number; pageSize: number }

export function seedFor(storeId: DemoStoreId, baseTime: number): DemoDataset {
  return storeId === 'studio-demo-cafe' ? seedStudioCafe(baseTime) : seedAtelierHome(baseTime)
}

function paginate<T>(items: T[], q: ListQuery, maxPageSize = 50): PageResult<T> {
  const pageSize = Math.min(Math.max(q.pageSize ?? 20, 1), maxPageSize)
  const page = Math.max(q.page ?? 1, 1)
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize }
}
const matches = (text: string, search?: string) => !search || text.toLowerCase().includes(search.trim().toLowerCase().slice(0, 80))

export interface MockServiceDeps { storeId: DemoStoreId; clock: Clock; ids: IdGenerator; storage?: KeyValueStorage; onChange: () => void; baseTime: number }

export function createMockServices(deps: MockServiceDeps) {
  const restored = (() => {
    const raw = deps.storage?.read(datasetKey(...keyParts())) ?? deps.storage?.read(datasetKey(...keyParts()).replace(':v1:', ':v2:'))
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as DemoDataset
      if (parsed.schemaVersion !== 1 || parsed.config?.storeId !== deps.storeId) return null
      parsed.assets = parsed.assets.filter(a => a.status !== 'temporary')
      const seedHome = seedFor(deps.storeId, deps.baseTime).pages.find(p => p.kind === 'home')
      const home = parsed.pages.find(p => p.kind === 'home')
      if (seedHome && home && !home.published.sections.some(x => x.type === 'testimonials')) {
        const extra = new Set(seedHome.published.sections.filter(x => ['promoSplit', 'testimonials', 'featureTabs'].includes(x.type)).map(x => x.id))
        seedHome.published.sections.forEach((x, i) => { if (extra.has(x.id)) for (const c of [home.published, home.draft]) c.sections.splice(Math.min(i, c.sections.length), 0, structuredClone(x)) })
        const assetIds = new Set(parsed.assets.map(a => a.id))
        parsed.assets.push(...seedFor(deps.storeId, deps.baseTime).assets.filter(a => !assetIds.has(a.id)))
      }
      if (!parsed.personalization) {
        const seed = seedFor(deps.storeId, deps.baseTime)
        Object.assign(parsed, { personalization: seed.personalization, designs: [], productionJobs: [], b2bQuotes: [] })
        for (const p of seed.products) if (!parsed.products.some(x => x.id === p.id)) { parsed.products.push(p); parsed.inventory.push(...seed.inventory.filter(i => p.variants.some(v => v.id === i.variantId))) }
        const ids = new Set(parsed.assets.map(a => a.id)); parsed.assets.push(...seed.assets.filter(a => !ids.has(a.id)))
      }
      if (!parsed.config.announcements) {
        const seed = seedFor(deps.storeId, deps.baseTime).config
        parsed.config.brand = { ...seed.brand, logoText: parsed.config.brand.logoText, logoAssetId: parsed.config.brand.logoAssetId }
        parsed.config.announcements = seed.announcements
        parsed.config.publicMerchant.whatsapp ??= seed.publicMerchant.whatsapp
      }
      return parsed
    } catch { return null }
  })()
  function keyParts(): [string, string] { return [deps.storeId === 'studio-demo-cafe' ? 'tnt-studio' : 'tnt-atelier', deps.storeId] }
  function createProductionJobs(orderId: string) {
    const o = db.orders.find(x => x.id === orderId)
    if (!o || o.paymentStatus !== 'succeeded') return
    o.lines.forEach((l, i) => {
      if (!l.personalization || db.productionJobs.some(j => j.orderId === o.id && j.id.endsWith(`-${i}`))) return
      const tpl = db.personalization.templates.find(t => t.productId === l.productId)
      db.productionJobs.unshift({ id: `job-${o.id}-${i}`, orderId: o.id, orderNumber: o.orderNumber, designId: l.personalization.designId, productName: l.productName, variantLabel: l.variantLabel, quantity: l.quantity, status: l.personalization.hasLogo ? 'art_review' : 'approved', dueDate: new Date(deps.clock.now().getTime() + (tpl?.leadTimeDays ?? 2) * 86_400_000).toISOString(), updatedAt: deps.clock.nowIso() })
    })
  }

  let db: DemoDataset = restored ?? seedFor(deps.storeId, deps.baseTime)
  const scenario: DemoScenario = { latencyMs: 250, networkError: false, paymentUnavailable: false, notificationFailure: false, emptyCatalog: false }
  let session: DemoSession | null = null

  const actor = () => (session ? { id: session.userId, name: session.name } : SYSTEM_ACTOR)
  const ctx = (): FlowContext => ({ db, clock: deps.clock, ids: deps.ids, actor: actor(), scenario: { notificationFailure: scenario.notificationFailure } })
  const persist = () => { deps.storage?.write(datasetKey(...keyParts()), JSON.stringify(db)); deps.onChange() }

  function staffPermissions(): Permission[] {
    if (!session || session.kind !== 'staff' || new Date(session.expiresAt) < deps.clock.now()) throw new AppError('UNAUTHENTICATED')
    const u = db.users.find(x => x.id === session!.userId && x.status === 'active')
    if (!u) { session = null; throw new AppError('UNAUTHENTICATED', 'Tu usuario fue desactivado. Inicia sesión de nuevo.') }
    const perms = db.roles.find(r => r.id === u.roleId)?.permissions ?? []
    session.roleId = u.roleId; session.permissions = perms
    return perms
  }
  function requireStaff(p: Permission) {
    if (!can(staffPermissions(), p)) { appendAudit(ctx(), `denied:${p}`, 'acceso', 'denied'); throw new AppError('FORBIDDEN') }
  }
  const OWNED_KEY = `cartref:owned-orders:v1:${deps.storeId}`
  const ownedTokens = (): Record<string, string> => { try { return import.meta.client ? JSON.parse(sessionStorage.getItem(OWNED_KEY) ?? '{}') : {} } catch { return {} } }
  function rememberOwned(orderId: string, token: string) { if (import.meta.client) sessionStorage.setItem(OWNED_KEY, JSON.stringify({ ...ownedTokens(), [orderId]: token })) }
  function requireOrderAccess(orderId: string): Order {
    const o = db.orders.find(x => x.id === orderId)
    if (!o) throw notFound('Pedido')
    const liveCustomer = session?.kind === 'customer' && new Date(session.expiresAt) >= deps.clock.now()
    if (liveCustomer && o.customerId && o.customerId !== session!.userId) throw notFound('Pedido')
    const isOwnerCustomer = session?.kind === 'customer' && o.customerId === session.userId && new Date(session.expiresAt) >= deps.clock.now()
    if (!isOwnerCustomer && (!o.buyerToken || ownedTokens()[orderId] !== o.buyerToken)) throw notFound('Pedido')
    return o
  }
  function requireCustomer(): Customer {
    if (!session || session.kind !== 'customer' || new Date(session.expiresAt) < deps.clock.now()) throw new AppError('UNAUTHENTICATED')
    const c = db.customers.find(x => x.id === session!.userId && x.hasAccount)
    if (!c) throw new AppError('UNAUTHENTICATED')
    return c
  }

  async function run<T>(fn: () => T, opts: { perm?: Permission; mutate?: boolean; customer?: boolean } = {}): Promise<T> {
    await new Promise(r => setTimeout(r, import.meta.server ? 0 : scenario.latencyMs))
    if (scenario.networkError) throw new AppError('NETWORK')
    if (opts.perm) requireStaff(opts.perm)
    const result = fn()
    if (opts.mutate) persist()
    return structuredClone(result)
  }

  const orderInTab = (o: Order, tab?: string) => !tab || (tab === 'pending' ? o.status === 'pending' : tab === 'paid' ? o.paymentStatus === 'succeeded' : tab === 'processing' ? o.status === 'processing' && o.fulfillmentStatus !== 'shipped' : tab === 'shipped' ? ['shipped', 'delivered'].includes(o.fulfillmentStatus) : tab === 'cancelled' ? o.status === 'cancelled' : true)
  const publicProducts = () => (scenario.emptyCatalog ? [] : db.products.filter(p => p.status === 'active'))
  const availabilityOf = (p: Product) => Object.fromEntries(p.variants.filter(v => v.active).map(v => [v.id, Math.max(0, available(db.inventory.find(i => i.variantId === v.id) ?? { onHand: 0, reserved: 0, variantId: '', locationId: '' }))]))
  const withAvailability = (p: Product) => ({ ...p, availability: availabilityOf(p) })
  const capabilities = () => resolveCapabilities(db.config.profile, db.config.capabilityOverrides)

  return {
    storeId: deps.storeId,
    clock: deps.clock,
    restoredFromStorage: !!restored,
    setSession(s: DemoSession | null) { session = s },
    getSession: () => session,

    demo: {
      scenario,
      reset() { db = seedFor(deps.storeId, deps.baseTime); persist() },
      exhaustVariant(variantId: string) {
        const pos = db.inventory.find(i => i.variantId === variantId); if (!pos || available(pos) <= 0) return
        moveStock(ctx(), variantId, 'adjust', -available(pos), { reason: 'correction', note: 'Escenario demo: agotar stock' }); persist()
      },
      bumpPrice(variantId: string) {
        const v = db.products.flatMap(p => p.variants).find(x => x.id === variantId); if (!v) return
        v.priceMinor = Math.round(v.priceMinor * 1.1); appendAudit(ctx(), 'demo.price_changed', v.sku); persist()
      },
      reloadFromStorage() {
        const raw = deps.storage?.read(datasetKey(...keyParts())); if (!raw) return
        try { const parsed = JSON.parse(raw) as DemoDataset; if (parsed.schemaVersion === 1 && parsed.config?.storeId === deps.storeId) { const temp = db.assets.filter(a => a.status === 'temporary'); db = parsed; db.assets = [...temp, ...parsed.assets.filter(a => a.status !== 'temporary')]; deps.onChange() } } catch { /* keep current */ }
      },
      storageKey: () => datasetKey(...keyParts()),
      advanceClock(minutes: number) { (deps.clock as Clock & { advance?: (m: number) => void }).advance?.(minutes); expireReservations(ctx()); persist() },
    },

    storefront: {
      personalization: (productId: string) => run(() => {
        const template = db.personalization.templates.find(t => t.productId === productId && t.enabled)
        return template ? { template, rules: db.personalization.rules } : null
      }),
      personalizableIds: () => run(() => db.personalization.templates.filter(t => t.enabled).map(t => t.productId)),
      saveDesign: (input: { productId: string; variantId: string; elements: DesignElement[]; previewDataUrl?: string }) => run(() => {
        const template = db.personalization.templates.find(t => t.productId === input.productId && t.enabled)
        const product = publicProducts().find(p => p.id === input.productId)
        if (!template || !product?.variants.some(v => v.id === input.variantId && v.active)) throw new AppError('VALIDATION', 'Este producto no admite personalización.')
        const errors = validateDesign(input.elements, template)
        if (errors.length) throw new AppError('VALIDATION', errors[0])
        if (input.previewDataUrl && (!input.previewDataUrl.startsWith('data:image/jpeg') || input.previewDataUrl.length > 200_000)) throw new AppError('VALIDATION', 'Vista previa inválida.')
        const design: Design = { id: deps.ids.next('dsg'), productId: input.productId, variantId: input.variantId, elements: structuredClone(input.elements), previewDataUrl: input.previewDataUrl, unitMinor: designBaseUnitMinor(input.elements, db.personalization.rules), summary: designSummary(input.elements, template), hasLogo: input.elements.some(e => e.type === 'logo'), createdAt: deps.clock.nowIso() }
        db.designs.unshift(design)
        const used = new Set(db.orders.flatMap(o => o.lines.map(l => l.personalization?.designId)))
        db.designs = db.designs.filter((d, i) => i < 60 || used.has(d.id))
        return design
      }, { mutate: true }),
      design: (id: string) => run(() => { const d = db.designs.find(x => x.id === id); if (!d) throw notFound('Diseño'); return d }),
      requestB2BQuote: (input: Omit<B2BQuote, 'id' | 'status' | 'createdAt' | 'quotedUnitMinor'>) => run(() => {
        if (!input.company.trim() || !input.contactName.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) throw new AppError('VALIDATION', 'Completa empresa, nombre y un correo válido.')
        if (!Number.isInteger(input.quantity) || input.quantity < db.personalization.rules.artReviewFreeFrom) throw new AppError('VALIDATION', `La cotización por volumen es desde ${db.personalization.rules.artReviewFreeFrom} unidades.`)
        const q: B2BQuote = { ...input, notes: input.notes.slice(0, 600), id: deps.ids.next('b2b'), status: 'new', createdAt: deps.clock.nowIso() }
        db.b2bQuotes.unshift(q); return { id: q.id }
      }, { mutate: true }),
      config: () => db.config,
      capabilities,
      publishedBrand: () => db.config.brand,
      assets: () => run(() => db.assets.filter(a => a.status !== 'archived' && a.status !== 'failed')),
      navigation: () => run(() => ({
        categories: db.categories.filter(c => c.active).sort((a, b) => a.position - b.position),
        collections: db.collections.filter(c => c.status === 'published').sort((a, b) => a.position - b.position),
        pages: db.pages.filter(p => p.kind !== 'home').map(p => ({ slug: p.slug, kind: p.kind, title: p.published.title })),
      })),
      page: (slug: string, kind?: 'home' | 'info' | 'legal') => run(() => {
        const p = db.pages.find(x => (kind === 'home' ? x.kind === 'home' : x.slug === slug && (!kind || x.kind === kind)))
        if (!p) throw notFound('Página')
        return { id: p.id, slug: p.slug, kind: p.kind, content: p.published, seo: p.seo }
      }),
      catalog: (q: ListQuery & { categoryId?: string; collectionId?: string; minMinor?: number; maxMinor?: number; inStock?: boolean }) => run(() => {
        expireReservations(ctx())
        let items = publicProducts().map(withAvailability)
        if (q.search) items = items.filter(p => matches(`${p.name} ${p.variants.map(v => v.sku).join(' ')}`, q.search))
        if (q.categoryId) items = items.filter(p => p.categoryIds.includes(q.categoryId!))
        if (q.collectionId) items = items.filter(p => p.collectionIds.includes(q.collectionId!) || db.collections.find(c => c.id === q.collectionId)?.productIds.includes(p.id))
        const minPrice = (p: Product) => Math.min(...p.variants.filter(v => v.active).map(v => v.priceMinor))
        if (q.minMinor !== undefined) items = items.filter(p => minPrice(p) >= q.minMinor!)
        if (q.maxMinor !== undefined) items = items.filter(p => minPrice(p) <= q.maxMinor!)
        if (q.inStock) items = items.filter(p => Object.values(p.availability).some(a => a > 0))
        if (q.sort === 'price_asc') items.sort((a, b) => minPrice(a) - minPrice(b))
        else if (q.sort === 'price_desc') items.sort((a, b) => minPrice(b) - minPrice(a))
        else if (q.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'es'))
        else items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, 'es'))
        return paginate(items, { ...q, pageSize: q.pageSize ?? 24 }, 48)
      }),
      featured: (limit: number, collectionId?: string) => run(() => publicProducts().filter(p => (collectionId ? p.collectionIds.includes(collectionId) : p.featured)).slice(0, limit).map(withAvailability)),
      product: (slug: string) => run(() => {
        expireReservations(ctx())
        const p = publicProducts().find(x => x.slug === slug)
        if (!p) throw notFound('Producto')
        const related = publicProducts().filter(x => x.id !== p.id && x.categoryIds.some(c => p.categoryIds.includes(c))).slice(0, 4).map(withAvailability)
        return { product: withAvailability(p), related, categories: db.categories.filter(c => p.categoryIds.includes(c.id)) }
      }),
      category: (slug: string) => run(() => { const c = db.categories.find(x => x.slug === slug && x.active); if (!c) throw notFound('Categoría'); return c }),
      collection: (slug: string) => run(() => { const c = db.collections.find(x => x.slug === slug && x.status === 'published'); if (!c) throw notFound('Colección'); return c }),
      variantsSnapshot: (variantIds: string[]) => run(() => { expireReservations(ctx()); return variantIds.map(id => {
        const product = db.products.find(p => p.variants.some(v => v.id === id))
        const variant = product?.variants.find(v => v.id === id)
        const pos = db.inventory.find(i => i.variantId === id)
        return { variantId: id, product: product && product.status === 'active' ? { id: product.id, slug: product.slug, name: product.name, assetIds: product.assetIds, categoryIds: product.categoryIds } : null, variant: variant?.active ? variant : null, available: pos ? available(pos) : 0 }
      }) }),
      createPrivacyRequest: (input: { type: PrivacyRequest['type']; email: string; details: string }, channel: PrivacyRequest['channel']) => run(() => {
        const parsed = privacyRequestSchema.safeParse(input)
        if (!parsed.success) throw new AppError('VALIDATION', undefined, Object.fromEntries(parsed.error.issues.map(i => [String(i.path[0]), i.message])))
        const now = deps.clock.nowIso()
        const customerId = channel === 'cuenta' ? session?.userId : undefined
        const req: PrivacyRequest = { id: deps.ids.next('prv'), type: parsed.data.type, status: 'received', customerId, requesterMasked: maskEmail(parsed.data.email), channel, details: parsed.data.details, createdAt: now, reviewBy: new Date(deps.clock.now().getTime() + 10 * 86_400_000).toISOString(), history: [{ at: now, status: 'received', note: 'Solicitud registrada (demo)' }] }
        db.privacyRequests.unshift(req)
        appendAudit(ctx(), 'privacy.request_created', req.id)
        return { id: req.id, status: req.status, reviewBy: req.reviewBy }
      }, { mutate: true }),
    },

    checkout: {
      quote: (input: QuoteInput) => run(() => quote(ctx(), input)),
      shippingOptions: () => run(() => db.shippingMethods.filter(m => m.enabled)),
      placeOrder: (input: PlaceOrderInput, key: string) => run(() => {
        if (input.accountCustomerId) { const c = requireCustomer(); if (c.id !== input.accountCustomerId) throw new AppError('FORBIDDEN') }
        const o = placeOrder(ctx(), input, key)
        if (!o.buyerToken) o.buyerToken = deps.ids.next('tok') + Math.random().toString(36).slice(2)
        rememberOwned(o.id, o.buyerToken)
        return { id: o.id, orderNumber: o.orderNumber, totalMinor: o.totalMinor }
      }, { mutate: true }),
      startPayment: (orderId: string, key: string) => run(() => (requireOrderAccess(orderId), startPayment(ctx(), orderId, key, !scenario.paymentUnavailable)), { mutate: true }),
      simulatePayment: (attemptId: string, outcome: DemoPaymentOutcome) => run(() => { const a = db.payments.find(p => p.id === attemptId); if (!a) throw notFound('Pago'); requireOrderAccess(a.orderId); const r = simulateOutcome(ctx(), attemptId, outcome); createProductionJobs(a.orderId); return r }, { mutate: true }),
      orderResult: (orderId: string) => run(() => {
        expireReservations(ctx())
        const o = requireOrderAccess(orderId)
        const order = { id: o.id, orderNumber: o.orderNumber, status: o.status, paymentStatus: o.paymentStatus, fulfillmentStatus: o.fulfillmentStatus, lines: o.lines, subtotalMinor: o.subtotalMinor, discountMinor: o.discountMinor, promotionName: o.promotionName, shippingMinor: o.shippingMinor, taxMinor: o.taxMinor, taxIncluded: o.taxIncluded, totalMinor: o.totalMinor, currency: o.currency, delivery: o.delivery, createdAt: o.createdAt, contact: { name: o.contact.name.split(' ')[0] ?? '' } }
        return { order, attempts: paymentAttemptsForOrder(ctx(), orderId).map(a => ({ id: a.id, status: a.status, providerRef: a.providerRef, failureReason: a.failureReason })) }
      }),
    },

    auth: {
      personas: () => run(() => ({
        staff: db.users.filter(u => u.status === 'active').map(u => ({ id: u.id, name: u.name, role: db.roles.find(r => r.id === u.roleId)?.name ?? '' })),
        customers: capabilities().resolved['customers.accounts'] ? db.customers.filter(c => c.hasAccount).map(c => ({ id: c.id, name: c.name })) : [],
      })),
      login: (kind: 'staff' | 'customer', userId: string) => run(() => {
        const expiresAt = new Date(deps.clock.now().getTime() + 30 * 60_000).toISOString()
        if (kind === 'staff') {
          const u = db.users.find(x => x.id === userId && x.status === 'active')
          if (!u) throw new AppError('UNAUTHENTICATED')
          session = { kind, userId: u.id, name: u.name, roleId: u.roleId, permissions: db.roles.find(r => r.id === u.roleId)?.permissions ?? [], expiresAt }
          appendAudit(ctx(), 'session.login_demo', u.id)
        } else {
          if (!capabilities().resolved['customers.accounts']) throw new AppError('FORBIDDEN', 'Las cuentas de comprador no están habilitadas en esta tienda.')
          const c = db.customers.find(x => x.id === userId && x.hasAccount)
          if (!c) throw new AppError('UNAUTHENTICATED')
          session = { kind, userId: c.id, name: c.name, permissions: [], expiresAt }
        }
        return session
      }, { mutate: true }),
      logout() { session = null; if (import.meta.client) sessionStorage.removeItem(OWNED_KEY) },
    },

    account: {
      me: () => run(() => requireCustomer()),
      orders: () => run(() => { const c = requireCustomer(); return db.orders.filter(o => o.customerId === c.id) }),
      order: (id: string) => run(() => { const c = requireCustomer(); const o = db.orders.find(x => x.id === id && x.customerId === c.id); if (!o) throw notFound('Pedido'); return o }),
      update: (patch: Pick<Customer, 'name' | 'phone' | 'addresses' | 'preferences'>) => run(() => { const c = requireCustomer(); Object.assign(c, patch, { updatedAt: deps.clock.nowIso() }); return c }, { mutate: true }),
      privacyRequests: () => run(() => { const c = requireCustomer(); return db.privacyRequests.filter(r => r.customerId === c.id) }),
    },

    admin: {
      dashboard: () => run(() => {
        expireReservations(ctx())
        const perms = staffPermissions()
        const canStock = can(perms, 'inventory.read') || can(perms, 'products.read')
        return { orders: can(perms, 'orders.read') ? db.orders.slice(0, 6).map(o => ({ id: o.id, orderNumber: o.orderNumber, status: o.status, paymentStatus: o.paymentStatus, totalMinor: o.totalMinor, createdAt: o.createdAt })) : [], canOrders: can(perms, 'orders.read'), lowStock: !canStock ? [] : db.products.filter(p => p.status === 'active').flatMap(p => p.variants.map(v => ({ product: p, variant: v, pos: db.inventory.find(i => i.variantId === v.id)! }))).filter(x => x.pos && available(x.pos) <= x.product.lowStockThreshold).slice(0, 8) }
      }),
      products: {
        list: (q: ListQuery) => run(() => paginate(db.products.filter(p => matches(`${p.name} ${p.variants.map(v => v.sku).join(' ')}`, q.search) && (!q.filters?.status || p.status === q.filters.status)).map(p => ({ ...p, stock: p.variants.reduce((a, v) => a + (db.inventory.find(i => i.variantId === v.id)?.onHand ?? 0), 0) })), q), { perm: 'products.read' }),
        get: (id: string) => run(() => { const p = db.products.find(x => x.id === id); if (!p) throw notFound('Producto'); return { product: p, inventory: db.inventory.filter(i => p.variants.some(v => v.id === i.variantId)), hasHistory: db.orders.some(o => o.lines.some(l => l.productId === id)) } }, { perm: 'products.read' }),
        save: (input: Product, initialStock: Record<string, number> = {}) => run(() => {
          const others = db.products.filter(p => p.id !== input.id)
          const product: Product = { ...input, variants: input.variants.map(v => ({ ...v, sku: normalizeSku(v.sku), productId: input.id })), updatedAt: deps.clock.nowIso() }
          const errors = validateProduct(product, { otherSkus: new Set(others.flatMap(p => p.variants.map(v => v.sku))), otherSlugs: new Set(others.map(p => p.slug)) })
          if (Object.keys(errors).length) throw new AppError('VALIDATION', undefined, errors)
          const idx = db.products.findIndex(p => p.id === product.id)
          if (idx >= 0) db.products[idx] = product
          else db.products.unshift({ ...product, createdAt: deps.clock.nowIso() })
          db.collections.forEach(c => { c.productIds = product.collectionIds.includes(c.id) ? [...new Set([...c.productIds, product.id])] : c.productIds.filter(x => x !== product.id) })
          for (const v of product.variants) if (!db.inventory.some(i => i.variantId === v.id)) {
            db.inventory.push({ variantId: v.id, locationId: 'loc_main', onHand: 0, reserved: 0 })
            const qty = Math.max(0, Math.floor(initialStock[v.id] ?? 0))
            if (qty > 0) moveStock(ctx(), v.id, 'adjust', qty, { reason: 'initial', note: 'Existencia inicial' })
          }
          appendAudit(ctx(), idx >= 0 ? 'product.updated' : 'product.created', product.slug)
          return product
        }, { perm: 'products.write', mutate: true }),
        archive: (id: string) => run(() => { const p = db.products.find(x => x.id === id); if (!p) throw notFound('Producto'); p.status = 'archived'; p.updatedAt = deps.clock.nowIso(); appendAudit(ctx(), 'product.archived', p.slug) }, { perm: 'products.write', mutate: true }),
        duplicateDraft: (id: string) => run(() => {
          const p = db.products.find(x => x.id === id); if (!p) throw notFound('Producto')
          const nid = deps.ids.next('p'); const suffix = nid.slice(-4).toUpperCase()
          const copy: Product = { ...structuredClone(p), id: nid, slug: `${p.slug}-copia-${suffix.toLowerCase()}`, name: `${p.name} (copia)`, status: 'draft', variants: p.variants.map((v, i) => ({ ...v, id: `${nid}-v${i}`, productId: nid, sku: `${v.sku}-C${suffix}` })), createdAt: deps.clock.nowIso(), updatedAt: deps.clock.nowIso() }
          db.products.unshift(copy)
          copy.variants.forEach(v => db.inventory.push({ variantId: v.id, locationId: 'loc_main', onHand: 0, reserved: 0 }))
          appendAudit(ctx(), 'product.duplicated', copy.slug)
          return copy
        }, { perm: 'products.write', mutate: true }),
        bulkStatus: (ids: string[], status: Product['status']) => run(() => {
          if (!capabilities().resolved['products.bulkEdit']) throw new AppError('FORBIDDEN', 'La edición masiva no está habilitada en este perfil.')
          const changed = db.products.filter(p => ids.includes(p.id) && (status !== 'active' || p.variants.some(v => v.active)))
          changed.forEach(p => { p.status = status; p.updatedAt = deps.clock.nowIso() })
          appendAudit(ctx(), `product.bulk_${status}`, `${changed.length} productos`)
          return changed.length
        }, { perm: 'products.write', mutate: true }),
      },
      categories: {
        list: () => run(() => [...db.categories].sort((a, b) => a.position - b.position).map(c => ({ ...c, productCount: db.products.filter(p => p.categoryIds.includes(c.id)).length })), { perm: 'products.read' }),
        save: (c: Category) => run(() => {
          if (c.name.trim().length < 2) throw new AppError('VALIDATION', undefined, { name: 'Nombre obligatorio' })
          if (db.categories.some(x => x.slug === c.slug && x.id !== c.id)) throw new AppError('VALIDATION', undefined, { slug: 'Slug duplicado' })
          if (wouldCreateCycle(db.categories, c.id, c.parentId)) throw new AppError('VALIDATION', undefined, { parentId: 'Esa categoría padre crearía un ciclo' })
          const i = db.categories.findIndex(x => x.id === c.id); if (i >= 0) db.categories[i] = c; else db.categories.push(c)
          appendAudit(ctx(), 'category.saved', c.slug); return c
        }, { perm: 'products.write', mutate: true }),
      },
      collections: {
        list: () => run(() => [...db.collections].sort((a, b) => a.position - b.position), { perm: 'products.read' }),
        save: (c: Collection) => run(() => {
          if (c.name.trim().length < 2) throw new AppError('VALIDATION', undefined, { name: 'Nombre obligatorio' })
          if (db.collections.some(x => x.slug === c.slug && x.id !== c.id)) throw new AppError('VALIDATION', undefined, { slug: 'Slug duplicado' })
          const i = db.collections.findIndex(x => x.id === c.id); if (i >= 0) db.collections[i] = c; else db.collections.push(c)
          db.products.forEach(p => { p.collectionIds = c.productIds.includes(p.id) ? [...new Set([...p.collectionIds, c.id])] : p.collectionIds.filter(x => x !== c.id) })
          appendAudit(ctx(), 'collection.saved', c.slug); return c
        }, { perm: 'products.write', mutate: true }),
      },
      pages: {
        list: () => run(() => db.pages, { perm: 'content.write' }),
        get: (id: string) => run(() => { const p = db.pages.find(x => x.id === id); if (!p) throw notFound('Página'); return p }, { perm: 'content.write' }),
        saveDraft: (id: string, draft: PageContent) => run(() => {
          const p = db.pages.find(x => x.id === id); if (!p) throw notFound('Página')
          if (!draft.title.trim()) throw new AppError('VALIDATION', undefined, { title: 'Título obligatorio' })
          if (draft.sections.some(s => sectionCtas(s).some(h => !isSafeCta(h)))) throw new AppError('VALIDATION', 'Los enlaces de botones deben ser rutas internas (empiezan con /).')
          p.draft = draft; p.hasUnpublishedChanges = true; p.updatedAt = deps.clock.nowIso(); return p
        }, { perm: 'content.write', mutate: true }),
        publish: (id: string) => run(() => { const p = db.pages.find(x => x.id === id); if (!p) throw notFound('Página'); p.published = structuredClone(p.draft); p.hasUnpublishedChanges = false; p.publishedAt = deps.clock.nowIso(); appendAudit(ctx(), 'page.published', p.slug); return p }, { perm: 'content.write', mutate: true }),
      },
      orders: {
        list: (q: ListQuery) => run(() => {
          expireReservations(ctx())
          return paginate(db.orders.filter(o => matches(`${o.orderNumber} ${o.contact.name}`, q.search) && orderInTab(o, q.filters?.tab)).map(o => ({ ...o, contact: { ...o.contact, email: maskEmail(o.contact.email) } })), q)
        }, { perm: 'orders.read' }),
        get: (id: string) => run(() => { expireReservations(ctx()); const o = db.orders.find(x => x.id === id); if (!o) throw notFound('Pedido'); return { order: o, attempts: paymentAttemptsForOrder(ctx(), id), customer: db.customers.find(c => c.id === o.customerId) } }, { perm: 'orders.read' }),
        transition: (id: string, action: OrderAction, reason?: string) => run(() => transitionOrder(ctx(), id, action, reason), { perm: 'orders.fulfill', mutate: true }),
        addNote: (id: string, text: string) => run(() => addOrderNote(ctx(), id, text), { perm: 'orders.fulfill', mutate: true }),
        exportAll: (q: ListQuery = {}) => run(() => { requireStaff('orders.read'); if (!capabilities().resolved['orders.export']) throw new AppError('FORBIDDEN', 'Exportación no habilitada en este perfil.'); appendAudit(ctx(), 'orders.exported', 'csv sintético'); return db.orders.filter(o => matches(`${o.orderNumber} ${o.contact.name}`, q.search) && orderInTab(o, q.filters?.tab)).map(o => ({ orderNumber: o.orderNumber, buyer: o.contact.name, status: o.status, paymentStatus: o.paymentStatus, fulfillmentStatus: o.fulfillmentStatus, totalMinor: o.totalMinor, createdAt: o.createdAt })) }, { perm: 'orders.export', mutate: true }),
      },
      payments: {
        list: (q: ListQuery) => run(() => paginate([...db.payments].reverse().filter(p => matches(`${p.orderNumber} ${p.providerRef ?? ''}`, q.search) && (!q.filters?.status || p.status === q.filters.status)), q), { perm: 'payments.read' }),
        get: (id: string) => run(() => { const p = db.payments.find(x => x.id === id); if (!p) throw notFound('Pago'); return { attempt: p, siblings: paymentAttemptsForOrder(ctx(), p.orderId), order: db.orders.find(o => o.id === p.orderId) } }, { perm: 'payments.read' }),
      },
      inventory: {
        positions: (q: ListQuery) => run(() => paginate(db.products.filter(p => p.status !== 'archived').flatMap(p => p.variants.map(v => ({ product: { id: p.id, name: p.name, threshold: p.lowStockThreshold }, variant: v, position: db.inventory.find(i => i.variantId === v.id)! }))).filter(r => r.position && matches(`${r.product.name} ${r.variant.sku}`, q.search) && (!q.filters?.level || (q.filters.level === 'out' ? available(r.position) <= 0 : available(r.position) <= r.product.threshold))), q), { perm: 'inventory.read' }),
        movements: (q: ListQuery) => run(() => paginate(db.movements.filter(m => !q.filters?.reason || m.reason === q.filters.reason).map(m => ({ ...m, sku: db.products.flatMap(p => p.variants).find(v => v.id === m.variantId)?.sku ?? m.variantId, orderNumber: db.orders.find(o => o.id === m.orderId)?.orderNumber })).filter(m => matches(`${m.sku} ${m.orderNumber ?? ''} ${m.reason} ${m.note ?? ''}`, q.search)), q), { perm: 'inventory.read' }),
        adjust: (variantId: string, delta: number, reason: 'adjustment_in' | 'adjustment_out' | 'correction', note: string) => run(() => {
          if (note.trim().length < 3) throw new AppError('VALIDATION', undefined, { note: 'Indica el motivo del ajuste' })
          moveStock(ctx(), variantId, 'adjust', delta, { reason, note: note.trim() }); appendAudit(ctx(), 'inventory.adjusted', variantId)
        }, { perm: 'inventory.adjust', mutate: true }),
      },
      customers: {
        list: (q: ListQuery) => run(() => paginate(db.customers.filter(c => matches(c.name, q.search)).map(c => ({ id: c.id, name: c.name, emailMasked: maskEmail(c.email), hasAccount: c.hasAccount, orderCount: c.orderIds.length, lastOrderAt: db.orders.filter(o => c.orderIds.includes(o.id)).map(o => o.createdAt).sort().pop() })), q), { perm: 'customers.read' }),
        get: (id: string) => run(() => { const c = db.customers.find(x => x.id === id); if (!c) throw notFound('Cliente'); return { customer: { ...c, email: maskEmail(c.email), phone: c.phone ? `***-${c.phone.slice(-4)}` : undefined }, orders: db.orders.filter(o => c.orderIds.includes(o.id)), privacy: db.privacyRequests.filter(r => r.customerId === id) } }, { perm: 'customers.read' }),
        saveNote: (id: string, notes: string) => run(() => { const c = db.customers.find(x => x.id === id); if (!c) throw notFound('Cliente'); c.notes = notes.slice(0, 500); appendAudit(ctx(), 'customer.note_updated', id) }, { perm: 'orders.fulfill', mutate: true }),
      },
      promotions: {
        list: () => run(() => db.promotions, { perm: 'promotions.read' }),
        get: (id: string) => run(() => { const p = db.promotions.find(x => x.id === id); if (!p) throw notFound('Promoción'); return p }, { perm: 'promotions.read' }),
        duplicateDraft: (id: string) => run(() => {
          const p = db.promotions.find(x => x.id === id); if (!p) throw notFound('Promoción')
          const nid = deps.ids.next('promo'); const suffix = nid.slice(-4).toUpperCase()
          const copy: Promotion = { ...structuredClone(p), id: nid, name: `${p.name} (copia)`, code: p.code ? `${p.code}-${suffix}`.slice(0, 24) : undefined, status: 'draft', usageCount: 0 }
          db.promotions.unshift(copy); appendAudit(ctx(), 'promotion.duplicated', copy.name); return copy
        }, { perm: 'promotions.write', mutate: true }),
        setStatus: (id: string, status: 'active' | 'disabled') => run(() => { const p = db.promotions.find(x => x.id === id); if (!p) throw notFound('Promoción'); p.status = status; appendAudit(ctx(), `promotion.${status}`, p.name); return p }, { perm: 'promotions.write', mutate: true }),
        save: (p: Promotion) => run(() => {
          const parsed = promotionSchema.safeParse({ ...p, code: p.automatic ? undefined : p.code })
          const errors: Record<string, string> = parsed.success ? {} : Object.fromEntries(parsed.error.issues.map(i => [String(i.path[0]), i.message]))
          if (!p.automatic && !p.code) errors.code = 'El cupón necesita un código'
          if ((p.automatic || p.scope.type !== 'all' || p.usageLimit) && !capabilities().resolved['promotions.advancedRules'] && p.scope.type !== 'all') errors.scope = 'Reglas por producto/categoría requieren el perfil E-commerce'
          if (p.automatic && !capabilities().resolved['promotions.advancedRules']) errors.automatic = 'Promociones automáticas requieren el perfil E-commerce'
          if (p.code && db.promotions.some(x => x.code === p.code!.toUpperCase() && x.id !== p.id)) errors.code = 'Código duplicado'
          if (Object.keys(errors).length) throw new AppError('VALIDATION', undefined, errors)
          const promo = { ...p, code: p.automatic ? undefined : p.code?.toUpperCase() }
          const i = db.promotions.findIndex(x => x.id === p.id); if (i >= 0) db.promotions[i] = promo; else db.promotions.unshift(promo)
          appendAudit(ctx(), 'promotion.saved', promo.name); return promo
        }, { perm: 'promotions.write', mutate: true }),
      },
      shipping: {
        get: () => run(() => ({ methods: db.shippingMethods, zones: db.shippingZones }), { perm: 'shipping.read' }),
        saveMethods: (methods: ShippingMethod[]) => run(() => { if (methods.some(m => m.feeMinor < 0 || !Number.isInteger(m.feeMinor) || !m.name.trim())) throw new AppError('VALIDATION', 'Revisa nombres y tarifas (no negativas).'); db.shippingMethods = methods; appendAudit(ctx(), 'shipping.methods_saved', `${methods.length}`) }, { perm: 'shipping.write', mutate: true }),
        saveZones: (zones: ShippingZone[]) => run(() => { if (zones.some(z => !z.name.trim() || !z.areas.length || (z.feeMinor ?? 0) < 0)) throw new AppError('VALIDATION', 'Cada zona necesita nombre, al menos un área y tarifa no negativa.'); db.shippingZones = zones; appendAudit(ctx(), 'shipping.zones_saved', `${zones.length}`) }, { perm: 'shipping.write', mutate: true }),
      },
      personalization: {
        get: () => run(() => ({ ...db.personalization, products: db.products.map(p => ({ id: p.id, name: p.name })) }), { perm: 'products.read' }),
        saveRules: (r: PriceRules) => run(() => {
          const money = [r.textMinor, r.iconMinor, r.comboMinor, r.extraZoneMinor, r.logoMinor, r.artReviewMinor]
          if (money.some(m => !Number.isInteger(m) || m < 0 || m > 100_000) || r.volume.some(v => v.bps < 0 || v.bps > 9000 || v.min < 2)) throw new AppError('VALIDATION', 'Revisa los montos y porcentajes.')
          db.personalization.rules = structuredClone(r); appendAudit(ctx(), 'personalization.rules_updated', 'precios'); return db.personalization.rules
        }, { perm: 'products.write', mutate: true }),
        saveTemplate: (t: PersonalizationTemplate) => run(() => {
          if (t.modelUrl && !/^(https:\/\/|local:)/.test(t.modelUrl)) throw new AppError('VALIDATION', 'El modelo 3D debe ser una URL https o un archivo subido.')
          if (!t.zones.length || t.zones.some(z => !z.name.trim() || z.maxChars < 1 || z.maxChars > 40)) throw new AppError('VALIDATION', 'Cada zona necesita nombre y un máximo de 1 a 40 caracteres.')
          const i = db.personalization.templates.findIndex(x => x.productId === t.productId)
          if (i >= 0) db.personalization.templates[i] = structuredClone(t); else db.personalization.templates.push(structuredClone(t))
          appendAudit(ctx(), 'personalization.template_saved', t.productId); return t
        }, { perm: 'products.write', mutate: true }),
        jobs: (status?: string) => run(() => db.productionJobs.filter(j => !status || j.status === status).map(j => ({ ...j, design: db.designs.find(d => d.id === j.designId) })), { perm: 'orders.read' }),
        advanceJob: (id: string, status: ProductionStatus, note?: string) => run(() => {
          const j = db.productionJobs.find(x => x.id === id); if (!j) throw notFound('Trabajo')
          if (!PRODUCTION_NEXT[j.status].includes(status)) throw new AppError('CONFLICT', 'Transición no permitida para este trabajo.')
          if (status === 'rejected' && !note?.trim()) throw new AppError('VALIDATION', 'Indica el motivo del rechazo para el cliente.')
          j.status = status; j.note = note?.trim() || j.note; j.updatedAt = deps.clock.nowIso()
          appendAudit(ctx(), `production.${status}`, j.orderNumber); return j
        }, { perm: 'orders.fulfill', mutate: true }),
        quotes: () => run(() => db.b2bQuotes, { perm: 'orders.read' }),
        updateQuote: (id: string, patch: Pick<B2BQuote, 'status' | 'quotedUnitMinor'>) => run(() => { const q = db.b2bQuotes.find(x => x.id === id); if (!q) throw notFound('Cotización'); Object.assign(q, patch); appendAudit(ctx(), 'b2b.updated', q.company); return q }, { perm: 'orders.fulfill', mutate: true }),
      },
      brand: {
        get: () => run(() => ({ draft: db.brandDraft, published: db.config.brand, publishedAt: db.brandPublishedAt, merchant: db.config.publicMerchant }), { perm: 'brand.write' }),
        saveDraft: (t: BrandTokens) => run(() => { const parsed = brandTokensSchema.safeParse(t); if (!parsed.success) throw new AppError('VALIDATION', parsed.error.issues[0]?.message); db.brandDraft = parsed.data; return parsed.data }, { perm: 'brand.write', mutate: true }),
        publish: () => run(() => { const failing = checkContrast(db.brandDraft.colors).filter(c => !c.ok); if (failing.length) throw new AppError('VALIDATION', `No se puede publicar: contraste insuficiente en ${failing.map(f => f.label).join(', ')}.`); db.config.brand = structuredClone(db.brandDraft); db.brandPublishedAt = deps.clock.nowIso(); appendAudit(ctx(), 'brand.published', db.config.storeId) }, { perm: 'brand.write', mutate: true }),
        resetDraft: () => run(() => { db.brandDraft = structuredClone(db.config.brand) }, { perm: 'brand.write', mutate: true }),
        saveWhatsapp: (w: { enabled: boolean; number: string; greeting: string }) => run(() => {
          const number = w.number.trim(); const greeting = w.greeting.trim()
          if (w.enabled && !/^\+?507[\s-]?\d{4}[\s-]?\d{4}$/.test(number)) throw new AppError('VALIDATION', 'Escribe un número de Panamá con código 507, por ejemplo +507 6000-0001.')
          if (greeting.length > 200) throw new AppError('VALIDATION', 'El saludo admite hasta 200 caracteres.')
          if (/https?:|www\.|<|>/i.test(greeting)) throw new AppError('VALIDATION', 'El saludo no puede incluir enlaces ni etiquetas.')
          Object.assign(db.config.publicMerchant, { whatsapp: number || undefined, whatsappEnabled: w.enabled, whatsappGreeting: greeting || undefined })
          appendAudit(ctx(), 'merchant.whatsapp_updated', w.enabled ? 'activado' : 'desactivado')
          return db.config.publicMerchant
        }, { perm: 'brand.write', mutate: true }),
        saveMerchant: (m: DemoDataset['config']['publicMerchant']) => run(() => { if (!m.legalName.trim() || !m.address.trim() || !m.email.includes('@')) throw new AppError('VALIDATION', 'Razón social, dirección y correo son obligatorios.'); const cur = db.config.publicMerchant; db.config.publicMerchant = { ...m, whatsapp: cur.whatsapp, whatsappEnabled: cur.whatsappEnabled, whatsappGreeting: cur.whatsappGreeting }; appendAudit(ctx(), 'merchant.updated', db.config.storeId) }, { perm: 'brand.write', mutate: true }),
      },
      media: {
        list: () => run(() => db.assets.map(a => ({ ...a, references: referencesOf(a.id) })), { perm: 'media.write' }),
        createTemporary: (file: { name: string; type: string; size: number; width?: number; height?: number }, src: string, folder: string) => run(() => {
          const err = validateFile(file); if (err) throw new AppError('VALIDATION', err)
          const a: Asset = { id: deps.ids.next('ast'), name: file.name.slice(0, 80), mimeType: file.type, size: file.size, width: file.width, height: file.height, src, altText: '', folder, status: 'temporary', createdAt: deps.clock.nowIso() }
          db.assets.unshift(a); return a
        }, { perm: 'media.write' }),
        update: (id: string, patch: Pick<Asset, 'altText' | 'name' | 'folder'>) => run(() => { const a = db.assets.find(x => x.id === id); if (!a) throw notFound('Archivo'); Object.assign(a, { altText: patch.altText.slice(0, 200), name: patch.name.slice(0, 80), folder: patch.folder }); return a }, { perm: 'media.write', mutate: true }),
        archive: (id: string) => run(() => { const refs = referencesOf(id); if (refs.length) throw new AppError('CONFLICT', `No se puede archivar: usado en ${refs.join(', ')}.`); const a = db.assets.find(x => x.id === id); if (a) a.status = 'archived' }, { perm: 'media.write', mutate: true }),
      },
      notifications: {
        templates: () => run(() => db.templates, { perm: 'notifications.read' }),
        saveTemplate: (t: NotificationTemplate) => run(() => { const err = validateTemplate(t.subject) ?? validateTemplate(t.body); if (err) throw new AppError('VALIDATION', err); const i = db.templates.findIndex(x => x.id === t.id); if (i < 0) throw notFound('Plantilla'); db.templates[i] = { ...t, updatedAt: deps.clock.nowIso() }; appendAudit(ctx(), 'template.saved', t.type); return db.templates[i] }, { perm: 'notifications.write', mutate: true }),
        simulateSend: (templateId: string) => run(() => {
          const tpl = db.templates.find(t => t.id === templateId); if (!tpl) throw notFound('Plantilla')
          if (!tpl.enabled) throw new AppError('CONFLICT', 'Activa la plantilla antes de simular un envío.')
          const order = db.orders[0]; if (!order) throw new AppError('CONFLICT', 'Necesitas al menos un pedido demo para simular el envío.')
          enqueueNotification(ctx(), tpl.type, order, `test:${tpl.id}:${deps.ids.next('t')}`)
          appendAudit(ctx(), 'template.test_sent', tpl.type)
          return db.notificationLogs[0]
        }, { perm: 'notifications.write', mutate: true }),
        logs: (q: ListQuery) => run(() => paginate(db.notificationLogs.filter(l => matches(`${l.orderNumber ?? ''} ${l.subject}`, q.search) && (!q.filters?.status || l.status === q.filters.status)), q), { perm: 'notifications.read' }),
      },
      analytics: (range: DateRange) => run(() => aggregate(db.orders, db.payments, range), { perm: 'analytics.read' }),
      seo: {
        entities: () => run(() => ({ entities: buildSeoEntities(db), redirects: db.redirects, origin: db.config.canonicalOrigin }), { perm: 'seo.write' }),
        save: (kind: string, id: string, seo: SeoMetadata, slug?: string) => run(() => {
          if ((seo.title?.length ?? 0) > 70 || (seo.description?.length ?? 0) > 200) throw new AppError('VALIDATION', 'Título máx. 70 y descripción máx. 200 caracteres.')
          const target: { seo: SeoMetadata; slug?: string } | undefined = kind === 'product' ? db.products.find(p => p.id === id) : kind === 'category' ? db.categories.find(c => c.id === id) : kind === 'collection' ? db.collections.find(c => c.id === id) : db.pages.find(p => p.id === id)
          if (!target) throw notFound('Entidad')
          if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new AppError('VALIDATION', 'El slug solo admite minúsculas, números y guiones.')
          const siblings: { id: string; slug?: string }[] = kind === 'product' ? db.products : kind === 'category' ? db.categories : kind === 'collection' ? db.collections : db.pages
          if (slug && siblings.some(x => x.id !== id && x.slug === slug)) throw new AppError('VALIDATION', 'Ese slug ya está en uso por otra entidad del mismo tipo.')
          if (slug && target.slug && slug !== target.slug && kind !== 'home') {
            const base = kind === 'product' ? '/producto/' : kind === 'category' ? '/categorias/' : kind === 'collection' ? '/colecciones/' : (target as { kind?: string }).kind === 'legal' ? '/legal/' : '/paginas/'
            db.redirects.unshift({ id: deps.ids.next('red'), from: base + target.slug, to: base + slug, createdAt: deps.clock.nowIso(), status: 'pending_backend' })
            target.slug = slug
          }
          target.seo = seo; appendAudit(ctx(), 'seo.saved', `${kind}:${id}`)
        }, { perm: 'seo.write', mutate: true }),
      },
      security: {
        overview: () => run(() => ({ users: db.users, roles: db.roles, capabilities: capabilities(), profile: db.config.profile, policyVersions: db.config.policyVersions, merchant: db.config.publicMerchant }), { perm: 'audit.read' }),
        users: () => run(() => ({ users: db.users, roles: db.roles }), { perm: 'security.users.write' }),
        saveUser: (u: StaffUser) => run(() => {
          if (wouldRemoveLastOwner(db.users, u.id, u.status === 'active' ? u.roleId : null)) throw new AppError('CONFLICT', 'No puedes quitar al último Owner activo de la tienda.')
          if (!u.name.trim() || !u.email.includes('@')) throw new AppError('VALIDATION', 'Nombre y correo ficticio son obligatorios.')
          const i = db.users.findIndex(x => x.id === u.id); if (i >= 0) db.users[i] = u; else db.users.push(u)
          appendAudit(ctx(), i >= 0 ? 'user.updated' : 'user.invited_demo', u.id); return u
        }, { perm: 'security.users.write', mutate: true }),
        roles: () => run(() => db.roles, { perm: 'security.roles.write' }),
        saveRole: (r: Role) => run(() => {
          if (!capabilities().resolved['security.granularRoles']) throw new AppError('FORBIDDEN', 'La edición granular de roles requiere el perfil E-commerce.')
          if (r.id === 'role_owner') throw new AppError('CONFLICT', 'El rol Owner no se puede modificar.')
          const i = db.roles.findIndex(x => x.id === r.id); if (i >= 0) db.roles[i] = r; else db.roles.push(r)
          appendAudit(ctx(), 'role.saved', r.name); return r
        }, { perm: 'security.roles.write', mutate: true }),
        audit: (q: ListQuery) => run(() => ({ ...paginate(db.audit.filter(a => matches(`${a.action} ${a.subjectRef}`, q.search) && (!q.filters?.result || a.result === q.filters.result) && (!q.filters?.actor || a.actorId === q.filters.actor) && (!q.filters?.entity || a.action.startsWith(`${q.filters.entity}.`) || a.action.includes(`:${q.filters.entity}`))), q), actors: [...new Map(db.audit.map(a => [a.actorId, a.actorName])).entries()].map(([value, label]) => ({ value, label })) }), { perm: 'audit.read' }),
        privacyRequests: () => run(() => db.privacyRequests, { perm: 'privacy.manage' }),
        updatePrivacyRequest: (id: string, status: PrivacyRequestStatus, note: string) => run(() => {
          const r = db.privacyRequests.find(x => x.id === id); if (!r) throw notFound('Solicitud')
          if (note.trim().length < 5) throw new AppError('VALIDATION', undefined, { note: 'Documenta la decisión (mín. 5 caracteres)' })
          r.status = status; r.history.push({ at: deps.clock.nowIso(), status, note: note.trim() }); appendAudit(ctx(), `privacy.${status}`, r.id); return r
        }, { perm: 'privacy.manage', mutate: true }),
      },
    },
  }

  function referencesOf(assetId: string): string[] {
    const refs: string[] = []
    db.products.forEach(p => { if (p.assetIds.includes(assetId) || p.variants.some(v => v.assetId === assetId)) refs.push(`producto "${p.name}"`) })
    db.categories.forEach(c => { if (c.coverAssetId === assetId) refs.push(`categoría "${c.name}"`) })
    db.collections.forEach(c => { if (c.coverAssetId === assetId) refs.push(`colección "${c.name}"`) })
    db.pages.forEach(p => { if ([...p.published.sections, ...p.draft.sections].some(s => s.type === 'hero' && s.assetId === assetId)) refs.push(`página "${p.published.title}"`) })
    if (db.config.brand.logoAssetId === assetId || db.brandDraft.logoAssetId === assetId) refs.push('marca')
    return refs
  }
}

export type CommerceServices = ReturnType<typeof createMockServices>
