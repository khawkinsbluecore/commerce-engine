<script setup lang="ts">
import { computed, useRoute, watch } from '#imports'
import { useCartView } from '~/features/cart/composables/useCartView'
const { cart, hasIssues, priceChanges } = useCartView()
const open = computed({ get: () => cart.drawerOpen, set: v => { cart.drawerOpen = v } })
const route = useRoute()
watch(() => route.fullPath, () => { cart.drawerOpen = false })
</script>

<template>
  <AppDialog v-model:open="open" :title="`Tu carrito (${cart.count})`" side="right" testid="cart-drawer">
    <StateBlock v-if="!cart.lines.length" title="Tu carrito está vacío" text="Explora el catálogo y agrega tus favoritos." action-label="Ver catálogo" action-to="/catalogo" testid="cart-empty" />
    <template v-else>
      <CartLines compact />
      <CartEstimate compact class="mt-4 border-t border-line pt-4" />
    </template>
    <template v-if="cart.lines.length" #footer>
      <AppButton variant="secondary" to="/carrito" data-testid="cart-drawer-view-cart">Ver carrito</AppButton>
      <AppButton :to="priceChanges.length ? '/carrito' : '/checkout'" :disabled="hasIssues" data-testid="cart-drawer-checkout">{{ priceChanges.length ? 'Revisar precios' : 'Ir al checkout' }}</AppButton>
    </template>
  </AppDialog>
</template>
