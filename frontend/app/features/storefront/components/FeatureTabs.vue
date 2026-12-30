<script setup lang="ts">
import { computed, ref } from '#imports'
import { defineProps } from 'vue'
import { ChevronLeft, ChevronRight, Star } from 'lucide-vue-next'
import type { Section } from '~/features/storefront/domain/content'
const props = defineProps<{ s: Extract<Section, { type: 'featureTabs' }> }>()
const active = ref(0)
const tab = computed(() => props.s.tabs[active.value])
const go = (i: number) => { active.value = (i + props.s.tabs.length) % props.s.tabs.length }
function onKey(e: KeyboardEvent) { if (e.key === 'ArrowRight') go(active.value + 1); if (e.key === 'ArrowLeft') go(active.value - 1) }
</script>

<template>
  <section v-if="tab" class="cb-panel overflow-hidden bg-gradient-to-br from-surface via-surface to-subtle pb-10" aria-label="Beneficios" data-testid="feature-tabs">
    <div class="no-scrollbar flex overflow-x-auto border-b border-line px-4 sm:px-6" role="tablist" aria-label="Beneficios" @keydown="onKey">
      <button v-for="(t, i) in s.tabs" :id="`ft-tab-${s.id}-${i}`" :key="i" type="button" role="tab" :aria-selected="i === active" :aria-controls="`ft-panel-${s.id}`" :tabindex="i === active ? 0 : -1" :class="['-mb-px min-w-max flex-1 border-b-2 px-4 py-5 text-left text-sm transition-colors sm:text-base', i === active ? 'border-text font-bold text-text' : 'border-transparent text-muted hover:text-text']" :data-testid="`feature-tab-${i}`" @click="active = i">{{ t.label }}</button>
    </div>
    <div :id="`ft-panel-${s.id}`" role="tabpanel" :aria-labelledby="`ft-tab-${s.id}-${active}`" class="relative grid items-center gap-10 px-6 pt-10 sm:px-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Transition mode="out-in" enter-from-class="opacity-0 translate-y-3" leave-to-class="opacity-0" enter-active-class="transition-[opacity,transform] duration-300" leave-active-class="transition-opacity duration-150">
        <div :key="active">
          <p class="text-lg font-bold text-muted">{{ tab.eyebrow }} <span class="text-accent">{{ tab.accent }}</span></p>
          <h2 class="mt-1 text-4xl font-bold leading-[0.95] text-text sm:text-6xl" data-testid="feature-tab-heading">{{ tab.heading }}</h2>
          <p class="mt-5 max-w-md text-base leading-relaxed text-muted md:text-lg">{{ tab.text }}</p>
          <NuxtLink :to="tab.ctaHref" class="mt-7 inline-flex min-h-12 items-center rounded-full bg-[#111] px-8 text-sm font-bold text-white shadow-[0_12px_25px_-12px_rgba(0,0,0,.6)] transition-transform duration-200 hover:-translate-y-0.5" data-testid="feature-tab-cta">{{ tab.ctaLabel }}</NuxtLink>
        </div>
      </Transition>
      <div class="relative mx-auto w-full max-w-[560px] pb-10 lg:pb-16">
        <Transition mode="out-in" enter-from-class="opacity-0 scale-[0.98]" leave-to-class="opacity-0" enter-active-class="transition-[opacity,transform] duration-400" leave-active-class="transition-opacity duration-150">
          <div :key="active" class="relative">
            <ResponsiveImage :asset-id="tab.assetId" ratio="mx-auto aspect-[4/5] w-[78%] rounded-[24px]" sizes="(max-width: 1024px) 80vw, 35vw" />
            <div class="absolute left-0 top-[18%] w-[44%] rounded-[22px] bg-[#1b1b1f]/90 p-5 text-white shadow-[0_25px_45px_-20px_rgba(0,0,0,.7)] backdrop-blur-md" data-testid="feature-tab-stat">
              <p class="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">{{ tab.statValue }}</p>
              <p class="mt-2 text-xs leading-snug text-white/70">{{ tab.statLabel }}</p>
              <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15"><div class="bg-brand-gradient h-full w-3/4 rounded-full" /></div>
            </div>
            <figure class="absolute -bottom-8 right-0 w-[62%] rounded-[20px] bg-surface p-5 shadow-[0_25px_45px_-25px_rgba(0,0,0,.45)] sm:w-[55%]" data-testid="feature-tab-quote">
              <blockquote class="text-sm leading-relaxed text-text">{{ tab.quote }}</blockquote>
              <figcaption class="mt-3 flex items-center justify-between gap-2 text-xs font-bold text-text">{{ tab.quoteName }}<span class="flex" aria-label="5 de 5 estrellas" role="img"><Star v-for="n in 5" :key="n" class="size-3.5 fill-text" aria-hidden="true" /></span></figcaption>
            </figure>
          </div>
        </Transition>
      </div>
      <button type="button" class="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-surface/80 text-muted shadow-sm hover:text-text lg:grid" aria-label="Beneficio anterior" data-testid="feature-tabs-prev" @click="go(active - 1)"><ChevronLeft class="size-5" aria-hidden="true" /></button>
      <button type="button" class="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-surface text-text shadow-[0_10px_25px_-10px_rgba(0,0,0,.4)] lg:grid" aria-label="Beneficio siguiente" data-testid="feature-tabs-next" @click="go(active + 1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
    </div>
  </section>
</template>
