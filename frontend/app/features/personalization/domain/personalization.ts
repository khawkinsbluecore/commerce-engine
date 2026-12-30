import type { Minor } from '~/core/utils/money'

export type ElementType = 'text' | 'initials' | 'icon' | 'logo'
export type Technique = 'laser' | 'print' | 'label'
export type ModelShape = 'mug' | 'tumbler' | 'bag'

export interface Zone { id: string; name: string; widthMm: number; heightMm: number; maxChars: number; allowed: ElementType[]; u0: number; u1: number; v0: number; v1: number }
export interface PersonalizationTemplate { productId: string; enabled: boolean; technique: Technique; shape: ModelShape; modelUrl?: string; modelName?: string; printMesh?: string; modelRotationY?: number; zones: Zone[]; fonts: string[]; leadTimeDays: number }
export interface PriceRules { textMinor: Minor; iconMinor: Minor; comboMinor: Minor; extraZoneMinor: Minor; logoMinor: Minor; artReviewMinor: Minor; artReviewFreeFrom: number; volume: { min: number; bps: number }[]; quoteFrom: number }
export interface DesignElement { id: string; type: ElementType; zoneId: string; x: number; y: number; scale: number; rotation: number; text?: string; font?: string; color?: string; iconId?: string; logoDataUrl?: string; logoFileId?: string; logoName?: string; logoW?: number; logoH?: number }
export interface Design { id: string; productId: string; variantId: string; elements: DesignElement[]; previewDataUrl?: string; unitMinor: Minor; summary: string; hasLogo: boolean; createdAt: string }
export type ProductionStatus = 'art_review' | 'proof_sent' | 'approved' | 'in_production' | 'ready' | 'rejected'
export interface ProductionJob { id: string; orderId: string; orderNumber: string; designId: string; productName: string; variantLabel: string; quantity: number; status: ProductionStatus; note?: string; dueDate: string; updatedAt: string }
export interface B2BQuote { id: string; company: string; contactName: string; email: string; productId: string; quantity: number; notes: string; status: 'new' | 'quoted' | 'won' | 'lost'; quotedUnitMinor?: Minor; createdAt: string }

export const PRODUCTION_LABELS: Record<ProductionStatus, string> = { art_review: 'Revisión de arte', proof_sent: 'Prueba enviada', approved: 'Aprobado', in_production: 'En producción', ready: 'Listo', rejected: 'Arte rechazado' }
export const PRODUCTION_NEXT: Record<ProductionStatus, ProductionStatus[]> = { art_review: ['proof_sent', 'rejected'], proof_sent: ['approved', 'rejected'], approved: ['in_production'], in_production: ['ready'], ready: [], rejected: ['art_review'] }
export const TECHNIQUE_LABELS: Record<Technique, string> = { laser: 'Grabado láser', print: 'Impresión a color', label: 'Etiqueta impresa' }
export const ELEMENT_LABELS: Record<ElementType, string> = { text: 'Texto', initials: 'Iniciales', icon: 'Ícono', logo: 'Logo propio' }
export const LASER_COLOR = '#D9DCE1'
export const FONT_CHOICES = ['DM Sans', 'Playfair Display', 'Caveat', 'Bebas Neue', 'Space Mono']
export const DEFAULT_RULES: PriceRules = { textMinor: 500, iconMinor: 500, comboMinor: 700, extraZoneMinor: 400, logoMinor: 800, artReviewMinor: 1000, artReviewFreeFrom: 12, volume: [{ min: 12, bps: 1500 }, { min: 50, bps: 2500 }], quoteFrom: 100 }

