<script setup lang="ts">
import { computed, useAssets } from '#imports'
import { defineProps, withDefaults } from 'vue'
import { isSafeImageUrl } from '~/core/utils/format'
const props = withDefaults(defineProps<{ assetId?: string; src?: string; alt?: string; sizes?: string; eager?: boolean; ratio?: string; imgClass?: string }>(), { sizes: '(max-width: 768px) 100vw, 33vw', ratio: 'aspect-square' })
const assets = useAssets()
const asset = computed(() => (props.assetId ? assets.value.get(props.assetId) : undefined))
const url = computed(() => { const u = props.src ?? asset.value?.src; return u && isSafeImageUrl(u) ? u : undefined })
const withW = (u: string, w: number) => { if (u.startsWith('blob:') || u.startsWith('/')) return u; const x = new URL(u); x.searchParams.set('w', String(w)); return x.toString() }
const srcset = computed(() => (url.value && !url.value.startsWith('blob:') ? [400, 800, 1200, 1800].map(w => `${withW(url.value!, w)} ${w}w`).join(', ') : undefined))
</script>

<template>
  <div :class="['relative overflow-hidden bg-subtle', ratio]">
    <img v-if="url" :src="withW(url, 800)" :srcset="srcset" :sizes="sizes" :alt="alt ?? asset?.altText ?? ''" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : undefined" decoding="async" width="800" height="800" :class="['absolute inset-0 size-full object-cover', imgClass]">
  </div>
</template>
