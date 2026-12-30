<script setup lang="ts">
import { defineProps } from 'vue'
import type { Section } from '~/features/storefront/domain/content'
defineProps<{ s: Extract<Section, { type: 'promoSplit' }> }>()
</script>

<template>
  <section class="cb-panel grid gap-4 p-3 sm:p-4 lg:grid-cols-2" :aria-label="s.heading" data-testid="promo-split">
    <NuxtLink :to="s.ctaHref" class="group relative block overflow-hidden rounded-[24px] bg-[#111]" :aria-label="`${s.heading}: ${s.ctaLabel}`" data-testid="promo-split-main">
      <ResponsiveImage :asset-id="s.mainAssetId" ratio="aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[640px]" img-class="transition-transform duration-700 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 100vw, 50vw" />
      <span class="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent" />
    </NuxtLink>
    <div class="flex flex-col gap-4">
      <ResponsiveImage :asset-id="s.sideAssetId" ratio="aspect-[16/10] rounded-[24px]" sizes="(max-width: 1024px) 100vw, 50vw" />
      <div class="relative flex flex-1 flex-col justify-end overflow-hidden rounded-[24px] bg-subtle p-6 sm:p-10">
        <div v-if="s.accentAssetId" class="pointer-events-none absolute -bottom-6 -right-6 hidden w-[42%] rotate-[-8deg] overflow-hidden rounded-[28px] shadow-[0_30px_50px_-20px_rgba(0,0,0,.55)] ring-4 ring-surface sm:block" aria-hidden="true">
          <ResponsiveImage :asset-id="s.accentAssetId" ratio="aspect-square" sizes="280px" />
        </div>
        <div class="relative max-w-[58%] max-sm:max-w-none">
          <p v-if="s.eyebrow" class="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-muted">{{ s.eyebrow }}</p>
          <h2 class="text-5xl font-medium uppercase leading-[0.9] tracking-[-0.03em] text-text sm:text-6xl xl:text-7xl" data-testid="promo-split-heading">{{ s.heading }}</h2>
          <p class="mt-5 text-lg text-muted">{{ s.subheading }}</p>
          <p v-if="s.highlight" class="mt-2 text-lg font-bold leading-snug text-text">{{ s.highlight }}</p>
          <NuxtLink :to="s.ctaHref" class="mt-7 inline-flex min-h-12 items-center rounded-full bg-surface px-7 text-sm font-bold text-text shadow-[0_10px_25px_-15px_rgba(0,0,0,.5)] transition-transform duration-200 hover:-translate-y-0.5" data-testid="promo-split-cta">{{ s.ctaLabel }}</NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
