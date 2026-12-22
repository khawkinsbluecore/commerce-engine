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
        <NuxtLink to="/" class="font-heading text-xl font-semibold">{{ config.brand.logoText }}</NuxtLink>
        <p class="flex items-center gap-1.5 text-xs text-muted"><Lock class="size-3.5" aria-hidden="true" />Checkout demo · sin cobros reales</p>
      </div>
    </header>
    <main id="contenido" class="mx-auto max-w-5xl px-4 py-8"><slot /></main>
  </div>
</template>
