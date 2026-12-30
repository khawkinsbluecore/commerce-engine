<script setup lang="ts">
import { computed, useAsyncData, useCommerce, useStoreContext } from '#imports'
import { defineProps } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import type { Section } from '~/features/storefront/domain/content'
const props = defineProps<{ sections: Section[]; preview?: boolean; withCollections?: boolean }>()
const { services } = useCommerce()
const { config } = useStoreContext()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const grids = props.sections.filter(s => s.type === 'productGrid')
const { data: gridData } = await useAsyncData(`${services.storeId}:grids:${grids.map(g => g.id).join(',')}`, async () => {
  const out: Record<string, Awaited<ReturnType<typeof services.storefront.featured>>> = {}
  for (const g of grids) if (g.type === 'productGrid') out[g.id] = await services.storefront.featured(g.limit, g.source === 'collection' ? g.collectionId : undefined)
  return out
})
const heroSlides = (s: Extract<Section, { type: 'hero' }>) => [
  { id: s.id, eyebrow: s.eyebrow, heading: s.heading, subheading: s.subheading, ctaLabel: s.ctaLabel, ctaHref: s.ctaHref, assetId: s.assetId },
  ...(props.withCollections ? nav.value?.collections ?? [] : []).map(c => ({ id: c.id, eyebrow: 'Colección', heading: c.name, subheading: c.description, ctaLabel: 'Comprar', ctaHref: `/colecciones/${c.slug}`, assetId: c.coverAssetId })),
]
const firstImage = computed(() => nav.value?.categories[0]?.coverAssetId)
</script>

<template>
  <div class="space-y-5 pb-5">
    <template v-for="s in sections.filter(x => x.visible)" :key="s.id">
      <HeroCarousel v-if="s.type === 'hero'" :slides="heroSlides(s)" class="fade-up" />

      <PromoSplit v-else-if="s.type === 'promoSplit'" :s="s" />
      <TestimonialsCarousel v-else-if="s.type === 'testimonials'" :s="s" />
      <FeatureTabs v-else-if="s.type === 'featureTabs'" :s="s" />
      <section v-else-if="s.type === 'featuredCategories'" class="cb-panel px-5 py-12 sm:px-10" :aria-label="s.heading">
        <h2 class="mb-8 text-center text-3xl font-bold lowercase text-text sm:text-5xl">{{ s.heading }}</h2>
        <div class="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:gap-6">
          <NuxtLink v-for="c in nav?.categories" :key="c.id" :to="`/categorias/${c.slug}`" class="group w-[68%] shrink-0 snap-start sm:w-auto" :data-testid="`category-card-${c.slug}`">
            <ResponsiveImage :asset-id="c.coverAssetId" ratio="aspect-square rounded-[22px]" img-class="transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 640px) 70vw, 33vw" />
            <span class="mt-3 block text-center text-lg font-bold lowercase text-text">{{ c.name }}</span>
          </NuxtLink>
        </div>
      </section>

      <section v-else-if="s.type === 'productGrid'" class="cb-panel px-4 py-12 sm:px-8" :aria-label="s.heading" data-testid="storefront-featured-grid">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-3"><h2 class="text-3xl font-bold lowercase text-text sm:text-5xl">{{ s.heading }}</h2><NuxtLink to="/catalogo" class="inline-flex items-center gap-1 rounded-full border border-text/15 px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-text/50" data-testid="grid-view-all">Ver todo <ArrowUpRight class="size-4" aria-hidden="true" /></NuxtLink></div>
        <div v-if="gridData?.[s.id]?.length" class="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-4"><ProductCard v-for="p in gridData[s.id]" :key="p.id" :product="p" /></div>
        <StateBlock v-else title="Aún no hay productos publicados" text="Vuelve pronto." />
      </section>

      <section v-else-if="s.type === 'featuredCollections'" class="cb-panel p-4 sm:p-5" :aria-label="s.heading">
        <h2 class="px-2 pb-5 pt-6 text-center text-3xl font-bold lowercase text-text sm:text-5xl">{{ s.heading }}</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <NuxtLink v-for="c in nav?.collections" :key="c.id" :to="`/colecciones/${c.slug}`" class="group relative overflow-hidden rounded-[22px]" :data-testid="`collection-card-${c.slug}`">
            <ResponsiveImage :asset-id="c.coverAssetId" ratio="aspect-[4/3] md:aspect-[5/4]" img-class="transition-transform duration-700 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 50vw" />
            <span class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span class="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8"><span class="block text-3xl font-bold tracking-[-0.04em] sm:text-4xl">{{ c.name }}</span><span class="mt-1 block max-w-sm text-sm text-white/85">{{ c.description }}</span><span class="glass mt-4 inline-flex min-h-10 items-center rounded-full border border-white/50 px-5 text-sm font-semibold [--b-surface:rgba(255,255,255,.18)]">Comprar ahora</span></span>
          </NuxtLink>
        </div>
      </section>

      <section v-else-if="s.type === 'valueProps'" class="cb-panel grid items-center gap-8 p-5 sm:p-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" aria-label="Propuesta comercial" data-testid="value-props">
        <ResponsiveImage :asset-id="firstImage" ratio="aspect-square rounded-[22px]" sizes="(max-width: 1024px) 100vw, 40vw" />
        <div>
          <h2 class="text-3xl font-bold text-text sm:text-5xl">más razones para elegir {{ config.name }}</h2>
          <ul class="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            <li v-for="it in s.items" :key="it.title" class="relative border-l border-text/80 pl-6">
              <span class="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-text" aria-hidden="true" />
              <p class="text-lg font-bold text-text">{{ it.title }}</p><p class="mt-1 text-sm text-muted">{{ it.text }}</p>
            </li>
          </ul>
        </div>
      </section>

      <section v-else-if="s.type === 'richText'" class="cb-panel px-6 py-12 sm:px-12">
        <div class="max-w-3xl"><h2 class="text-3xl font-bold text-text sm:text-4xl">{{ s.heading }}</h2>
          <p v-for="(p, j) in s.paragraphs" :key="j" class="mt-4 leading-relaxed text-muted">{{ p }}</p></div>
      </section>

      <section v-else-if="s.type === 'faq'" class="cb-panel px-6 py-12 sm:px-12">
        <div class="max-w-3xl"><h2 class="text-3xl font-bold text-text sm:text-4xl">{{ s.heading }}</h2>
          <details v-for="(it, j) in s.items" :key="j" class="group mt-3 rounded-2xl border border-line bg-subtle p-5">
            <summary class="cursor-pointer font-semibold text-text">{{ it.q }}</summary>
            <p class="mt-2 text-sm text-muted">{{ it.a }}</p>
          </details></div>
      </section>
    </template>
    <p v-if="preview" class="text-center text-xs text-muted">Vista previa del borrador · no visible para compradores</p>
  </div>
</template>
