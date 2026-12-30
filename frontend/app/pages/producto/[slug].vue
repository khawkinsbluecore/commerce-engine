<script setup lang="ts">
import { computed, lookupError, orNull, ref, useAssets, useAsyncData, useCommerce, useHead, useRoute, useSeoMeta, useStoreContext, useToast, watch, watchEffect } from '#imports'
import { MAX_LINE_QUANTITY } from '~/features/cart/domain/cart'
import { formatMoney } from '~/core/utils/money'
import { productJsonLd, breadcrumbJsonLd, safeJsonLd, canonicalUrl } from '~/features/seo/domain/seo'
import { useCartStore } from '~/stores/cart'
const route = useRoute()
const slug = String(route.params.slug)
const { services } = useCommerce()
const { config } = useStoreContext()
const cart = useCartStore()
const toast = useToast()
const assets = useAssets()
const { data, error } = await useAsyncData(`${services.storeId}:product:${slug}`, () => orNull(services.storefront.product(slug)))
if (error.value || !data.value) throw lookupError(error.value, 'Producto')
const product = computed(() => data.value!.product)
const { data: customIds } = await useAsyncData(`${services.storeId}:personalizable`, () => services.storefront.personalizableIds())
const customizable = computed(() => !!customIds.value?.includes(product.value.id))
const selected = ref<Record<string, string>>({})
const activeVariants = computed(() => product.value.variants.filter(v => v.active))
watchEffect(() => { if (!Object.keys(selected.value).length && product.value.options.length === 0) selected.value = {} })
const variant = computed(() => (product.value.options.length ? activeVariants.value.find(v => product.value.options.every(o => v.optionValues[o.name] === selected.value[o.name])) : activeVariants.value[0]))
const availableQty = computed(() => (variant.value ? product.value.availability[variant.value.id] ?? 0 : 0))
const quantity = ref(1)
const imageIndex = ref(0)
const gallery = computed(() => [...new Set([variant.value?.assetId, ...product.value.assetIds].filter(Boolean) as string[])])
watch(variant, () => { imageIndex.value = 0; quantity.value = 1 })
const needsSelection = computed(() => product.value.options.length > 0 && !variant.value)
const taxRate = computed(() => (config.value.taxScheme.rates[product.value.taxCategory] ?? 0) / 10_000)
const inCart = computed(() => (variant.value ? cart.quantityOf(variant.value.id) : 0))
const maxAddable = computed(() => Math.max(0, Math.min(availableQty.value, MAX_LINE_QUANTITY) - inCart.value))
function add() {
  if (!variant.value || availableQty.value < quantity.value) return
  if (quantity.value > maxAddable.value) { toast.push(maxAddable.value > 0 ? `Solo puedes agregar ${maxAddable.value} más (ya tienes ${inCart.value} en el carrito).` : `Ya tienes en el carrito el máximo disponible (${inCart.value}).`, 'warning'); return }
  cart.add(variant.value.id, quantity.value, variant.value.priceMinor)
  cart.drawerOpen = true
  toast.push(`${product.value.name} agregado al carrito`, 'success')
}
const isAvailable = computed(() => Object.values(product.value.availability).some(a => a > 0))
const crumbs = computed(() => [{ name: 'Inicio', path: '/' }, ...(data.value!.categories[0] ? [{ name: data.value!.categories[0].name, path: `/categorias/${data.value!.categories[0].slug}` }] : []), { name: product.value.name, path: `/producto/${product.value.slug}` }])
const img = computed(() => assets.value.get(product.value.seo.ogAssetId ?? product.value.assetIds[0] ?? '')?.src)
useSeoMeta({ title: () => product.value.seo.title || product.value.name, description: () => product.value.seo.description || product.value.description.slice(0, 155), ogTitle: () => product.value.name, ogImage: () => img.value, ogType: 'website' })
useHead(() => ({
  link: [{ rel: 'canonical', href: canonicalUrl(config.value.canonicalOrigin, `/producto/${product.value.slug}`) }],
  script: [{ type: 'application/ld+json', innerHTML: safeJsonLd(productJsonLd(product.value, config.value.canonicalOrigin, img.value, isAvailable.value, config.value.name)), key: 'ld-product' }, { type: 'application/ld+json', innerHTML: safeJsonLd(breadcrumbJsonLd(config.value.canonicalOrigin, crumbs.value)), key: 'ld-bc' }],
}))
</script>

