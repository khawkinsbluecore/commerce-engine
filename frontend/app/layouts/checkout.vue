<script setup lang="ts">
import { useBrandHead, useStoreContext } from '~/composables/useCommerce'
import { Lock } from 'lucide-vue-next'
useBrandHead()
const { config } = useStoreContext()
</script>

<template>
  <div class="min-h-screen bg-bg font-body text-text antialiased">
    <DemoBanner />
    <header class="border-b border-line bg-surface">
      <div class="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <NuxtLink to="/" class="truncate font-heading text-lg font-semibold sm:text-xl">{{ config.brand.logoText }}</NuxtLink>
        <p class="flex shrink-0 items-center gap-1.5 text-xs text-muted"><Lock class="size-3.5" aria-hidden="true" />Checkout demo<span class="hidden sm:inline"> · sin cobros reales</span></p>
      </div>
    </header>
    <main id="contenido" class="mx-auto max-w-5xl px-4 py-8"><slot /></main>
  </div>
</template>
