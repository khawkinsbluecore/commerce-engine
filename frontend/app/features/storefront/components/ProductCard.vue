<script setup lang="ts">
import { formatMoney } from '~/core/utils/money'
import { priceRange, type Product } from '~/features/products/domain/product'
const props = defineProps<{ product: Product & { availability: Record<string, number> }; eager?: boolean }>()
const { config } = useStoreContext()
const range = computed(() => priceRange(props.product))
const inStock = computed(() => Object.values(props.product.availability).some(a => a > 0))
const low = computed(() => { const t = Object.values(props.product.availability).reduce((a, b) => a + b, 0); return inStock.value && t <= props.product.lowStockThreshold })
const compare = computed(() => props.product.variants[0]?.compareAtPriceMinor)
const editorial = computed(() => config.value.brand.layoutPreset === 'editorial-boutique')
</script>

<template>
  <article :class="['group relative flex flex-col', editorial ? '' : 'rounded-brand border border-line bg-surface p-3']" :data-testid="`product-card-${product.slug}`">
    <div class="overflow-hidden rounded-brand">
      <ResponsiveImage :asset-id="product.assetIds[0]" :eager="eager" :ratio="editorial ? 'aspect-[4/5]' : 'aspect-square'" img-class="transition-transform duration-500 group-hover:scale-[1.03]" sizes="(max-width: 640px) 50vw, 25vw" />
    </div>
    <div class="mt-3 flex flex-1 flex-col gap-1">
      <h3 :class="['text-text', editorial ? 'font-heading text-xl' : 'text-sm font-semibold']">
        <NuxtLink :to="`/producto/${product.slug}`" class="after:absolute after:inset-0">{{ product.name }}</NuxtLink>
      </h3>
      <p class="text-sm text-text">
        <span class="font-semibold">{{ range.min !== range.max ? 'Desde ' : '' }}{{ formatMoney(range.min) }}</span>
        <s v-if="compare" class="ml-2 text-muted">{{ formatMoney(compare) }}</s>
      </p>
      <p class="text-xs" :class="!inStock ? 'text-danger' : low ? 'text-warning' : 'text-muted'">{{ !inStock ? 'Agotado' : low ? 'Pocas unidades' : 'Disponible' }}</p>
    </div>
  </article>
</template>
