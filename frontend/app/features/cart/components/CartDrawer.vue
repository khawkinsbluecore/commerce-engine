<script setup lang="ts">
import { formatMoney } from '~/core/utils/money'
import { useCartView } from '~/features/cart/composables/useCartView'
const { cart, estimatedSubtotal, hasIssues } = useCartView()
const open = computed({ get: () => cart.drawerOpen, set: v => { cart.drawerOpen = v } })
const route = useRoute()
watch(() => route.fullPath, () => { cart.drawerOpen = false })
</script>

<template>
  <AppDialog v-model:open="open" :title="`Tu carrito (${cart.count})`" side="right" testid="cart-drawer">
    <StateBlock v-if="!cart.lines.length" title="Tu carrito está vacío" text="Explora el catálogo y agrega tus favoritos." action-label="Ver catálogo" action-to="/catalogo" testid="cart-empty" />
    <template v-else>
      <CartLines compact />
      <div class="mt-4 flex justify-between border-t border-line pt-4 text-sm"><span class="text-muted">Subtotal estimado</span><span class="font-semibold" data-testid="cart-drawer-subtotal">{{ formatMoney(estimatedSubtotal) }}</span></div>
      <p class="mt-1 text-xs text-muted">Descuentos, entrega e impuestos se calculan en el checkout.</p>
    </template>
    <template v-if="cart.lines.length" #footer>
      <AppButton variant="secondary" to="/carrito" data-testid="cart-drawer-view-cart">Ver carrito</AppButton>
      <AppButton to="/checkout" :disabled="hasIssues" data-testid="cart-drawer-checkout">Ir al checkout</AppButton>
    </template>
  </AppDialog>
</template>
