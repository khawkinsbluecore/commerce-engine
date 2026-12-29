<script setup lang="ts">
import { computed, useStoreContext } from '#imports'
const { config } = useStoreContext()
const items = computed(() => config.value.announcements ?? [])
</script>

<template>
  <div v-if="items.length" class="marquee overflow-hidden bg-[#111] py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white" role="region" aria-label="Anuncios de la tienda" data-testid="announcement-bar">
    <p class="sr-only">{{ items.join('. ') }}</p>
    <div class="marquee-track" aria-hidden="true">
      <template v-for="n in 2" :key="n">
        <span v-for="(t, i) in items" :key="`${n}-${i}`" class="flex items-center gap-8 whitespace-nowrap pr-8"><span>{{ t }}</span><span class="text-white/50">•</span></span>
      </template>
    </div>
  </div>
</template>
