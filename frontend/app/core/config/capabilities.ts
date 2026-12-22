export const CAPABILITIES = [
  'catalog.advancedFilters',
  'products.bulkEdit',
  'checkout.customerAccount',
  'customers.accounts',
  'promotions.advancedRules',
  'shipping.zones',
  'analytics.advanced',
  'branding.sectionLayouts',
  'security.granularRoles',
  'orders.export',
  'media.folders',
] as const

export type Capability = (typeof CAPABILITIES)[number]
export type CommerceProfile = 'commerce' | 'ecommerce'
export type ResolvedCapabilities = Record<Capability, boolean>

export const CAPABILITY_LABELS: Record<Capability, string> = {
  'catalog.advancedFilters': 'Filtros combinados de catálogo',
  'products.bulkEdit': 'Edición masiva de productos',
  'checkout.customerAccount': 'Checkout con cuenta de comprador',
  'customers.accounts': 'Cuentas de comprador',
  'promotions.advancedRules': 'Reglas promocionales avanzadas',
  'shipping.zones': 'Zonas de entrega',
  'analytics.advanced': 'Analítica ampliada',
  'branding.sectionLayouts': 'Secciones ordenables y layouts',
  'security.granularRoles': 'Permisos granulares',
  'orders.export': 'Exportación sintética de pedidos',
  'media.folders': 'Carpetas lógicas de medios',
}

const all = (value: boolean) => Object.fromEntries(CAPABILITIES.map(c => [c, value])) as ResolvedCapabilities

export const PROFILE_PRESETS: Record<CommerceProfile, { version: number; label: string; capabilities: ResolvedCapabilities }> = {
  commerce: { version: 1, label: 'Cartref Commerce', capabilities: all(false) },
  ecommerce: { version: 1, label: 'Cartref E-commerce', capabilities: all(true) },
}

const DEPENDENCIES: Partial<Record<Capability, Capability[]>> = {
  'checkout.customerAccount': ['customers.accounts'],
  'products.bulkEdit': [],
}

export function isCapability(value: string): value is Capability {
  return (CAPABILITIES as readonly string[]).includes(value)
}

/** Profile + allowed overrides. Unknown keys are ignored (default deny); unmet dependencies disable the capability. */
export function resolveCapabilities(profile: CommerceProfile, overrides: Record<string, boolean> = {}): { resolved: ResolvedCapabilities; warnings: string[] } {
  const resolved = { ...PROFILE_PRESETS[profile].capabilities }
  const warnings: string[] = []
  for (const [key, value] of Object.entries(overrides)) {
    if (isCapability(key)) resolved[key] = value === true
    else warnings.push(`Capacidad desconocida ignorada: ${key}`)
  }
  for (const cap of CAPABILITIES) {
    const deps = DEPENDENCIES[cap] ?? []
    if (resolved[cap] && deps.some(d => !resolved[d])) {
      resolved[cap] = false
      warnings.push(`${cap} deshabilitada: requiere ${deps.join(', ')}`)
    }
  }
  return { resolved, warnings }
}

export function hasCapability(resolved: ResolvedCapabilities, cap: string): boolean {
  return isCapability(cap) && resolved[cap] === true
}