/** 24x24 single-path icons (original simple shapes). */
export const ICONS: { id: string; name: string; path: string }[] = [
  { id: 'star', name: 'Estrella', path: 'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z' },
  { id: 'heart', name: 'Corazón', path: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z' },
  { id: 'bolt', name: 'Rayo', path: 'M13 2L4 14h6l-1 8 9-12h-6z' },
  { id: 'bean', name: 'Grano de café', path: 'M12 3c4.4 0 7 3.8 7 9s-2.6 9-7 9-7-3.8-7-9 2.6-9 7-9zm0 2c-1.6 2-1.6 4.6 0 7s1.6 5 0 7c2.9-1.7 2.9-5.3 1.1-7.6-1.6-2.1-1.7-4.6-1.1-6.4z' },
  { id: 'leaf', name: 'Hoja', path: 'M20 4C10 4 4 9 4 16c0 1.3.2 2.5.6 3.6C6 14 9.5 10.5 15 9c-4.6 2.3-7.6 5.6-9 10.4 1.1.4 2.3.6 3.5.6C16 20 20 13 20 4z' },
  { id: 'flower', name: 'Flor', path: 'M12 8.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM5.5 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm13 0a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM12 14.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z' },
  { id: 'moon', name: 'Luna', path: 'M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z' },
  { id: 'sun', name: 'Sol', path: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v3h-2zm0 19h2v3h-2zM1 11h3v2H1zm19 0h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zm12.1 12.1l1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z' },
  { id: 'note', name: 'Nota musical', path: 'M9 3v11.3A3.5 3.5 0 1 0 11 17.5V8h6V3z' },
  { id: 'paw', name: 'Huella', path: 'M12 13c3 0 6 3 6 5.5 0 1.7-1.6 2.5-3 2.5-1.2 0-2-.6-3-.6s-1.8.6-3 .6c-1.4 0-3-.8-3-2.5C6 16 9 13 12 13zM6 7.5a2 2.5 0 1 1 0 5 2 2.5 0 0 1 0-5zm12 0a2 2.5 0 1 1 0 5 2 2.5 0 0 1 0-5zM9.5 3a2 2.5 0 1 1 0 5 2 2.5 0 0 1 0-5zm5 0a2 2.5 0 1 1 0 5 2 2.5 0 0 1 0-5z' },
  { id: 'cup', name: 'Taza', path: 'M3 6h13v7a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zm13 2h1.5a3 3 0 0 1 0 6H16v-2h1.5a1 1 0 0 0 0-2H16zM2 20h16v2H2z' },
  { id: 'mountain', name: 'Montaña', path: 'M2 20L9 7l4 7 2-3 7 9z' },
]

const BAD_WORDS = ['puta', 'mierda', 'pendejo', 'idiota', 'estupido', 'estúpido', 'verga', 'coño', 'hijueputa', 'carajo']
const hasBadWord = (t: string) => { const n = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return BAD_WORDS.some(w => n.includes(w.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) }

export function validateDesign(elements: DesignElement[], tpl: PersonalizationTemplate): string[] {
  const errors: string[] = []
  if (!elements.length) errors.push('Agrega al menos un elemento a tu diseño.')
  for (const e of elements) {
    const z = tpl.zones.find(x => x.id === e.zoneId)
    if (!z) { errors.push('Un elemento está en una zona que ya no existe.'); continue }
    if (!z.allowed.includes(e.type)) errors.push(`${ELEMENT_LABELS[e.type]} no se permite en la zona ${z.name}.`)
    if (e.type === 'text' || e.type === 'initials') {
      const t = (e.text ?? '').trim()
      if (!t) errors.push(`Escribe el texto del elemento en ${z.name}.`)
      if (e.type === 'initials' && !/^[A-Za-zÁÉÍÓÚÑáéíóúñ.&\s]{1,4}$/.test(t)) errors.push('Las iniciales admiten hasta 4 letras.')
      if (t.length > z.maxChars) errors.push(`${z.name}: máximo ${z.maxChars} caracteres.`)
      if (hasBadWord(t)) errors.push('El texto contiene palabras no permitidas.')
      if (e.font && !tpl.fonts.includes(e.font)) errors.push('Fuente no disponible para este producto.')
    }
    if (e.type === 'icon' && !ICONS.some(i => i.id === e.iconId)) errors.push('Elige un ícono de la galería.')
    if (e.type === 'logo' && !e.logoDataUrl?.startsWith('data:image/png')) errors.push('Sube un logo válido.')
    if (e.x < 0 || e.x > 1 || e.y < 0 || e.y > 1 || e.scale < 0.15 || e.scale > 1) errors.push(`Un elemento quedó fuera de la zona ${z.name}.`)
  }
  return [...new Set(errors)]
}

/** Personalization price per unit before volume discount. */
export function designBaseUnitMinor(elements: DesignElement[], rules: PriceRules): Minor {
  const zones = [...new Set(elements.map(e => e.zoneId))]
  return zones.reduce((sum, zid, i) => {
    const els = elements.filter(e => e.zoneId === zid)
    const textish = els.some(e => e.type === 'text' || e.type === 'initials')
    const icon = els.some(e => e.type === 'icon')
    const logos = els.filter(e => e.type === 'logo').length
    const zoneMinor = (textish && icon ? rules.comboMinor : textish ? rules.textMinor : icon ? rules.iconMinor : 0) + logos * rules.logoMinor
    return sum + zoneMinor + (i > 0 ? rules.extraZoneMinor : 0)
  }, 0)
}

export const volumeBps = (qty: number, rules: PriceRules) => [...rules.volume].sort((a, b) => b.min - a.min).find(v => qty >= v.min)?.bps ?? 0
export const unitForQuantity = (baseUnit: Minor, qty: number, rules: PriceRules) => Math.round(baseUnit * (10000 - volumeBps(qty, rules)) / 10000)

export function designSummary(elements: DesignElement[], tpl: PersonalizationTemplate): string {
  return elements.map(e => {
    const z = tpl.zones.find(x => x.id === e.zoneId)?.name ?? ''
    const what = e.type === 'icon' ? `ícono ${ICONS.find(i => i.id === e.iconId)?.name ?? ''}` : e.type === 'logo' ? 'logo propio' : `${ELEMENT_LABELS[e.type].toLowerCase()} "${e.text}"${e.font ? ` (${e.font})` : ''}`
    return `${z}: ${what}`
  }).join(' · ')
}
