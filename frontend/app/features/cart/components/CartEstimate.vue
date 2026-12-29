<script setup lang="ts">
import { computed, useCommerce, useResource } from '#imports'
import { defineProps } from 'vue'
import { formatMoney } from '~/core/utils/money'
import { useCartView } from '~/features/cart/composables/useCartView'
import { ELIGIBILITY_MESSAGES } from '~/features/promotions/domain/promotion'
const props = defineProps<{ compact?: boolean }>()
const { cart, estimatedSubtotal, hasIssues } = useCartView()
const { services } = useCommerce()
const key = computed(() => `${JSON.stringify(cart.lines)}|${cart.couponCode ?? ''}`)
const res = useResource(() => services.checkout.quote({ lines: cart.lines, couponCode: cart.couponCode, cartVersion: cart.version }), [key])
const q = computed(() => (hasIssues.value || !cart.lines.length || res.pending.value || res.error.value ? null : res.data.value?.quote ?? null))
const calculating = computed(() => res.pending.value && !hasIssues.value)
const p = computed(() => (props.compact ? 'drawer' : 'cart'))
</script>

<template>
  <div :class="['space-y-2', compact ? 'text-sm' : '']" aria-live="polite" :data-testid="`${p}-estimate`">
    <div class="flex justify-between"><span class="text-muted">Subtotal</span><span :data-testid="`${p}-subtotal`">{{ formatMoney(q?.subtotalMinor ?? estimatedSubtotal) }}</span></div>
    <div v-if="q && q.discountMinor > 0" class="flex justify-between text-success">
      <span :data-testid="`${p}-discount-label`">Descuento{{ q.couponCode ? ` (${q.couponCode})` : q.promotionName ? ` · ${q.promotionName}` : '' }}</span>
      <span :data-testid="`${p}-discount`">−{{ formatMoney(q.discountMinor) }}</span>
    </div>
    <p v-if="q && cart.couponCode && q.couponReason && q.couponReason !== 'ok'" class="text-xs text-danger" :data-testid="`${p}-coupon-warning`">Cupón {{ cart.couponCode }}: {{ ELIGIBILITY_MESSAGES[q.couponReason] }}</p>
    <div v-if="q && q.taxMinor > 0" class="flex justify-between"><span class="text-muted">{{ q.taxLabel }}</span><span :data-testid="`${p}-tax`">{{ formatMoney(q.taxMinor) }}</span></div>
    <div class="flex items-baseline justify-between border-t border-line pt-3">
      <span class="font-medium text-text">Total estimado</span>
      <span :class="['font-semibold text-text', compact ? 'text-base' : 'text-xl']" :data-testid="`${p}-total`">{{ calculating ? 'Calculando…' : formatMoney(q?.totalMinor ?? estimatedSubtotal) }}</span>
    </div>
    <p v-if="res.error.value && !hasIssues" class="text-xs text-danger" :data-testid="`${p}-estimate-error`">No pudimos calcular descuentos ahora; mostramos el subtotal sin descuento. <button type="button" class="underline" @click="res.refresh">Reintentar</button></p>
    <p class="text-xs text-muted">Sin costo de entrega. El total final se confirma en la revisión del checkout.</p>
  </div>
</template>
