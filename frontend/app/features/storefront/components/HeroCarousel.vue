<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from '#imports'
import { defineProps } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
interface Slide { id: string; eyebrow?: string; heading: string; subheading?: string; ctaLabel: string; ctaHref: string; assetId?: string }
const props = defineProps<{ slides: Slide[] }>()
const index = ref(0)
const paused = ref(false)
const count = computed(() => props.slides.length)
const go = (i: number) => { index.value = (i + count.value) % count.value }
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || count.value < 2) return
  timer = setInterval(() => { if (!paused.value) go(index.value + 1) }, 6500)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="relative overflow-hidden rounded-[28px] bg-[#111]" aria-roledescription="carrusel" aria-label="Destacados" data-testid="storefront-hero" @mouseenter="paused = true" @mouseleave="paused = false" @focusin="paused = true" @focusout="paused = false">
    <div class="relative h-[560px] sm:h-[640px] lg:h-[720px]">
      <div v-for="(s, i) in slides" :key="s.id" :class="['absolute inset-0 transition-opacity duration-700', i === index ? 'opacity-100' : 'pointer-events-none opacity-0']" role="group" aria-roledescription="diapositiva" :aria-label="`${i + 1} de ${count}`" :aria-hidden="i !== index" :data-testid="`hero-slide-${i}`">
        <ResponsiveImage :asset-id="s.assetId" :eager="i === 0" ratio="h-full w-full" img-class="h-full w-full object-cover" sizes="100vw" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/30" />
        <div class="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-20 text-center text-white sm:pb-24">
          <p v-if="s.eyebrow" class="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-white/85">{{ s.eyebrow }}</p>
          <component :is="i === 0 ? 'h1' : 'h2'" class="max-w-4xl text-4xl font-bold leading-[0.95] sm:text-6xl lg:text-7xl">{{ s.heading }}</component>
          <p v-if="s.subheading" class="mt-4 max-w-xl text-base text-white/85 md:text-lg">{{ s.subheading }}</p>
          <NuxtLink :to="s.ctaHref" :tabindex="i === index ? 0 : -1" class="glass mt-8 inline-flex min-h-12 items-center rounded-full border border-white/50 px-9 text-sm font-semibold !text-white transition-[background-color,transform] duration-200 [--b-surface:rgba(255,255,255,.18)] hover:scale-[1.03] hover:bg-white/30" :data-testid="i === 0 ? 'storefront-hero-cta' : `hero-cta-${i}`">{{ s.ctaLabel }}</NuxtLink>
        </div>
      </div>
    </div>
    <template v-if="count > 1">
      <button type="button" class="glass absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-white/50 text-white [--b-surface:rgba(255,255,255,.2)] hover:bg-white/30" aria-label="Anterior" data-testid="hero-prev" @click="go(index - 1)"><ChevronLeft class="size-5" aria-hidden="true" /></button>
      <button type="button" class="glass absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-white/50 text-white [--b-surface:rgba(255,255,255,.2)] hover:bg-white/30" aria-label="Siguiente" data-testid="hero-next" @click="go(index + 1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
      <div class="glass absolute bottom-5 left-5 flex items-center gap-2 rounded-full px-3 py-2 [--b-surface:rgba(255,255,255,.55)]" role="group" aria-label="Elegir diapositiva">
        <button v-for="(s, i) in slides" :key="s.id" type="button" :class="['h-1.5 rounded-full transition-[width,background-color] duration-300', i === index ? 'w-6 bg-[#111]' : 'w-1.5 bg-black/35']" :aria-label="`Ir a la diapositiva ${i + 1}`" :aria-current="i === index" :data-testid="`hero-dot-${i}`" @click="go(i)" />
      </div>
    </template>
  </section>
</template>
