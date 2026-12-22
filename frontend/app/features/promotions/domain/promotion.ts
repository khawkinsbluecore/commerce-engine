import { z } from 'zod'
import { applyBasisPoints, type Minor } from '~/core/utils/money'

export type PromotionMode = 'percentage' | 'fixed'
export type PromotionScope = { type: 'all' } | { type: 'products'; ids: string[] } | { type: 'categories'; ids: string[] }
export type StoredPromotionStatus = 'draft' | 'active' | 'disabled'
export type EffectivePromotionStatus = 'draft' | 'active' | 'scheduled' | 'expired' | 'disabled'

export interface Promotion {
  id: string
  name: string
  code?: string
  automatic: boolean
  mode: PromotionMode
  value: number
  scope: PromotionScope
  minimumMinor: Minor
  startAt: string
  endAt: string
  usageLimit?: number
  usageCount: number
  status: StoredPromotionStatus
  combinable: false
}

export const PROMOTION_STATUS_LABELS: Record<EffectivePromotionStatus, string> = {
  draft: 'Borrador', active: 'Activa', scheduled: 'Programada', expired: 'Vencida', disabled: 'Desactivada',
}

export function effectiveStatus(p: Promotion, now: Date): EffectivePromotionStatus {
  if (p.status !== 'active') return p.status
  if (now < new Date(p.startAt)) return 'scheduled'
  if (now > new Date(p.endAt)) return 'expired'
  return 'active'
}

export const promotionSchema = z.object({
  name: z.string().trim().min(2, 'Nombre obligatorio').max(80),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,24}$/, '3-24 caracteres: letras, números, guion').optional(),
  mode: z.enum(['percentage', 'fixed']),
  value: z.number().int().positive('Debe ser mayor a cero'),
  minimumMinor: z.number().int().min(0),
  startAt: z.string().min(1),
  endAt: z.string().min(1),
  usageLimit: z.number().int().positive().optional(),
}).superRefine((p, ctx) => {
  if (p.mode === 'percentage' && p.value > 100) ctx.addIssue({ code: 'custom', path: ['value'], message: 'El porcentaje debe ser entre 1 y 100' })
  if (new Date(p.endAt) <= new Date(p.startAt)) ctx.addIssue({ code: 'custom', path: ['endAt'], message: 'La fecha final debe ser posterior al inicio' })
})

export interface DiscountLine { variantId: string; productId: string; categoryIds: string[]; lineSubtotalMinor: Minor }
export type EligibilityReason = 'ok' | 'not_found' | 'inactive' | 'scheduled' | 'expired' | 'minimum' | 'scope' | 'usage_limit'
export const ELIGIBILITY_MESSAGES: Record<EligibilityReason, string> = {
  ok: 'Cupón aplicado.', not_found: 'El cupón no existe.', inactive: 'El cupón no está activo.', scheduled: 'El cupón aún no está vigente.',
  expired: 'El cupón venció.', minimum: 'No alcanzas el monto mínimo de compra.', scope: 'Ningún artículo del carrito es elegible.', usage_limit: 'El cupón alcanzó su límite de usos.',
}

const inScope = (p: Promotion, l: DiscountLine) =>
  p.scope.type === 'all' || (p.scope.type === 'products' ? p.scope.ids.includes(l.productId) : l.categoryIds.some(c => (p.scope as { ids: string[] }).ids.includes(c)))

export function evaluatePromotion(p: Promotion | undefined, lines: DiscountLine[], now: Date): { reason: EligibilityReason; discountMinor: Minor; eligibleMinor: Minor } {
  if (!p) return { reason: 'not_found', discountMinor: 0, eligibleMinor: 0 }
  const status = effectiveStatus(p, now)
  if (status === 'scheduled') return { reason: 'scheduled', discountMinor: 0, eligibleMinor: 0 }
  if (status === 'expired') return { reason: 'expired', discountMinor: 0, eligibleMinor: 0 }
  if (status !== 'active') return { reason: 'inactive', discountMinor: 0, eligibleMinor: 0 }
  if (p.usageLimit !== undefined && p.usageCount >= p.usageLimit) return { reason: 'usage_limit', discountMinor: 0, eligibleMinor: 0 }
  const subtotal = lines.reduce((a, l) => a + l.lineSubtotalMinor, 0)
  if (subtotal < p.minimumMinor) return { reason: 'minimum', discountMinor: 0, eligibleMinor: 0 }
  const eligibleMinor = lines.filter(l => inScope(p, l)).reduce((a, l) => a + l.lineSubtotalMinor, 0)
  if (eligibleMinor === 0) return { reason: 'scope', discountMinor: 0, eligibleMinor: 0 }
  const raw = p.mode === 'percentage' ? applyBasisPoints(eligibleMinor, p.value * 100) : p.value
  return { reason: 'ok', discountMinor: Math.min(raw, eligibleMinor), eligibleMinor }
}

export const isLineEligible = inScope

/**
 * Precedence (documented): a valid coupon wins over automatic promotions; otherwise the automatic promotion with the
 * highest discount applies (ties: lowest id). Never more than one promotion per order.
 */
export function resolvePromotion(all: Promotion[], code: string | undefined, lines: DiscountLine[], now: Date, allowAutomatic: boolean) {
  const coupon = code ? all.find(p => p.code === code.trim().toUpperCase() && !p.automatic) : undefined
  const couponResult = code ? evaluatePromotion(coupon, lines, now) : undefined
  if (coupon && couponResult?.reason === 'ok') return { promotion: coupon, ...couponResult, couponReason: 'ok' as EligibilityReason }
  let best: { promotion: Promotion; discountMinor: Minor; eligibleMinor: Minor } | undefined
  if (allowAutomatic) {
    for (const p of [...all].filter(x => x.automatic).sort((a, b) => a.id.localeCompare(b.id))) {
      const r = evaluatePromotion(p, lines, now)
      if (r.reason === 'ok' && (!best || r.discountMinor > best.discountMinor)) best = { promotion: p, discountMinor: r.discountMinor, eligibleMinor: r.eligibleMinor }
    }
  }
  return { promotion: best?.promotion, discountMinor: best?.discountMinor ?? 0, eligibleMinor: best?.eligibleMinor ?? 0, couponReason: couponResult?.reason }
}
