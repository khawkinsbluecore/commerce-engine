import { z } from 'zod'
import { AppError } from '~/core/errors/app-error'
import { isValidMinor, type Minor } from '~/core/utils/money'
import { isValidSlug } from '~/core/utils/format'

export type ProductStatus = 'draft' | 'active' | 'archived'
export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = { draft: 'Borrador', active: 'Activo', archived: 'Archivado' }

export interface SeoMetadata { title?: string; description?: string; ogAssetId?: string; indexable: boolean }
export interface ProductOption { name: string; values: string[] }
export interface Variant {
  id: string
  productId: string
  sku: string
  optionValues: Record<string, string>
  priceMinor: Minor
  compareAtPriceMinor?: Minor
  active: boolean
  assetId?: string
  inventoryPolicy: 'deny'
}
export interface Product {
  id: string
  storeId: string
  slug: string
  name: string
  description: string
  highlights: string[]
  categoryIds: string[]
  collectionIds: string[]
  assetIds: string[]
  options: ProductOption[]
  variants: Variant[]
  status: ProductStatus
  taxCategory: string
  seo: SeoMetadata
  lowStockThreshold: number
  featured: boolean
  createdAt: string
  updatedAt: string
}
export interface Category { id: string; slug: string; name: string; description: string; coverAssetId?: string; parentId?: string; position: number; active: boolean; seo: SeoMetadata }
export interface Collection { id: string; slug: string; name: string; description: string; coverAssetId?: string; productIds: string[]; position: number; status: 'draft' | 'published'; seo: SeoMetadata }

export const MAX_VARIANT_COMBINATIONS = 24

export const normalizeSku = (sku: string) => sku.trim().toUpperCase().replace(/\s+/g, '-')

export function variantLabel(v: Pick<Variant, 'optionValues'>): string {
  const values = Object.values(v.optionValues)
  return values.length ? values.join(' / ') : 'Estándar'
}

export function priceRange(p: Product): { min: Minor; max: Minor } {
  const prices = p.variants.filter(v => v.active).map(v => v.priceMinor)
  return { min: Math.min(...prices, Infinity) === Infinity ? 0 : Math.min(...prices), max: Math.max(0, ...prices) }
}

/** Cartesian product of option values; bounded to avoid explosion. */
export function generateCombinations(options: ProductOption[]): Record<string, string>[] {
  const valid = options.filter(o => o.name.trim() && o.values.length)
  if (!valid.length) return [{}]
  const total = valid.reduce((acc, o) => acc * o.values.length, 1)
  if (total > MAX_VARIANT_COMBINATIONS) throw new AppError('VALIDATION', `Máximo ${MAX_VARIANT_COMBINATIONS} combinaciones (se generarían ${total}).`)
  return valid.reduce<Record<string, string>[]>((acc, opt) => acc.flatMap(combo => opt.values.map(v => ({ ...combo, [opt.name]: v }))), [{}])
}

export const comboKey = (values: Record<string, string>) => Object.keys(values).sort().map(k => `${k}=${values[k]}`).join('|')

export const productInputSchema = z.object({
  name: z.string().trim().min(2, 'Mínimo 2 caracteres').max(120, 'Máximo 120 caracteres'),
  slug: z.string().refine(isValidSlug, 'Usa minúsculas, números y guiones'),
  description: z.string().max(4000, 'Máximo 4000 caracteres'),
  taxCategory: z.string().min(1),
  lowStockThreshold: z.number().int().min(0).max(10000),
})

/** Invariants checked before saving. `otherSkus`/`otherSlugs` belong to other products of the same store. */
export function validateProduct(p: Product, ctx: { otherSkus: Set<string>; otherSlugs: Set<string> }): Record<string, string> {
  const errors: Record<string, string> = {}
  const parsed = productInputSchema.safeParse(p)
  if (!parsed.success) for (const issue of parsed.error.issues) errors[String(issue.path[0])] = issue.message
  if (ctx.otherSlugs.has(p.slug)) errors.slug = 'Este slug ya existe en la tienda'
  if (!p.variants.length) errors.variants = 'El producto necesita al menos una variante'
  const seenSku = new Set<string>()
  const seenCombo = new Set<string>()
  p.variants.forEach((v, i) => {
    const sku = normalizeSku(v.sku)
    if (!sku) errors[`variants.${i}.sku`] = 'SKU obligatorio'
    else if (seenSku.has(sku) || ctx.otherSkus.has(sku)) errors[`variants.${i}.sku`] = `SKU duplicado: ${sku}`
    seenSku.add(sku)
    const key = comboKey(v.optionValues)
    if (seenCombo.has(key)) errors[`variants.${i}.combo`] = 'Combinación repetida'
    seenCombo.add(key)
    if (!isValidMinor(v.priceMinor)) errors[`variants.${i}.price`] = 'Precio inválido'
    if (v.compareAtPriceMinor !== undefined && v.compareAtPriceMinor <= v.priceMinor) errors[`variants.${i}.compareAt`] = 'El precio de referencia debe ser mayor al precio'
  })
  if (p.status === 'active' && !p.variants.some(v => v.active)) errors.status = 'Un producto activo necesita una variante activa'
  return errors
}

export function wouldCreateCycle(categories: Category[], id: string, parentId?: string): boolean {
  let current = parentId
  const seen = new Set<string>()
  while (current) {
    if (current === id || seen.has(current)) return true
    seen.add(current)
    current = categories.find(c => c.id === current)?.parentId
  }
  return false
}
