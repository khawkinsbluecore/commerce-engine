import type { Minor } from '~/core/utils/money'

export interface PickupLocation { name: string; address: string; hours: string; phone: string }
export interface ShippingMethod {
  id: string
  type: 'pickup' | 'delivery'
  name: string
  feeMinor: Minor
  freeThresholdMinor?: Minor
  etaText: string
  enabled: boolean
  zoneIds?: string[]
  coverageProvinces?: string[]
  pickupLocation?: PickupLocation
}
export interface ShippingArea { province: string; district?: string }
export interface ShippingZone { id: string; name: string; areas: ShippingArea[]; priority: number; feeMinor?: Minor; freeThresholdMinor?: Minor; enabled: boolean }
export interface DeliveryAddress { province: string; district: string; corregimiento: string; line1: string; reference: string }

export const PANAMA_AREAS: Record<string, string[]> = {
  'Panamá': ['Panamá', 'San Miguelito'],
  'Panamá Oeste': ['Arraiján', 'La Chorrera'],
  'Chiriquí': ['David', 'Boquete'],
  'Coclé': ['Penonomé', 'Aguadulce'],
  'Darién': ['Chepigana'],
}

const areaMatches = (a: ShippingArea, addr: Pick<DeliveryAddress, 'province' | 'district'>) =>
  a.province === addr.province && (!a.district || a.district === addr.district)

/** Highest priority (lowest number) enabled zone that covers the address and is attached to the method. */
export function matchZone(zones: ShippingZone[], method: ShippingMethod, addr: Pick<DeliveryAddress, 'province' | 'district'>): ShippingZone | undefined {
  return zones
    .filter(z => z.enabled && (method.zoneIds ?? []).includes(z.id) && z.areas.some(a => areaMatches(a, addr)))
    .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))[0]
}

export function findZoneOverlaps(zones: ShippingZone[]): string[] {
  const warnings: string[] = []
  zones.forEach((z, i) => zones.slice(i + 1).forEach(o => {
    if (z.areas.some(a => o.areas.some(b => a.province === b.province && (!a.district || !b.district || a.district === b.district))))
      warnings.push(`"${z.name}" y "${o.name}" se solapan; se usa la de menor número de prioridad.`)
  }))
  return warnings
}

export type ShippingQuote = { ok: true; feeMinor: Minor; zoneName?: string; freeApplied: boolean } | { ok: false; reason: 'no_coverage' | 'disabled' | 'address_required' }

/** `baseMinor` = subtotal after discount, excluding tax and shipping. */
export function quoteShipping(method: ShippingMethod, zones: ShippingZone[], useZones: boolean, addr: Pick<DeliveryAddress, 'province' | 'district'> | undefined, baseMinor: Minor): ShippingQuote {
  if (!method.enabled) return { ok: false, reason: 'disabled' }
  if (method.type === 'pickup') return { ok: true, feeMinor: method.feeMinor, freeApplied: false }
  if (!addr?.province) return { ok: false, reason: 'address_required' }
  let fee = method.feeMinor
  let threshold = method.freeThresholdMinor
  let zoneName: string | undefined
  if (useZones && method.zoneIds?.length) {
    const zone = matchZone(zones, method, addr)
    if (!zone) return { ok: false, reason: 'no_coverage' }
    fee = zone.feeMinor ?? fee
    threshold = zone.freeThresholdMinor ?? threshold
    zoneName = zone.name
  } else if (method.coverageProvinces && !method.coverageProvinces.includes(addr.province)) {
    return { ok: false, reason: 'no_coverage' }
  }
  const freeApplied = threshold !== undefined && baseMinor >= threshold
  return { ok: true, feeMinor: freeApplied ? 0 : fee, zoneName, freeApplied }
}
