import type { SeoMetadata } from '~/features/products/domain/product'

export type Section =
  | { type: 'hero'; id: string; visible: boolean; eyebrow: string; heading: string; subheading: string; ctaLabel: string; ctaHref: string; assetId?: string }
  | { type: 'featuredCategories'; id: string; visible: boolean; heading: string }
  | { type: 'featuredCollections'; id: string; visible: boolean; heading: string }
  | { type: 'productGrid'; id: string; visible: boolean; heading: string; source: 'featured' | 'collection'; collectionId?: string; limit: number }
  | { type: 'valueProps'; id: string; visible: boolean; items: { title: string; text: string }[] }
  | { type: 'richText'; id: string; visible: boolean; heading: string; paragraphs: string[] }
  | { type: 'faq'; id: string; visible: boolean; heading: string; items: { q: string; a: string }[] }
  | { type: 'promoSplit'; id: string; visible: boolean; eyebrow: string; heading: string; subheading: string; highlight: string; ctaLabel: string; ctaHref: string; mainAssetId?: string; sideAssetId?: string; accentAssetId?: string }
  | { type: 'testimonials'; id: string; visible: boolean; heading: string; items: Testimonial[] }
  | { type: 'featureTabs'; id: string; visible: boolean; tabs: FeatureTab[] }

export interface Testimonial { name: string; rating: number; text: string; assetId?: string }
export interface FeatureTab { label: string; eyebrow: string; accent: string; heading: string; text: string; ctaLabel: string; ctaHref: string; assetId?: string; statValue: string; statLabel: string; quote: string; quoteName: string }

export type SectionType = Section['type']
export const SECTION_LABELS: Record<SectionType, string> = {
  hero: 'Hero / banner', featuredCategories: 'Categorías destacadas', featuredCollections: 'Colecciones', productGrid: 'Grilla de productos',
  valueProps: 'Propuesta comercial', richText: 'Texto', faq: 'Preguntas frecuentes',
  promoSplit: 'Destacado dividido (edición especial)', testimonials: 'Testimonios de la comunidad', featureTabs: 'Beneficios en pestañas',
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
    case 'promoSplit': return { type, id, visible: true, eyebrow: 'Edición especial', heading: 'Nuevo lanzamiento', subheading: 'Describe la propuesta en una línea.', highlight: '', ctaLabel: 'Compra ahora', ctaHref: '/catalogo' }
    case 'testimonials': return { type, id, visible: true, heading: 'la confianza de nuestra comunidad', items: [newTestimonial()] }
    case 'featureTabs': return { type, id, visible: true, tabs: [newFeatureTab()] }
  }
}

/** Section links must stay internal. */
export const isSafeCta = (href: string) => href.startsWith('/') && !href.startsWith('//')

export const newTestimonial = (): Testimonial => ({ name: 'Cliente demo', rating: 5, text: 'Escribe aquí la reseña.' })
export const newFeatureTab = (): FeatureTab => ({ label: 'Beneficio', eyebrow: 'Hecho por', accent: 'tu marca', heading: 'Título del beneficio', text: 'Explica el beneficio en dos o tres líneas.', ctaLabel: 'Ver productos', ctaHref: '/catalogo', statValue: '100%', statLabel: 'Dato destacado', quote: 'Comentario breve de un cliente.', quoteName: 'Cliente demo' })

/** Every button link in a section must be an internal route. */
export const sectionCtas = (s: Section): string[] => (s.type === 'hero' || s.type === 'promoSplit' ? [s.ctaHref] : s.type === 'featureTabs' ? s.tabs.map(t => t.ctaHref) : [])
