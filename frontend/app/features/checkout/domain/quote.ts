import { allocate, applyBasisPoints, sumMinor, type Minor } from '~/core/utils/money'
import type { Product, Variant } from '~/features/products/domain/product'
import { variantLabel } from '~/features/products/domain/product'
import { isLineEligible, resolvePromotion, type EligibilityReason, type Promotion } from '~/features/promotions/domain/promotion'
import { quoteShipping, type DeliveryAddress, type ShippingMethod, type ShippingZone } from '~/features/shipping/domain/shipping'
import type { TaxScheme } from '~/core/config/store-config'
import { unitForQuantity, type Design, type PriceRules } from '~/features/personalization/domain/personalization'

export interface CartLineInput { variantId: string; quantity: number; designId?: string }
export interface LineSnapshot {
  variantId: string
  productId: string
  productName: string
  variantLabel: string
  sku: string
  assetId?: string
  quantity: number
  unitPriceMinor: Minor
  lineSubtotalMinor: Minor
  discountMinor: Minor
  taxMinor: Minor
  taxCategory: string
  personalization?: { designId: string; summary: string; unitMinor: Minor; artReviewMinor: Minor; hasLogo: boolean }
}
export interface Quote {
  id: string
  cartVersion: number
  currency: 'USD'
  lineSnapshots: LineSnapshot[]
  subtotalMinor: Minor
  discountMinor: Minor
  promotionId?: string
  promotionName?: string
  couponCode?: string
  couponReason?: EligibilityReason
  shippingMinor: Minor
  shippingMethodId?: string
  shippingNote?: string
  taxMinor: Minor
  taxLabel: string
  taxIncluded: boolean
  totalMinor: Minor
  createdAt: string
  expiresAt: string
}
export type QuoteIssue = { variantId: string; kind: 'unavailable' | 'insufficient_stock'; available: number }

export interface QuoteContext {
  products: Product[]
  availableByVariant: Map<string, number>
  promotions: Promotion[]
  allowAutomaticPromotions: boolean
  taxScheme: TaxScheme
  shippingMethods: ShippingMethod[]
  shippingZones: ShippingZone[]
  useZones: boolean
  now: Date
  ttlMinutes: number
  designs?: Map<string, Design>
  personalizationRules?: PriceRules
}
export interface QuoteInput { lines: CartLineInput[]; couponCode?: string; shippingMethodId?: string; address?: Pick<DeliveryAddress, 'province' | 'district'>; cartVersion: number }

export function findVariant(products: Product[], variantId: string): { product: Product; variant: Variant } | undefined {
  for (const product of products) {
    const variant = product.variants.find(v => v.id === variantId)
    if (variant) return { product, variant }
  }
  return undefined
}

