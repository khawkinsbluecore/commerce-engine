import type { Product, Category, Collection } from '~/features/products/domain/product'
import type { Page } from '~/features/storefront/domain/content'
import { priceRange } from '~/features/products/domain/product'

export interface Redirect { id: string; from: string; to: string; createdAt: string; status: 'pending_backend' }
export interface SeoEntity { id: string; kind: 'home' | 'product' | 'category' | 'collection' | 'page'; name: string; path: string; title: string; description: string; indexable: boolean; ogAssetId?: string; issues: string[] }

export const canonicalUrl = (origin: string, path: string) => `${origin.replace(/\/$/, '')}${path.split('?')[0]}`

/** Safe JSON-LD serialisation: escapes characters that could close the script tag. */
export const safeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')

export function productJsonLd(p: Product, origin: string, imageUrl: string | undefined, available: boolean, storeName: string) {
  const { min } = priceRange(p)
  return {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.seo.description || p.description.slice(0, 160),
    sku: p.variants[0]?.sku, image: imageUrl ? [imageUrl] : undefined, brand: { '@type': 'Brand', name: storeName },
    offers: { '@type': 'Offer', priceCurrency: 'USD', price: (min / 100).toFixed(2), availability: available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: canonicalUrl(origin, `/producto/${p.slug}`) },
  }
}

export const breadcrumbJsonLd = (origin: string, items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: canonicalUrl(origin, it.path) })),
})

function issuesFor(title: string, description: string, slug: string, dupSlugs: Set<string>): string[] {
  const issues: string[] = []
  if (!title) issues.push('Falta título SEO')
  else if (title.length > 60) issues.push('Título mayor a 60 caracteres')
  if (!description) issues.push('Falta descripción')
  else if (description.length > 160) issues.push('Descripción mayor a 160 caracteres')
  if (dupSlugs.has(slug)) issues.push('Slug duplicado')
  return issues
}

const dups = (slugs: string[]) => new Set(slugs.filter((s, i) => slugs.indexOf(s) !== i))

export function buildSeoEntities(data: { products: Product[]; categories: Category[]; collections: Collection[]; pages: Page[] }): SeoEntity[] {
  const pd = dups(data.products.map(p => p.slug))
  const home = data.pages.find(p => p.kind === 'home')
  const list: SeoEntity[] = []
  if (home) list.push({ id: home.id, kind: 'home', name: 'Inicio', path: '/', title: home.seo.title ?? '', description: home.seo.description ?? '', indexable: home.seo.indexable, ogAssetId: home.seo.ogAssetId, issues: issuesFor(home.seo.title ?? '', home.seo.description ?? '', '', new Set()) })
  for (const p of data.products.filter(x => x.status !== 'archived')) list.push({ id: p.id, kind: 'product', name: p.name, path: `/producto/${p.slug}`, title: p.seo.title ?? '', description: p.seo.description ?? '', indexable: p.seo.indexable && p.status === 'active', ogAssetId: p.seo.ogAssetId, issues: issuesFor(p.seo.title ?? '', p.seo.description ?? '', p.slug, pd) })
  for (const c of data.categories) list.push({ id: c.id, kind: 'category', name: c.name, path: `/categorias/${c.slug}`, title: c.seo.title ?? '', description: c.seo.description ?? '', indexable: c.seo.indexable && c.active, ogAssetId: c.seo.ogAssetId, issues: issuesFor(c.seo.title ?? '', c.seo.description ?? '', c.slug, new Set()) })
  for (const c of data.collections) list.push({ id: c.id, kind: 'collection', name: c.name, path: `/colecciones/${c.slug}`, title: c.seo.title ?? '', description: c.seo.description ?? '', indexable: c.seo.indexable && c.status === 'published', ogAssetId: c.seo.ogAssetId, issues: issuesFor(c.seo.title ?? '', c.seo.description ?? '', c.slug, new Set()) })
  for (const p of data.pages.filter(x => x.kind !== 'home')) list.push({ id: p.id, kind: 'page', name: p.published.title, path: `/${p.kind === 'legal' ? 'legal' : 'paginas'}/${p.slug}`, title: p.seo.title ?? '', description: p.seo.description ?? '', indexable: p.seo.indexable, ogAssetId: p.seo.ogAssetId, issues: issuesFor(p.seo.title ?? '', p.seo.description ?? '', p.slug, new Set()) })
  return list
}

/** Only published, indexable public routes; never admin/account/checkout. */
export const generateSitemapEntries = (origin: string, entities: SeoEntity[]) => entities.filter(e => e.indexable).map(e => canonicalUrl(origin, e.path))
