<script setup lang="ts">
import { useCommerce, useResource } from '#imports'
import { defineProps } from 'vue'
import { Palette } from 'lucide-vue-next'
import { formatMoney } from '~/core/utils/money'
const props = defineProps<{ designId: string; lineKey: string; slug?: string }>()
const { services } = useCommerce()
const d = useResource(() => services.storefront.design(props.designId))
</script>

<template>
  <div class="mt-2 flex items-center gap-3 rounded-2xl bg-subtle p-2" :data-testid="`cart-design-${designId}`">
    <img v-if="d.data.value?.previewDataUrl" :src="d.data.value.previewDataUrl" alt="Vista previa de tu diseño" class="size-12 rounded-xl object-cover">
    <Palette v-else class="size-5 text-muted" aria-hidden="true" />
    <div class="min-w-0 flex-1 text-xs">
      <p class="font-semibold text-text">Personalizado · +{{ formatMoney(d.data.value?.unitMinor ?? 0) }} c/u</p>
      <p class="truncate text-muted">{{ d.error.value ? 'Diseño no encontrado: elimina la línea y vuelve a personalizar.' : d.data.value?.summary }}</p>
    </div>
    <NuxtLink v-if="slug && d.data.value" :to="`/personalizar/${slug}?diseno=${encodeURIComponent(designId)}&linea=${encodeURIComponent(lineKey)}`" class="shrink-0 text-xs font-semibold text-text underline underline-offset-4" :data-testid="`cart-design-edit-${designId}`">Editar diseño</NuxtLink>
  </div>
</template>
