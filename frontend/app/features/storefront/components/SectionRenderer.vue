<script setup lang="ts">
import type { Section } from '~/features/storefront/domain/content'
const props = defineProps<{ sections: Section[]; preview?: boolean }>()
const { services } = useCommerce()
const { config } = useStoreContext()
const editorial = computed(() => config.value.brand.layoutPreset === 'editorial-boutique')
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const grids = props.sections.filter(s => s.type === 'productGrid')
const { data: gridData } = await useAsyncData(`${services.storeId}:grids:${grids.map(g => g.id).join(',')}`, async () => {
  const out: Record<string, Awaited<ReturnType<typeof services.storefront.featured>>> = {}
  for (const g of grids) if (g.type === 'productGrid') out[g.id] = await services.storefront.featured(g.limit, g.source === 'collection' ? g.collectionId : undefined)
  return out
})
</script>

<template>
  <div class="space-y-20 py-8 md:py-12">
    <template v-for="(s, i) in sections.filter(x => x.visible)" :key="s.id">
      <section v-if="s.type === 'hero'" :class="['fade-up grid items-center gap-8 overflow-hidden', editorial ? 'md:grid-cols-12' : 'rounded-brand bg-subtle md:grid-cols-2']" data-testid="storefront-hero">
        <div :class="[editorial ? 'md:col-span-5 md:order-1' : 'p-8 md:p-12']">
          <p v-if="s.eyebrow" class="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{{ s.eyebrow }}</p>
          <h1 :class="['font-heading leading-[1.05] tracking-tight text-text', editorial ? 'text-5xl md:text-6xl' : 'text-4xl font-semibold md:text-5xl']">{{ s.heading }}</h1>
          <p class="mt-4 max-w-md text-base text-muted md:text-lg">{{ s.subheading }}</p>
          <AppButton :to="s.ctaHref" size="lg" class="mt-8" data-testid="storefront-hero-cta">{{ s.ctaLabel }}</AppButton>
        </div>
        <ResponsiveImage :asset-id="s.assetId" :eager="i === 0" :ratio="editorial ? 'aspect-[4/3] md:col-span-7 md:order-2' : 'aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px]'" sizes="(max-width: 768px) 100vw, 60vw" />
      </section>

      <section v-else-if="s.type === 'productGrid'" :aria-label="s.heading" data-testid="storefront-featured-grid">
        <div class="mb-6 flex items-end justify-between"><h2 :class="['font-heading text-text', editorial ? 'text-4xl' : 'text-2xl font-semibold']">{{ s.heading }}</h2><NuxtLink to="/catalogo" class="text-sm font-medium text-primary underline-offset-4 hover:underline">Ver todo</NuxtLink></div>
        <div v-if="gridData?.[s.id]?.length" class="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4"><ProductCard v-for="p in gridData[s.id]" :key="p.id" :product="p" /></div>
        <StateBlock v-else title="Aún no hay productos publicados" text="Vuelve pronto." />
      </section>

      <section v-else-if="s.type === 'featuredCategories'" :aria-label="s.heading">
        <h2 :class="['mb-6 font-heading text-text', editorial ? 'text-4xl' : 'text-2xl font-semibold']">{{ s.heading }}</h2>
        <div class="grid gap-4 sm:grid-cols-3">
          <NuxtLink v-for="c in nav?.categories" :key="c.id" :to="`/categorias/${c.slug}`" class="group relative overflow-hidden rounded-brand" :data-testid="`category-card-${c.slug}`">
            <ResponsiveImage :asset-id="c.coverAssetId" ratio="aspect-[4/3]" img-class="transition-transform duration-500 group-hover:scale-105" />
            <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 font-heading text-xl font-semibold text-white">{{ c.name }}</span>
          </NuxtLink>
        </div>
      </section>

      <section v-else-if="s.type === 'featuredCollections'" :aria-label="s.heading">
        <h2 :class="['mb-6 font-heading text-text', editorial ? 'text-4xl' : 'text-2xl font-semibold']">{{ s.heading }}</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <NuxtLink v-for="c in nav?.collections" :key="c.id" :to="`/colecciones/${c.slug}`" class="group grid grid-cols-5 items-center gap-5 rounded-brand border border-line bg-surface p-4 hover:border-primary/40" :data-testid="`collection-card-${c.slug}`">
            <ResponsiveImage :asset-id="c.coverAssetId" ratio="aspect-square col-span-2" />
            <span class="col-span-3"><span class="block font-heading text-2xl text-text">{{ c.name }}</span><span class="mt-1 block text-sm text-muted">{{ c.description }}</span></span>
          </NuxtLink>
        </div>
      </section>

      <section v-else-if="s.type === 'valueProps'" class="grid gap-6 border-y border-line py-10 sm:grid-cols-3" aria-label="Propuesta comercial">
        <div v-for="it in s.items" :key="it.title"><p class="font-heading text-lg font-semibold text-text">{{ it.title }}</p><p class="mt-1 text-sm text-muted">{{ it.text }}</p></div>
      </section>

      <section v-else-if="s.type === 'richText'" class="max-w-2xl">
        <h2 :class="['font-heading text-text', editorial ? 'text-4xl' : 'text-2xl font-semibold']">{{ s.heading }}</h2>
        <p v-for="(p, j) in s.paragraphs" :key="j" class="mt-4 leading-relaxed text-muted">{{ p }}</p>
      </section>

      <section v-else-if="s.type === 'faq'" class="max-w-2xl">
        <h2 class="font-heading text-2xl font-semibold text-text">{{ s.heading }}</h2>
        <details v-for="(it, j) in s.items" :key="j" class="group mt-3 rounded-brand border border-line bg-surface p-4">
          <summary class="cursor-pointer font-medium text-text">{{ it.q }}</summary>
          <p class="mt-2 text-sm text-muted">{{ it.a }}</p>
        </details>
      </section>
    </template>
    <p v-if="preview" class="text-center text-xs text-muted">Vista previa del borrador · no visible para compradores</p>
  </div>
</template>