/** Pure, deterministic quote. Rounding: discount allocated proportionally (last cent to last line), tax half-up per line. */
export function calculateQuote(input: QuoteInput, ctx: QuoteContext, id: string): { quote: Quote; issues: QuoteIssue[]; shippingError?: string } {
  const issues: QuoteIssue[] = []
  const base: Omit<LineSnapshot, 'discountMinor' | 'taxMinor'>[] = []
  const qtyByVariant = new Map<string, number>()
  for (const l of input.lines) qtyByVariant.set(l.variantId, (qtyByVariant.get(l.variantId) ?? 0) + l.quantity)
  const rules = ctx.personalizationRules
  const logoQty = input.lines.filter(l => l.designId && ctx.designs?.get(l.designId)?.hasLogo).reduce((a, l) => a + l.quantity, 0)
  let artReviewPending = !!rules && logoQty > 0 && logoQty < rules.artReviewFreeFrom
  for (const line of input.lines) {
    const found = findVariant(ctx.products, line.variantId)
    const design = line.designId ? ctx.designs?.get(line.designId) : undefined
    if (!found || found.product.status !== 'active' || !found.variant.active || (line.designId && (!design || design.variantId !== line.variantId || !rules))) { issues.push({ variantId: line.variantId, kind: 'unavailable', available: 0 }); continue }
    const avail = ctx.availableByVariant.get(line.variantId) ?? 0
    if (avail < (qtyByVariant.get(line.variantId) ?? line.quantity)) issues.push({ variantId: line.variantId, kind: 'insufficient_stock', available: avail })
    const pUnit = design && rules ? unitForQuantity(design.unitMinor, line.quantity, rules) : 0
    const artReviewMinor = design?.hasLogo && artReviewPending && rules ? rules.artReviewMinor : 0
    if (artReviewMinor) artReviewPending = false
    base.push({
      ...(design ? { personalization: { designId: design.id, summary: design.summary, unitMinor: pUnit, artReviewMinor, hasLogo: design.hasLogo } } : {}),
      variantId: line.variantId, productId: found.product.id, productName: found.product.name, variantLabel: variantLabel(found.variant),
      sku: found.variant.sku, assetId: found.variant.assetId ?? found.product.assetIds[0], quantity: line.quantity,
      unitPriceMinor: found.variant.priceMinor + pUnit, lineSubtotalMinor: (found.variant.priceMinor + pUnit) * line.quantity + artReviewMinor, taxCategory: found.product.taxCategory,
    })
  }
  const discountLines = base.map(l => ({ variantId: l.variantId, productId: l.productId, categoryIds: ctx.products.find(p => p.id === l.productId)?.categoryIds ?? [], lineSubtotalMinor: l.lineSubtotalMinor }))
  const promo = resolvePromotion(ctx.promotions, input.couponCode, discountLines, ctx.now, ctx.allowAutomaticPromotions)
  const eligibleWeights = discountLines.map(l => (promo.promotion && isLineEligible(promo.promotion, l) ? l.lineSubtotalMinor : 0))
  const discounts = allocate(promo.discountMinor, eligibleWeights)
  const lines: LineSnapshot[] = base.map((l, i) => {
    const discountMinor = discounts[i] ?? 0
    const bps = ctx.taxScheme.rates[l.taxCategory] ?? 0
    const taxable = l.lineSubtotalMinor - discountMinor
    const taxMinor = ctx.taxScheme.mode === 'exclusive' ? applyBasisPoints(taxable, bps) : taxable - Math.floor((taxable * 10000 + (10000 + bps) / 2) / (10000 + bps))
    return { ...l, discountMinor, taxMinor }
  })
  const subtotalMinor = sumMinor(lines.map(l => l.lineSubtotalMinor))
  const discountMinor = sumMinor(lines.map(l => l.discountMinor))
  const taxMinor = sumMinor(lines.map(l => l.taxMinor))
  let shippingMinor = 0
  let shippingError: string | undefined
  let shippingNote: string | undefined
  const method = ctx.shippingMethods.find(m => m.id === input.shippingMethodId)
  if (input.shippingMethodId) {
    if (!method) shippingError = 'Método de entrega no disponible'
    else {
      const sq = quoteShipping(method, ctx.shippingZones, ctx.useZones, input.address, subtotalMinor - discountMinor)
      if (sq.ok) { shippingMinor = sq.feeMinor; shippingNote = sq.freeApplied ? 'Envío gratis por monto mínimo' : sq.zoneName }
      else shippingError = sq.reason === 'no_coverage' ? 'No hay cobertura de entrega para esta dirección.' : sq.reason === 'address_required' ? 'Completa la dirección para cotizar la entrega.' : 'Método deshabilitado'
    }
  }
  const totalMinor = subtotalMinor - discountMinor + shippingMinor + (ctx.taxScheme.mode === 'exclusive' ? taxMinor : 0)
  const createdAt = ctx.now.toISOString()
  return {
    issues, shippingError,
    quote: {
      id, cartVersion: input.cartVersion, currency: 'USD', lineSnapshots: lines, subtotalMinor, discountMinor,
      promotionId: promo.promotion?.id, promotionName: promo.promotion?.name, couponCode: input.couponCode?.trim().toUpperCase() || undefined, couponReason: promo.couponReason,
      shippingMinor, shippingMethodId: method?.id, shippingNote, taxMinor, taxLabel: ctx.taxScheme.label, taxIncluded: ctx.taxScheme.mode === 'inclusive', totalMinor,
      createdAt, expiresAt: new Date(ctx.now.getTime() + ctx.ttlMinutes * 60_000).toISOString(),
    },
  }
}
