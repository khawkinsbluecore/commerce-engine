<script setup lang="ts">
import { ref, useAppError, useCommerce, useSeoMeta } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { useCartView } from '~/features/cart/composables/useCartView'
import { ELIGIBILITY_MESSAGES } from '~/features/promotions/domain/promotion'
const { cart, hasIssues, priceChanges, acceptPrices } = useCartView()
const { services } = useCommerce()
const coupon = ref(cart.couponCode ?? '')
const couponMsg = ref<{ ok: boolean; text: string } | null>(null)
const checking = ref(false)
const { report } = useAppError()
async function applyCoupon() {
  if (!coupon.value.trim()) return
  checking.value = true
  try {
    const { quote } = await services.checkout.quote({ lines: cart.lines, couponCode: coupon.value, cartVersion: cart.version })
    const ok = quote.couponReason === 'ok'
    couponMsg.value = { ok, text: ok ? `${ELIGIBILITY_MESSAGES.ok} Ahorras ${formatMoney(quote.discountMinor)}.` : ELIGIBILITY_MESSAGES[quote.couponReason ?? 'not_found'] }
    cart.setCoupon(ok ? coupon.value : undefined)
  } catch (e) { report(e) } finally { checking.value = false }
}
function removeCoupon() { cart.setCoupon(undefined); coupon.value = ''; couponMsg.value = null }
useSeoMeta({ title: 'Carrito', robots: 'noindex' })
</script>

<template>
  <div class="pb-4">
    <h1 class="text-4xl font-bold text-text sm:text-6xl">Carrito</h1>
    <InlineAlert v-if="cart.recoveredFromCorruption" tone="warning" class="mt-4" testid="cart-corrupt-alert">No pudimos recuperar tu carrito anterior (datos inválidos o vencidos) y lo reiniciamos.</InlineAlert>
    <StateBlock v-if="!cart.lines.length" class="mt-8" title="Tu carrito está vacío" text="Agrega productos desde el catálogo para comenzar tu compra." action-label="Ir al catálogo" action-to="/catalogo" testid="cart-empty" />
    <div v-else class="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      <CartLines />
      <aside class="h-fit space-y-4 rounded-brand border border-line bg-surface p-5" aria-label="Resumen" data-testid="cart-summary">
        <form class="flex items-end gap-2" @submit.prevent="applyCoupon">
          <TextField v-model="coupon" class="flex-1" label="Cupón" :disabled="!!cart.couponCode" testid="coupon-input" />
          <AppButton v-if="!cart.couponCode" type="submit" variant="secondary" :loading="checking" data-testid="coupon-apply">Aplicar</AppButton>
          <AppButton v-else variant="ghost" data-testid="coupon-remove" @click="removeCoupon">Quitar</AppButton>
        </form>
        <p v-if="couponMsg" :class="['text-sm', couponMsg.ok ? 'text-success' : 'text-danger']" role="status" data-testid="coupon-message">{{ couponMsg.text }}</p>
        <CartEstimate class="border-t border-line pt-4" />
        <p class="text-xs text-muted">El carrito no reserva stock.</p>
        <div v-if="priceChanges.length" class="space-y-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm" role="alert" data-testid="cart-price-change-alert">
          <p>{{ priceChanges.length === 1 ? 'Un artículo cambió de precio' : `${priceChanges.length} artículos cambiaron de precio` }} desde que lo agregaste. Revisa y acepta para continuar.</p>
          <AppButton size="sm" variant="secondary" data-testid="cart-accept-prices" @click="acceptPrices">Aceptar nuevos precios</AppButton>
        </div>
        <InlineAlert v-if="hasIssues" tone="warning">Hay artículos sin disponibilidad suficiente. Ajusta el carrito para continuar.</InlineAlert>
        <AppButton to="/checkout" block size="lg" :disabled="hasIssues || priceChanges.length > 0" data-testid="cart-checkout-button">Continuar compra</AppButton>
      </aside>
    </div>
  </div>
</template>
