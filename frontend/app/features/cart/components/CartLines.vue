<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { formatMoney } from '~/core/utils/money'
import { useCartView } from '~/features/cart/composables/useCartView'
defineProps<{ compact?: boolean }>()
const { cart, rows, pending, error, refresh } = useCartView()
</script>

<template>
  <AsyncView :pending="pending && !rows.length" :error="error" @retry="refresh">
    <ul class="divide-y divide-line" data-testid="cart-lines">
      <li v-for="r in rows" :key="r.variantId" class="flex gap-4 py-4" :data-testid="`cart-line-${r.variantId}`">
        <ResponsiveImage :asset-id="r.assetId" ratio="aspect-square" class="w-20 shrink-0 rounded-brand" sizes="80px" />
        <div class="min-w-0 flex-1">
          <NuxtLink v-if="r.slug" :to="`/producto/${r.slug}`" class="font-medium text-text hover:underline">{{ r.name }}</NuxtLink>
          <p v-else class="font-medium text-text">{{ r.name }}</p>
          <p class="text-xs text-muted">{{ r.label }} · {{ formatMoney(r.unitMinor) }} c/u</p>
          <p v-if="r.unavailable" class="mt-1 text-xs font-medium text-danger" role="alert">Ya no está disponible. Elimínalo para continuar.</p>
          <p v-else-if="r.insufficient" class="mt-1 text-xs font-medium text-warning" role="alert">Solo quedan {{ r.available }} unidades.</p>
          <div class="mt-2 flex items-center gap-3">
            <QuantityStepper v-if="!r.unavailable" :model-value="r.quantity" :max="Math.max(1, Math.min(20, r.available || 1))" :testid="`cart-qty-${r.variantId}`" @update:model-value="q => cart.setQuantity(r.variantId, q)" />
            <button type="button" class="inline-flex min-h-11 items-center gap-1 text-xs text-muted hover:text-danger" :data-testid="`cart-remove-${r.variantId}`" @click="cart.remove(r.variantId)"><Trash2 class="size-4" aria-hidden="true" />Eliminar</button>
          </div>
        </div>
        <p class="text-sm font-semibold text-text">{{ r.unavailable ? '—' : formatMoney(r.unitMinor * r.quantity) }}</p>
      </li>
    </ul>
  </AsyncView>
</template>
