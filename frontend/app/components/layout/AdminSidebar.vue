<script setup lang="ts">
import { LayoutDashboard, ShoppingBag, CreditCard, Users, Tag, Box, FolderTree, Layers, Boxes, FileText, Palette, Image, Search, Truck, Bell, BarChart3, ShieldCheck, UserCog, Activity, Lock } from 'lucide-vue-next'
import { can, ruleForAdminPath } from '~/features/security/domain/security'
import { hasCapability } from '~/core/config/capabilities'
import { useSessionStore } from '~/stores/session'
const session = useSessionStore()
const { capabilities } = useStoreContext()
const groups = [
  { group: 'Inicio', items: [{ label: 'Dashboard', to: '/admin', icon: LayoutDashboard }] },
  { group: 'Ventas', items: [{ label: 'Pedidos', to: '/admin/pedidos', icon: ShoppingBag }, { label: 'Pagos', to: '/admin/pagos', icon: CreditCard }, { label: 'Clientes', to: '/admin/clientes', icon: Users }, { label: 'Promociones', to: '/admin/promociones', icon: Tag }] },
  { group: 'Catálogo', items: [{ label: 'Productos', to: '/admin/productos', icon: Box }, { label: 'Categorías', to: '/admin/categorias', icon: FolderTree }, { label: 'Colecciones', to: '/admin/colecciones', icon: Layers }, { label: 'Inventario', to: '/admin/inventario', icon: Boxes }] },
  { group: 'Tienda', items: [{ label: 'Contenido', to: '/admin/contenido', icon: FileText }, { label: 'Marca', to: '/admin/marca', icon: Palette }, { label: 'Medios', to: '/admin/medios', icon: Image }, { label: 'SEO', to: '/admin/seo', icon: Search }] },
  { group: 'Operaciones', items: [{ label: 'Envíos', to: '/admin/envios', icon: Truck }, { label: 'Notificaciones', to: '/admin/notificaciones', icon: Bell }] },
  { group: 'Análisis', items: [{ label: 'Analítica', to: '/admin/analitica', icon: BarChart3 }] },
  { group: 'Configuración', items: [{ label: 'Seguridad', to: '/admin/seguridad', icon: ShieldCheck }, { label: 'Usuarios', to: '/admin/seguridad/usuarios', icon: UserCog }, { label: 'Roles', to: '/admin/seguridad/roles', icon: UserCog }, { label: 'Actividad', to: '/admin/seguridad/actividad', icon: Activity }, { label: 'Privacidad', to: '/admin/seguridad/privacidad', icon: Lock }] },
]
const visible = computed(() => groups.map(g => ({ ...g, items: g.items.filter(i => {
  const rule = ruleForAdminPath(i.to)
  if (!rule) return false
  if (rule.permission && !can(session.session?.permissions, rule.permission)) return false
  const cap = 'capability' in rule ? rule.capability : undefined
  return !cap || hasCapability(capabilities.value, cap)
}) })).filter(g => g.items.length))
const slug = (to: string) => to.split('/').filter(Boolean).slice(1).join('-') || 'dashboard'
</script>

<template>
  <nav class="px-3 py-5 text-sm text-slate-200" aria-label="Backoffice" data-testid="admin-sidebar">
    <p class="mb-5 px-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">Cartref Engine</p>
    <div v-for="g in visible" :key="g.group" class="mb-4">
      <p class="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{{ g.group }}</p>
      <NuxtLink v-for="i in g.items" :key="i.to" :to="i.to" class="flex min-h-10 items-center gap-2.5 rounded-md px-3 transition-colors hover:bg-slate-800" :exact-active-class="i.to === '/admin' || i.to === '/admin/seguridad' ? 'bg-slate-800 text-white font-medium' : ''" :active-class="i.to === '/admin' || i.to === '/admin/seguridad' ? '' : 'bg-slate-800 text-white font-medium'" :data-testid="`admin-nav-${slug(i.to)}`">
        <component :is="i.icon" class="size-4 text-slate-400" aria-hidden="true" />{{ i.label }}
      </NuxtLink>
    </div>
  </nav>
</template>
