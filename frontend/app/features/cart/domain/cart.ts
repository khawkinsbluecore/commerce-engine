import { z } from 'zod'

export const MAX_LINE_QUANTITY = 99
export const quantitySchema = z.number().int('Solo cantidades enteras').min(1, 'Mínimo 1').max(MAX_LINE_QUANTITY, `Máximo ${MAX_LINE_QUANTITY}`)

export const persistedCartSchema = z.object({
  schemaVersion: z.literal(1),
  tenantId: z.string().min(1),
  storeId: z.string().min(1),
  version: z.number().int().min(0),
  lines: z.array(z.object({ variantId: z.string().min(1).max(64), quantity: quantitySchema, seenPriceMinor: z.number().int().min(0).optional(), designId: z.string().max(64).optional() })).max(50),
  couponCode: z.string().max(24).regex(/^[A-Za-z0-9_-]*$/).optional(),
  updatedAt: z.string(),
})
export type PersistedCart = z.infer<typeof persistedCartSchema>
export type CartLine = PersistedCart['lines'][number]

export const cartStorageKey = (tenantId: string, storeId: string) => `cartref:cart:v1:${tenantId}:${storeId}`

/** Adding the same variant sums quantities, capped at the max. */
export const lineKey = (l: { variantId: string; designId?: string }) => (l.designId ? `${l.variantId}::${l.designId}` : l.variantId)

export function addLine(lines: CartLine[], variantId: string, quantity: number, seenPriceMinor?: number, designId?: string): CartLine[] {
  quantitySchema.parse(quantity)
  const key = lineKey({ variantId, designId })
  const existing = lines.find(l => lineKey(l) === key)
  if (!existing) return [...lines, { variantId, quantity, seenPriceMinor, ...(designId ? { designId } : {}) }]
  quantitySchema.parse(existing.quantity + quantity)
  return lines.map(l => (lineKey(l) === key ? { ...l, quantity: l.quantity + quantity, seenPriceMinor: seenPriceMinor ?? l.seenPriceMinor } : l))
}

export function setLineQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  quantitySchema.parse(quantity)
  return lines.map(l => (lineKey(l) === key ? { ...l, quantity } : l))
}

export function parsePersistedCart(raw: string | null, scope: { tenantId: string; storeId: string }, now: Date, ttlDays: number): PersistedCart | null {
  if (!raw) return null
  try {
    const parsed = persistedCartSchema.safeParse(JSON.parse(raw))
    if (!parsed.success) return null
    const cart = parsed.data
    if (cart.tenantId !== scope.tenantId || cart.storeId !== scope.storeId) return null
    if (now.getTime() - new Date(cart.updatedAt).getTime() > ttlDays * 86_400_000) return null
    return cart
  } catch {
    return null
  }
}
