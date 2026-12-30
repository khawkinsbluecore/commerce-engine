<script setup lang="ts">
import { defineProps } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import { formatMoney } from '~/core/utils/money'
import { useCartView } from '~/features/cart/composables/useCartView'
defineProps<{ compact?: boolean }>()
const { cart, rows, pending, error, refresh } = useCartView()
</script>

<template>
  <AsyncView :pending="pending && !rows.length" :error="error" @retry="refresh">
    <ul class="divide-y divide-line" data-testid="cart-lines">
      <li v-for="r in rows" :key="r.key" class="flex gap-4 py-4" :data-testid="`cart-line-${r.key}`">
        <ResponsiveImage :asset-id="r.assetId" ratio="aspect-square" class="w-20 shrink-0 rounded-brand" sizes="80px" />
        <div class="min-w-0 flex-1">
          <NuxtLink v-if="r.slug" :to="`/producto/${r.slug}`" class="font-medium text-text hover:underline">{{ r.name }}</NuxtLink>
          <p v-else class="font-medium text-text">{{ r.name }}</p>
          <p class="text-xs text-muted">{{ r.label }} · {{ formatMoney(r.unitMinor) }} c/u</p>
          <CartLineDesign v-if="r.designId" :design-id="r.designId" :line-key="r.key" :slug="r.slug" />
          <p v-if="r.priceChanged" class="mt-1 text-xs font-medium text-warning" role="alert" :data-testid="`cart-price-changed-${r.variantId}`">El precio cambió: antes {{ formatMoney(r.previousUnitMinor ?? 0) }}, ahora {{ formatMoney(r.unitMinor) }}.</p>
          <p v-if="r.unavailable" class="mt-1 text-xs font-medium text-danger" role="alert">Ya no está disponible. Elimínalo para continuar.</p>
          <p v-else-if="r.insufficient" class="mt-1 text-xs font-medium text-warning" role="alert">Solo quedan {{ r.available }} unidades.</p>
          <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <QuantityStepper v-if="!r.unavailable" :model-value="r.quantity" :max="Math.max(r.quantity, Math.min(20, r.available || 1))" :testid="`cart-qty-${r.key}`" @update:model-value="q => cart.setQuantity(r.key, q)" />
            <button type="button" class="inline-flex min-h-11 items-center gap-1 text-xs text-muted hover:text-danger" :data-testid="`cart-remove-${r.key}`" @click="cart.remove(r.key)"><Trash2 class="size-4" aria-hidden="true" />Eliminar</button>
          </div>
        </div>
        <p class="shrink-0 text-sm font-semibold tabular-nums text-text">{{ r.unavailable ? '—' : formatMoney(r.unitMinor * r.quantity) }}</p>
      </li>
    </ul>
  </AsyncView>
</template>
