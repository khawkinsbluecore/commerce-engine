import type { SeoMetadata } from '~/features/products/domain/product'

export type Section =
  | { type: 'hero'; id: string; visible: boolean; eyebrow: string; heading: string; subheading: string; ctaLabel: string; ctaHref: string; assetId?: string }
  | { type: 'featuredCategories'; id: string; visible: boolean; heading: string }
  | { type: 'featuredCollections'; id: string; visible: boolean; heading: string }
  | { type: 'productGrid'; id: string; visible: boolean; heading: string; source: 'featured' | 'collection'; collectionId?: string; limit: number }
  | { type: 'valueProps'; id: string; visible: boolean; items: { title: string; text: string }[] }
  | { type: 'richText'; id: string; visible: boolean; heading: string; paragraphs: string[] }
  | { type: 'faq'; id: string; visible: boolean; heading: string; items: { q: string; a: string }[] }

export type SectionType = Section['type']
export const SECTION_LABELS: Record<SectionType, string> = {
  hero: 'Hero / banner', featuredCategories: 'Categorías destacadas', featuredCollections: 'Colecciones', productGrid: 'Grilla de productos',
  valueProps: 'Propuesta comercial', richText: 'Texto', faq: 'Preguntas frecuentes',
}

export interface PageContent { title: string; sections: Section[] }
export interface Page {
  id: string
  slug: string
  kind: 'home' | 'info' | 'legal'
  published: PageContent
  draft: PageContent
  hasUnpublishedChanges: boolean
  seo: SeoMetadata
  updatedAt: string
  publishedAt: string
}

export function newSection(type: SectionType, id: string): Section {
  switch (type) {
    case 'hero': return { type, id, visible: true, eyebrow: '', heading: 'Nuevo banner', subheading: '', ctaLabel: 'Ver catálogo', ctaHref: '/catalogo' }
    case 'featuredCategories': return { type, id, visible: true, heading: 'Categorías' }
    case 'featuredCollections': return { type, id, visible: true, heading: 'Colecciones' }
    case 'productGrid': return { type, id, visible: true, heading: 'Productos', source: 'featured', limit: 4 }
    case 'valueProps': return { type, id, visible: true, items: [{ title: 'Beneficio', text: 'Describe el beneficio' }] }
    case 'richText': return { type, id, visible: true, heading: 'Título', paragraphs: ['Texto'] }
    case 'faq': return { type, id, visible: true, heading: 'Preguntas frecuentes', items: [{ q: 'Pregunta', a: 'Respuesta' }] }
  }
}

/** Section links must stay internal. */
export const isSafeCta = (href: string) => href.startsWith('/') && !href.startsWith('//')
