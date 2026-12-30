export const PERMISSIONS = [
  'products.read', 'products.write', 'inventory.read', 'inventory.adjust', 'orders.read', 'orders.fulfill', 'orders.export',
  'payments.read', 'promotions.read', 'promotions.write', 'customers.read', 'shipping.read', 'shipping.write',
  'content.write', 'brand.write', 'media.write', 'seo.write', 'notifications.read', 'notifications.write', 'analytics.read',
  'security.users.write', 'security.roles.write', 'audit.read', 'privacy.manage',
] as const
export type Permission = (typeof PERMISSIONS)[number]

export const PERMISSION_LABELS: Record<Permission, string> = {
  'products.read': 'Ver productos', 'products.write': 'Editar productos', 'inventory.read': 'Ver inventario', 'inventory.adjust': 'Ajustar inventario',
  'orders.read': 'Ver pedidos', 'orders.fulfill': 'Operar pedidos', 'orders.export': 'Exportar datos sintéticos', 'payments.read': 'Ver pagos',
  'promotions.read': 'Ver promociones', 'promotions.write': 'Editar promociones', 'customers.read': 'Ver compradores', 'shipping.read': 'Ver envíos',
  'shipping.write': 'Configurar envíos', 'content.write': 'Editar contenido', 'brand.write': 'Editar marca', 'media.write': 'Gestionar medios',
  'seo.write': 'Editar SEO', 'notifications.read': 'Ver notificaciones', 'notifications.write': 'Editar plantillas', 'analytics.read': 'Ver analítica',
  'security.users.write': 'Gestionar usuarios', 'security.roles.write': 'Gestionar roles', 'audit.read': 'Ver actividad', 'privacy.manage': 'Gestionar privacidad',
}

export interface Role { id: string; name: string; description: string; permissions: Permission[]; system: boolean }
export interface StaffUser { id: string; name: string; email: string; roleId: string; status: 'active' | 'invited' | 'disabled'; lastSeenAt?: string }
export interface AuditEvent { id: string; actorId: string; actorName: string; action: string; subjectRef: string; result: 'ok' | 'denied' | 'error'; createdAt: string }

const P = (...p: Permission[]) => p
export const ROLE_PRESETS: Role[] = [
  { id: 'role_owner', name: 'Owner / Admin', description: 'Control total de la tienda demo', permissions: [...PERMISSIONS], system: true },
  { id: 'role_catalog', name: 'Catalog Manager', description: 'Catálogo, inventario, promociones y contenido', system: true,
    permissions: P('products.read', 'products.write', 'inventory.read', 'inventory.adjust', 'promotions.read', 'promotions.write', 'content.write', 'brand.write', 'media.write', 'seo.write') },
  { id: 'role_operator', name: 'Order Operator', description: 'Opera pedidos, pagos (lectura) y envíos', system: true,
    permissions: P('products.read', 'inventory.read', 'orders.read', 'orders.fulfill', 'payments.read', 'customers.read', 'shipping.read', 'notifications.read', 'analytics.read', 'promotions.read') },
  { id: 'role_analyst', name: 'Analyst', description: 'Lectura de catálogo y métricas agregadas', system: true,
    permissions: P('products.read', 'inventory.read', 'analytics.read', 'orders.export') },
]

export const can = (granted: readonly Permission[] | undefined, p: Permission) => !!granted && granted.includes(p)

/** Admin route → permission (first matching prefix wins; ordered from most specific). Deny by default for unknown admin routes. */
export const ADMIN_ROUTE_RULES: { prefix: string; permission: Permission; capability?: string }[] = [
  { prefix: '/admin/productos', permission: 'products.read' },
  { prefix: '/admin/personalizacion', permission: 'products.read' },
  { prefix: '/admin/categorias', permission: 'products.read' },
  { prefix: '/admin/colecciones', permission: 'products.read' },
  { prefix: '/admin/contenido', permission: 'content.write' },
  { prefix: '/admin/pedidos', permission: 'orders.read' },
  { prefix: '/admin/pagos', permission: 'payments.read' },
  { prefix: '/admin/inventario', permission: 'inventory.read' },
  { prefix: '/admin/clientes', permission: 'customers.read' },
  { prefix: '/admin/promociones', permission: 'promotions.read' },
  { prefix: '/admin/envios/zonas', permission: 'shipping.read', capability: 'shipping.zones' },
  { prefix: '/admin/envios', permission: 'shipping.read' },
  { prefix: '/admin/marca', permission: 'brand.write' },
  { prefix: '/admin/medios', permission: 'media.write' },
  { prefix: '/admin/notificaciones', permission: 'notifications.read' },
  { prefix: '/admin/analitica', permission: 'analytics.read' },
  { prefix: '/admin/seo', permission: 'seo.write' },
  { prefix: '/admin/seguridad/usuarios', permission: 'security.users.write' },
  { prefix: '/admin/seguridad/roles', permission: 'security.roles.write' },
  { prefix: '/admin/seguridad/actividad', permission: 'audit.read' },
  { prefix: '/admin/seguridad/privacidad', permission: 'privacy.manage' },
  { prefix: '/admin/seguridad', permission: 'audit.read' },
]

export function ruleForAdminPath(path: string) {
  if (path === '/admin' || path === '/admin/') return { prefix: '/admin', permission: null }
  return ADMIN_ROUTE_RULES.find(r => path === r.prefix || path.startsWith(`${r.prefix}/`))
}

/** Prevent removing the last active owner. */
export function wouldRemoveLastOwner(users: StaffUser[], userId: string, nextRoleId: string | null): boolean {
  const owners = users.filter(u => u.roleId === 'role_owner' && u.status === 'active')
  return owners.length === 1 && owners[0]?.id === userId && nextRoleId !== 'role_owner'
}
