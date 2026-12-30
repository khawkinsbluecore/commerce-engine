<script setup lang="ts">
import { computed, useStoreContext } from '#imports'
import { LayoutDashboard, ShoppingBag, CreditCard, Users, Tag, Box, FolderTree, Layers, Boxes, FileText, Palette, Image, Search, Truck, Bell, BarChart3, ShieldCheck, UserCog, Activity, Lock, Wand2 } from 'lucide-vue-next'
import { can, ruleForAdminPath } from '~/features/security/domain/security'
import { hasCapability } from '~/core/config/capabilities'
import { useSessionStore } from '~/stores/session'
const session = useSessionStore()
const { capabilities } = useStoreContext()
const groups = [
  { group: 'Inicio', items: [{ label: 'Dashboard', to: '/admin', icon: LayoutDashboard }] },
  { group: 'Ventas', items: [{ label: 'Pedidos', to: '/admin/pedidos', icon: ShoppingBag }, { label: 'Pagos', to: '/admin/pagos', icon: CreditCard }, { label: 'Personalización', to: '/admin/personalizacion', icon: Wand2 }, { label: 'Clientes', to: '/admin/clientes', icon: Users }, { label: 'Promociones', to: '/admin/promociones', icon: Tag }] },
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
  <nav class="px-3 py-5 text-sm text-text" aria-label="Backoffice" data-testid="admin-sidebar">
    <p class="mb-6 px-3 text-2xl font-bold tracking-[-0.05em] text-text">Cartref<span class="text-accent">.</span><span class="ml-2 align-middle text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Engine</span></p>
    <div v-for="g in visible" :key="g.group" class="mb-4">
      <p class="mb-1 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{{ g.group }}</p>
      <NuxtLink v-for="i in g.items" :key="i.to" :to="i.to" class="group flex min-h-10 items-center gap-2.5 rounded-full px-3 font-medium text-text/80 transition-colors hover:bg-subtle hover:text-text" :exact-active-class="i.to === '/admin' || i.to === '/admin/seguridad' ? 'bg-brand-gradient !text-white [&>svg]:!text-white' : ''" :active-class="i.to === '/admin' || i.to === '/admin/seguridad' ? '' : 'bg-brand-gradient !text-white [&>svg]:!text-white'" :data-testid="`admin-nav-${slug(i.to)}`">
        <component :is="i.icon" class="size-4 text-muted" aria-hidden="true" />{{ i.label }}
      </NuxtLink>
    </div>
  </nav>
</template>
