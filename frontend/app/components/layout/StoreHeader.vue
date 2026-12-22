<script setup lang="ts">
import { ShoppingBag, Menu, Search, User } from 'lucide-vue-next'
import { useCartStore } from '~/stores/cart'
const { config } = useStoreContext()
const { has } = useCapabilities()
const cart = useCartStore()
const { services } = useCommerce()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const mobileOpen = ref(false)
const assets = useAssets()
const logoSrc = computed(() => (config.value.brand.logoAssetId ? assets.value.get(config.value.brand.logoAssetId)?.src : undefined))
const editorial = computed(() => config.value.brand.layoutPreset === 'editorial-boutique')
</script>

<template>
  <header class="border-b border-line bg-bg/95 backdrop-blur" data-testid="store-header">
    <div :class="['mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6', editorial ? 'h-20' : 'h-16']">
      <button type="button" class="grid size-11 place-items-center md:hidden" aria-label="Abrir menú" data-testid="store-mobile-menu" @click="mobileOpen = true"><Menu class="size-5" aria-hidden="true" /></button>
      <NuxtLink to="/" :class="['font-heading font-semibold tracking-tight text-text', editorial ? 'text-2xl italic' : 'text-xl']" data-testid="store-logo"><img v-if="logoSrc" :src="logoSrc" :alt="config.brand.logoText" class="h-9 w-auto max-w-[170px] object-contain"><template v-else>{{ config.brand.logoText }}</template></NuxtLink>
      <nav class="ml-6 hidden items-center gap-5 text-sm md:flex" aria-label="Principal">
        <NuxtLink to="/catalogo" class="text-muted hover:text-text" active-class="!text-text font-medium">Catálogo</NuxtLink>
        <NuxtLink v-for="c in nav?.categories.slice(0, 3)" :key="c.id" :to="`/categorias/${c.slug}`" class="text-muted hover:text-text" active-class="!text-text font-medium">{{ c.name }}</NuxtLink>
        <NuxtLink to="/colecciones" class="text-muted hover:text-text" active-class="!text-text font-medium">Colecciones</NuxtLink>
      </nav>
      <div class="ml-auto flex items-center gap-1">
        <NuxtLink to="/catalogo" class="grid size-11 place-items-center rounded-full hover:bg-subtle" aria-label="Buscar en el catálogo"><Search class="size-5" aria-hidden="true" /></NuxtLink>
        <NuxtLink v-if="has('customers.accounts')" to="/cuenta" class="grid size-11 place-items-center rounded-full hover:bg-subtle" aria-label="Mi cuenta" data-testid="store-account-link"><User class="size-5" aria-hidden="true" /></NuxtLink>
        <button type="button" class="relative grid size-11 place-items-center rounded-full hover:bg-subtle" data-testid="cart-open-button" @click="cart.drawerOpen = true">
          <ShoppingBag class="size-5" aria-hidden="true" />
          <ClientOnly><span class="sr-only">Carrito: {{ cart.count }} artículos</span><span v-if="cart.count" class="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold text-on-primary" aria-hidden="true" data-testid="cart-badge">{{ cart.count }}</span></ClientOnly>
        </button>
      </div>
    </div>
    <AppDialog v-model:open="mobileOpen" title="Menú" side="right">
      <nav class="flex flex-col gap-1 text-base" aria-label="Móvil" @click="mobileOpen = false">
        <NuxtLink to="/catalogo" class="rounded px-2 py-3 hover:bg-subtle">Catálogo</NuxtLink>
        <NuxtLink v-for="c in nav?.categories" :key="c.id" :to="`/categorias/${c.slug}`" class="rounded px-2 py-3 hover:bg-subtle">{{ c.name }}</NuxtLink>
        <NuxtLink to="/colecciones" class="rounded px-2 py-3 hover:bg-subtle">Colecciones</NuxtLink>
        <NuxtLink to="/contacto" class="rounded px-2 py-3 hover:bg-subtle">Contacto</NuxtLink>
      </nav>
    </AppDialog>
    <ClientOnly><CartDrawer /></ClientOnly>
  </header>
</template>
