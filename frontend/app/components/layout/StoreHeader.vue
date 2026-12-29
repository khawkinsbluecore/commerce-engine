<script setup lang="ts">
import { computed, ref, useAssets, useAsyncData, useCapabilities, useCommerce, useRoute, useStoreContext, watch } from '#imports'
import { ChevronDown, Menu, Search, ShoppingBag, User } from 'lucide-vue-next'
import { useCartStore } from '~/stores/cart'
const { config } = useStoreContext()
const { has } = useCapabilities()
const cart = useCartStore()
const { services } = useCommerce()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const mobileOpen = ref(false)
const shopOpen = ref(false)
const assets = useAssets()
const route = useRoute()
watch(() => route.fullPath, () => { shopOpen.value = false })
const logoSrc = computed(() => (config.value.brand.logoAssetId ? assets.value.get(config.value.brand.logoAssetId)?.src : undefined))
const about = computed(() => nav.value?.pages.find(p => p.kind === 'info'))
const link = 'rounded-full px-3 py-2 text-sm font-semibold text-text/85 transition-colors hover:bg-black/5 hover:text-text'
</script>

<template>
  <header class="sticky top-[var(--demo-h,36px)] z-40 h-0" data-testid="store-header" @keydown.esc="shopOpen = false">
    <div class="mx-auto max-w-[1240px] px-3 pt-3 sm:px-6">
      <div class="glass relative flex h-16 items-center gap-2 rounded-full border border-white/70 px-3 shadow-[0_12px_32px_-14px_rgba(0,0,0,.35)] sm:px-6">
        <button type="button" class="grid size-11 place-items-center rounded-full hover:bg-black/5 lg:hidden" aria-label="Abrir menú" data-testid="store-mobile-menu" @click="mobileOpen = true"><Menu class="size-5" aria-hidden="true" /></button>
        <NuxtLink to="/" class="truncate text-xl font-bold tracking-[-0.05em] text-text sm:text-2xl" data-testid="store-logo"><img v-if="logoSrc" :src="logoSrc" :alt="config.brand.logoText" class="h-9 w-auto max-w-[170px] object-contain"><template v-else>{{ config.brand.logoText }}</template></NuxtLink>
        <nav class="mx-auto hidden items-center gap-1 lg:flex" aria-label="Principal">
          <button type="button" :class="[link, 'inline-flex items-center gap-1']" :aria-expanded="shopOpen" aria-controls="shop-menu" data-testid="nav-shop-toggle" @click="shopOpen = !shopOpen">Comprar <ChevronDown :class="['size-4 transition-transform', shopOpen ? 'rotate-180' : '']" aria-hidden="true" /></button>
          <NuxtLink to="/catalogo" :class="link" data-testid="nav-catalog">Catálogo</NuxtLink>
          <NuxtLink to="/colecciones" :class="link" data-testid="nav-collections">Colecciones</NuxtLink>
          <NuxtLink v-if="about" :to="`/paginas/${about.slug}`" :class="link" data-testid="nav-about">{{ about.title }}</NuxtLink>
          <NuxtLink to="/contacto" :class="link" data-testid="nav-contact">Soporte</NuxtLink>
        </nav>
        <div class="ml-auto flex items-center lg:ml-0">
          <NuxtLink to="/catalogo" class="grid size-11 place-items-center rounded-full hover:bg-black/5" aria-label="Buscar en el catálogo" data-testid="nav-search"><Search class="size-5" aria-hidden="true" /></NuxtLink>
          <NuxtLink v-if="has('customers.accounts')" to="/cuenta" class="grid size-11 place-items-center rounded-full hover:bg-black/5" aria-label="Mi cuenta" data-testid="store-account-link"><User class="size-5" aria-hidden="true" /></NuxtLink>
          <button type="button" class="relative grid size-11 place-items-center rounded-full hover:bg-black/5" data-testid="cart-open-button" @click="cart.drawerOpen = true">
            <ShoppingBag class="size-5" aria-hidden="true" />
            <ClientOnly><span class="sr-only">Carrito: {{ cart.count }} artículos</span><span v-if="cart.count" class="bg-brand-gradient absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-on-primary" aria-hidden="true" data-testid="cart-badge">{{ cart.count }}</span></ClientOnly>
          </button>
        </div>
        <Transition enter-from-class="opacity-0 -translate-y-2" leave-to-class="opacity-0 -translate-y-2" enter-active-class="transition-[opacity,transform] duration-200" leave-active-class="transition-[opacity,transform] duration-150">
          <div v-if="shopOpen" id="shop-menu" class="absolute inset-x-0 top-[calc(100%+10px)] hidden rounded-[28px] border border-line bg-surface p-6 shadow-[0_30px_60px_-25px_rgba(0,0,0,.4)] lg:block" data-testid="shop-menu">
            <div class="grid grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-8">
              <div>
                <p class="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-muted">Categorías</p>
                <div class="grid grid-cols-3 gap-4">
                  <NuxtLink v-for="c in nav?.categories" :key="c.id" :to="`/categorias/${c.slug}`" class="group" :data-testid="`shop-menu-category-${c.slug}`">
                    <ResponsiveImage :asset-id="c.coverAssetId" ratio="aspect-[4/3] rounded-2xl" img-class="transition-transform duration-500 group-hover:scale-105" sizes="260px" />
                    <span class="mt-2 block text-sm font-bold text-text">{{ c.name }}</span>
                  </NuxtLink>
                </div>
              </div>
              <div>
                <p class="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-muted">Colecciones</p>
                <ul class="space-y-1">
                  <li v-for="c in nav?.collections" :key="c.id"><NuxtLink :to="`/colecciones/${c.slug}`" class="block rounded-xl px-3 py-2 text-sm font-semibold text-text hover:bg-subtle" :data-testid="`shop-menu-collection-${c.slug}`">{{ c.name }}</NuxtLink></li>
                </ul>
                <AppButton to="/catalogo" block class="mt-5" data-testid="shop-menu-all">Ver todo el catálogo</AppButton>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
    <div v-if="shopOpen" class="fixed inset-0 -z-10 hidden lg:block" aria-hidden="true" @click="shopOpen = false" />
    <AppDialog v-model:open="mobileOpen" title="Menú" side="right">
      <nav class="flex flex-col gap-1 text-base" aria-label="Móvil" @click="mobileOpen = false">
        <p class="px-2 pt-1 text-xs font-bold uppercase tracking-[0.15em] text-muted">Comprar</p>
        <NuxtLink v-for="c in nav?.categories" :key="c.id" :to="`/categorias/${c.slug}`" class="flex items-center gap-3 rounded-2xl px-2 py-2 font-semibold hover:bg-subtle"><ResponsiveImage :asset-id="c.coverAssetId" ratio="size-12 shrink-0 rounded-xl" sizes="48px" />{{ c.name }}</NuxtLink>
        <NuxtLink to="/catalogo" class="rounded-2xl px-2 py-3 font-semibold hover:bg-subtle">Catálogo completo</NuxtLink>
        <NuxtLink to="/colecciones" class="rounded-2xl px-2 py-3 font-semibold hover:bg-subtle">Colecciones</NuxtLink>
        <NuxtLink v-if="about" :to="`/paginas/${about.slug}`" class="rounded-2xl px-2 py-3 font-semibold hover:bg-subtle">{{ about.title }}</NuxtLink>
        <NuxtLink to="/contacto" class="rounded-2xl px-2 py-3 font-semibold hover:bg-subtle">Soporte y contacto</NuxtLink>
      </nav>
    </AppDialog>
    <ClientOnly><CartDrawer /></ClientOnly>
  </header>
</template>