<template>
  <div class="pt-2">
    <nav aria-label="Migas de pan" class="mb-6 text-sm text-muted"><ol class="flex flex-wrap gap-1"><li v-for="(c, i) in crumbs" :key="c.path"><NuxtLink v-if="i < crumbs.length - 1" :to="c.path" class="hover:text-text">{{ c.name }}</NuxtLink><span v-else aria-current="page" class="text-text">{{ c.name }}</span><span v-if="i < crumbs.length - 1" aria-hidden="true"> / </span></li></ol></nav>
    <div class="grid gap-10 lg:grid-cols-12">
      <div class="lg:col-span-7">
        <ResponsiveImage :asset-id="gallery[imageIndex]" eager ratio="aspect-square rounded-[24px] border border-line" sizes="(max-width: 1024px) 100vw, 55vw" />
        <div v-if="gallery.length > 1" class="mt-3 flex gap-3" role="group" aria-label="Imágenes del producto">
          <button v-for="(a, i) in gallery" :key="a" type="button" :class="['w-20 overflow-hidden rounded-2xl border-2 transition-colors', i === imageIndex ? 'border-text' : 'border-transparent hover:border-line']" :aria-label="`Ver imagen ${i + 1}`" :aria-pressed="i === imageIndex" @click="imageIndex = i"><ResponsiveImage :asset-id="a" sizes="80px" /></button>
        </div>
      </div>
      <div class="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
        <h1 class="text-4xl font-bold leading-[1] text-text lg:text-6xl" data-testid="pdp-title">{{ product.name }}</h1>
        <p class="mt-5 text-2xl font-bold text-text" data-testid="pdp-price">
          {{ variant ? formatMoney(variant.priceMinor) : `Desde ${formatMoney(Math.min(...activeVariants.map(v => v.priceMinor)))}` }}
          <s v-if="variant?.compareAtPriceMinor" class="ml-2 text-base font-normal text-muted">{{ formatMoney(variant.compareAtPriceMinor) }}</s>
        </p>
        <p class="mt-1 text-xs text-muted" data-testid="pdp-tax-note">{{ config.taxScheme.mode === 'inclusive' ? 'Precio final con impuestos incluidos' : taxRate > 0 && variant ? `Precio final con impuesto: ${formatMoney(Math.round(variant.priceMinor * (1 + taxRate)))} (${config.taxScheme.label})` : `Precio antes de impuestos · ${config.taxScheme.label}` }}</p>
        <div v-for="o in product.options" :key="o.name" class="mt-6" data-testid="pdp-variant-selector">
          <p :id="`opt-${o.name}`" class="mb-2 text-sm font-medium text-text">{{ o.name }}: <span class="text-muted">{{ selected[o.name] ?? 'Elige una opción' }}</span></p>
          <div class="flex flex-wrap gap-2" role="radiogroup" :aria-labelledby="`opt-${o.name}`">
            <button v-for="v in o.values" :key="v" type="button" role="radio" :aria-checked="selected[o.name] === v" :class="['min-h-12 rounded-2xl border-2 px-5 text-sm font-semibold transition-colors', selected[o.name] === v ? 'border-text bg-surface text-text' : 'border-line bg-surface text-text/80 hover:border-text/40']" :data-testid="`pdp-option-${o.name}-${v}`" @click="selected = { ...selected, [o.name]: v }">{{ v }}</button>
          </div>
        </div>
        <p class="mt-5 text-sm" role="status" data-testid="pdp-availability">
          <span v-if="needsSelection" class="text-muted">Selecciona {{ product.options.map(o => o.name.toLowerCase()).join(' y ') }} para ver disponibilidad.</span>
          <span v-else-if="availableQty <= 0" class="font-medium text-danger">Agotado: no disponible para compra.</span>
          <span v-else-if="availableQty <= product.lowStockThreshold" class="font-medium text-warning">Quedan {{ availableQty }} unidades.</span>
          <span v-else class="text-success">Disponible</span>
        </p>
        <div class="mt-5 flex flex-wrap items-center gap-3">
          <QuantityStepper v-model="quantity" :max="Math.max(1, Math.min(20, availableQty))" testid="pdp-quantity-input" />
          <AppButton size="lg" class="flex-1" :disabled="needsSelection || availableQty < quantity || availableQty <= 0" data-testid="pdp-add-to-cart-button" data-cy="product-add-to-cart" @click="add">{{ needsSelection ? 'Elige una opción' : availableQty <= 0 ? 'Agotado' : 'Agregar al carrito' }}</AppButton>
        </div>
        <div v-if="customizable" class="mt-4 rounded-[20px] border border-accent/40 bg-accent/5 p-4" data-testid="pdp-personalize">
          <p class="text-sm font-bold text-text">Hazlo tuyo: nombre, iniciales, ícono o tu logo</p>
          <p class="mt-1 text-xs text-muted">Visualízalo en 3D antes de comprar. Personalización desde $5.00 por unidad.</p>
          <AppButton variant="secondary" class="mt-3" :to="`/personalizar/${product.slug}${variant ? `?variante=${variant.id}` : ''}`" data-testid="pdp-personalize-button">Personalizar</AppButton>
        </div>
        <p class="mt-6 whitespace-pre-line leading-relaxed text-muted">{{ product.description }}</p>
        <ul v-if="product.highlights.length" class="mt-4 list-disc space-y-1 pl-5 text-sm text-muted"><li v-for="h in product.highlights" :key="h">{{ h }}</li></ul>
        <div class="mt-6 space-y-2 border-t border-line pt-4 text-sm text-muted">
          <p>Entrega: retiro en tienda o delivery según cobertura. <NuxtLink to="/legal/entregas" class="text-primary underline">Política de entregas</NuxtLink></p>
          <p>Cambios y devoluciones: <NuxtLink to="/legal/devoluciones" class="text-primary underline">ver condiciones</NuxtLink></p>
        </div>
      </div>
    </div>
    <section v-if="data?.related.length" class="mt-20" aria-label="Productos relacionados">
      <h2 class="mb-8 text-3xl font-bold lowercase text-text sm:text-5xl">también te puede gustar</h2>
      <div class="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-4"><ProductCard v-for="p in data.related" :key="p.id" :product="p" /></div>
    </section>
  </div>
</template>
