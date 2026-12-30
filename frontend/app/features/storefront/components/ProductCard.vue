<script setup lang="ts">
import { computed, ref, useAsyncData, useCommerce, useStoreContext, useToast } from '#imports'
import { defineProps } from 'vue'
import { formatMoney } from '~/core/utils/money'
import { MAX_LINE_QUANTITY } from '~/features/cart/domain/cart'
import { priceRange, type Product } from '~/features/products/domain/product'
import { useCartStore } from '~/stores/cart'
const props = defineProps<{ product: Product & { availability: Record<string, number> }; eager?: boolean }>()
const cart = useCartStore()
const toast = useToast()
const { config } = useStoreContext()
const { services } = useCommerce()
const { data: customIds } = useAsyncData(`${services.storeId}:personalizable`, () => services.storefront.personalizableIds())
const customizable = computed(() => !!customIds.value?.includes(props.product.id))
const taxRate = computed(() => (config.value.taxScheme.mode === 'exclusive' ? (config.value.taxScheme.rates[props.product.taxCategory] ?? 0) / 10_000 : 0))
const withTax = (m: number) => Math.round(m * (1 + taxRate.value))
const SWATCH: Record<string, string> = { terracota: '#C0603A', salvia: '#9CAF88', alabastro: '#EEE9E0', arena: '#D8C3A5', negro: '#1A1A1A', blanco: '#F5F5F5', natural: '#E9E1D3', gris: '#8A8A8A', azul: '#3B5B7A', verde: '#4F6B4A', crema: '#F1E7D3', arcilla: '#B5704F' }
const active = computed(() => props.product.variants.filter(v => v.active))
const swatchOption = computed(() => props.product.options.find(o => /color|tono|acabado/i.test(o.name)) ?? props.product.options[0])
const chosen = ref<string | undefined>(swatchOption.value?.values[0])
const variant = computed(() => {
  const opt = swatchOption.value
  const pool = opt && chosen.value ? active.value.filter(v => v.optionValues[opt.name] === chosen.value) : active.value
  return pool.find(v => (props.product.availability[v.id] ?? 0) > 0) ?? pool[0]
})
const range = computed(() => priceRange(props.product))
const image = computed(() => variant.value?.assetId ?? props.product.assetIds[0])
const available = computed(() => (variant.value ? props.product.availability[variant.value.id] ?? 0 : 0))
const total = computed(() => Object.values(props.product.availability).reduce((a, b) => a + b, 0))
const compare = computed(() => variant.value?.compareAtPriceMinor)
const saving = computed(() => (compare.value && variant.value ? withTax(compare.value) - withTax(variant.value.priceMinor) : 0))
const needsChoice = computed(() => props.product.options.some(o => o.name !== swatchOption.value?.name && o.values.length > 1))
const isColor = computed(() => !!swatchOption.value && /color|tono|acabado/i.test(swatchOption.value.name))
const hex = (v: string) => SWATCH[v.toLowerCase().split(' ')[0] ?? ''] ?? '#CFCAC2'
function quickAdd() {
  const v = variant.value
  if (!v || available.value <= 0) return
  if (cart.quantityOf(v.id) + 1 > Math.min(available.value, MAX_LINE_QUANTITY)) { toast.push('Ya tienes en el carrito todas las unidades disponibles.', 'warning'); return }
  cart.add(v.id, 1, v.priceMinor)
  cart.drawerOpen = true
}
</script>

<template>
  <article class="group relative flex flex-col" :data-testid="`product-card-${product.slug}`">
    <div class="relative overflow-hidden rounded-[22px] border border-line bg-subtle">
      <ResponsiveImage :key="image" :asset-id="image" :eager="eager" ratio="aspect-square" img-class="transition-transform duration-500 group-hover:scale-[1.04]" sizes="(max-width: 640px) 50vw, 25vw" />
      <div class="absolute left-3 top-3 flex flex-wrap gap-1.5">
        <span v-if="customizable" class="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-accent" :data-testid="`card-customizable-${product.slug}`">Personalizable</span>
        <span v-if="saving > 0" class="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-white">Oferta</span>
        <span v-if="total > 0 && total <= product.lowStockThreshold" class="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-text">Pocas unidades</span>
        <span v-if="total <= 0" class="rounded-full bg-[#111] px-2.5 py-1 text-[11px] font-bold text-white">Agotado</span>
      </div>
    </div>
    <div v-if="swatchOption && swatchOption.values.length > 1" class="relative z-10 mt-3 flex flex-wrap gap-1.5" role="radiogroup" :aria-label="`${swatchOption.name} de ${product.name}`">
      <button v-for="v in swatchOption.values" :key="v" type="button" role="radio" :aria-checked="chosen === v" :title="v" :class="['grid place-items-center rounded-full transition-[box-shadow] duration-150', isColor ? 'size-6 ring-offset-2' : 'min-h-6 border border-line bg-surface px-2 text-[11px] font-medium', chosen === v ? (isColor ? 'ring-2 ring-text' : 'border-text') : (isColor ? 'ring-1 ring-black/10 hover:ring-text/50' : 'hover:border-text/50')]" :style="isColor ? { backgroundColor: hex(v) } : undefined" :data-testid="`card-swatch-${product.slug}-${v}`" @click="chosen = v">
        <span :class="isColor ? 'sr-only' : ''">{{ v }}</span>
      </button>
    </div>
    <div class="mt-2 flex flex-1 flex-col">
      <h3 class="text-[15px] font-bold leading-snug text-text">
        <NuxtLink :to="`/producto/${product.slug}`" class="after:absolute after:inset-0">{{ product.name }}</NuxtLink>
      </h3>
      <p v-if="chosen && swatchOption" class="text-xs text-muted">{{ chosen }}</p>
      <p class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-text">
        <span v-if="range.min !== range.max && !chosen" class="text-xs text-muted">Desde</span>
        <span class="text-base font-bold" :data-testid="`card-price-${product.slug}`">{{ formatMoney(withTax(variant?.priceMinor ?? range.min)) }}</span>
        <s v-if="compare" class="text-xs text-muted">{{ formatMoney(withTax(compare)) }}</s>
        <span v-if="saving > 0" class="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-bold text-text">Ahorra {{ formatMoney(saving) }}</span>
      </p>
      <p v-if="taxRate > 0" class="mt-0.5 text-[11px] text-muted" :data-testid="`card-tax-note-${product.slug}`">Incluye {{ config.taxScheme.label.split(' (')[0] }}</p>
      <NuxtLink v-if="needsChoice && variant && total > 0" :to="`/producto/${product.slug}`" class="relative z-10 mt-3 grid min-h-11 w-full place-items-center rounded-full border border-text/20 text-sm font-semibold text-text transition-colors hover:border-text/60" :data-testid="`card-choose-${product.slug}`">Elegir opciones</NuxtLink>
      <button v-else type="button" class="bg-brand-gradient relative z-10 mt-3 min-h-11 w-full rounded-full text-sm font-semibold text-on-primary transition-[filter,transform] duration-200 hover:brightness-125 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45" :disabled="!variant || available <= 0" :data-testid="`card-add-${product.slug}`" @click="quickAdd">
        {{ !variant || available <= 0 ? 'Agotado' : 'Agregar al carrito' }}
      </button>
    </div>
  </article>
</template>
