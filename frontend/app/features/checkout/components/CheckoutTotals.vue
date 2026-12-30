<script setup lang="ts">
import { defineProps } from 'vue'
import { formatMoney } from '~/core/utils/money'
import type { Quote } from '~/features/checkout/domain/quote'
defineProps<{ quote: Quote | null; loading?: boolean }>()
</script>

<template>
  <div class="space-y-2 text-sm" aria-live="polite" data-testid="checkout-totals">
    <template v-if="quote">
      <ul class="mb-3 divide-y divide-line">
        <li v-for="(l, i) in quote.lineSnapshots" :key="i" class="flex justify-between gap-3 py-2"><span>{{ l.quantity }} × {{ l.productName }} <span class="text-muted">({{ l.variantLabel }})</span><span v-if="l.personalization" class="mt-0.5 block text-xs text-accent" :data-testid="`line-personalization-${i}`">Personalizado: {{ l.personalization.summary }} · +{{ formatMoney(l.personalization.unitMinor) }} c/u<template v-if="l.personalization.artReviewMinor"> · revisión de arte {{ formatMoney(l.personalization.artReviewMinor) }}</template></span></span><span class="shrink-0 tabular-nums">{{ formatMoney(l.lineSubtotalMinor) }}</span></li>
      </ul>
      <div class="flex justify-between gap-3"><span class="text-muted">Subtotal</span><span class="shrink-0 tabular-nums">{{ formatMoney(quote.subtotalMinor) }}</span></div>
      <div v-if="quote.discountMinor" class="flex justify-between gap-3 text-success"><span>Descuento {{ quote.promotionName ? `(${quote.promotionName})` : '' }}</span><span class="shrink-0 tabular-nums" data-testid="checkout-discount">−{{ formatMoney(quote.discountMinor) }}</span></div>
      <div class="flex justify-between gap-3"><span class="text-muted">Entrega {{ quote.shippingNote ? `· ${quote.shippingNote}` : '' }}</span><span class="shrink-0 tabular-nums" data-testid="checkout-shipping">{{ quote.shippingMethodId ? formatMoney(quote.shippingMinor) : 'Por definir' }}</span></div>
      <div class="flex justify-between gap-3"><span class="text-muted">{{ quote.taxLabel }}{{ quote.taxIncluded ? ' (incluido)' : '' }}</span><span class="shrink-0 tabular-nums">{{ formatMoney(quote.taxMinor) }}</span></div>
      <div class="flex justify-between gap-3 border-t border-line pt-3 text-base font-semibold"><span>Total</span><span class="shrink-0 tabular-nums" data-testid="checkout-total">{{ formatMoney(quote.totalMinor) }} USD</span></div>
    </template>
    <p v-else class="text-muted">{{ loading ? 'Calculando…' : 'Completa los datos para cotizar.' }}</p>
  </div>
</template>
