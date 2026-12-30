<script setup lang="ts">
import { computed, nextTick, ref } from '#imports'
import { defineProps } from 'vue'
import { ChevronLeft, ChevronRight, Star } from 'lucide-vue-next'
import type { Section } from '~/features/storefront/domain/content'
const props = defineProps<{ s: Extract<Section, { type: 'testimonials' }> }>()
const index = ref(0)
const strip = ref<HTMLElement | null>(null)
const items = computed(() => props.s.items)
const current = computed(() => items.value[index.value])
async function go(i: number) {
  index.value = (i + items.value.length) % items.value.length
  await nextTick()
  const card = strip.value?.children[index.value] as HTMLElement | undefined
  if (strip.value && card) strip.value.scrollTo({ left: card.offsetLeft - strip.value.offsetLeft, behavior: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
</script>

<template>
  <section v-if="items.length" class="cb-panel overflow-hidden px-4 py-12 sm:px-10" :aria-label="s.heading" data-testid="testimonials">
    <h2 class="text-4xl font-bold leading-[0.95] text-text sm:text-6xl lg:text-7xl">{{ s.heading }}</h2>
    <div class="mt-10 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div class="order-2 lg:order-1">
        <figure class="rounded-[22px] border border-line bg-surface p-7 shadow-[0_25px_50px_-30px_rgba(0,0,0,.35)]" aria-live="polite" data-testid="testimonial-active">
          <div class="flex gap-1" :aria-label="`${current?.rating} de 5 estrellas`" role="img"><Star v-for="n in 5" :key="n" :class="['size-4', n <= (current?.rating ?? 0) ? 'fill-text text-text' : 'text-line']" aria-hidden="true" /></div>
          <blockquote class="mt-4 text-lg leading-relaxed text-text">{{ current?.text }}</blockquote>
          <figcaption class="mt-6 flex items-center gap-3">
            <span class="bg-brand-gradient grid size-11 place-items-center rounded-full text-sm font-bold text-on-primary" aria-hidden="true">{{ current?.name.charAt(0) }}</span>
            <span class="font-bold text-text">{{ current?.name }}</span><span class="text-xs text-muted">· reseña demo</span>
          </figcaption>
        </figure>
        <div class="mt-5 flex items-center gap-3">
          <button type="button" class="grid size-12 place-items-center rounded-full border border-line bg-surface shadow-sm transition-colors hover:border-text/40" aria-label="Reseña anterior" data-testid="testimonials-prev" @click="go(index - 1)"><ChevronLeft class="size-5" aria-hidden="true" /></button>
          <span class="min-w-12 text-center text-sm font-bold text-text" data-testid="testimonials-counter">{{ index + 1 }} / {{ items.length }}</span>
          <button type="button" class="grid size-12 place-items-center rounded-full border border-line bg-surface shadow-sm transition-colors hover:border-text/40" aria-label="Reseña siguiente" data-testid="testimonials-next" @click="go(index + 1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
        </div>
      </div>
      <div class="relative order-1 lg:order-2">
        <div ref="strip" class="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth">
          <button v-for="(t, i) in items" :key="i" type="button" :class="['relative w-[70%] shrink-0 snap-start overflow-hidden rounded-[22px] text-left transition-[opacity,transform] duration-300 sm:w-[calc((100%-2rem)/3)]', i === index ? 'opacity-100' : 'opacity-70 hover:opacity-100']" :aria-label="`Ver reseña de ${t.name}`" :aria-pressed="i === index" :data-testid="`testimonial-card-${i}`" @click="go(i)">
            <ResponsiveImage :asset-id="t.assetId" ratio="aspect-[9/14]" sizes="(max-width: 640px) 70vw, 22vw" />
            <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-bold text-white">{{ t.name }}</span>
          </button>
        </div>
        <button type="button" class="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-surface shadow-[0_10px_25px_-10px_rgba(0,0,0,.4)] sm:grid" aria-label="Siguiente" data-testid="testimonials-strip-next" @click="go(index + 1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
      </div>
    </div>
  </section>
</template>
