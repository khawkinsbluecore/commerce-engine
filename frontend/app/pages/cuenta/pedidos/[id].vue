<script setup lang="ts">
import { computed, definePageMeta, useCommerce, useResource, useRoute, useSeoMeta } from '#imports'
import { formatDateTime } from '~/core/utils/format'
import { buyerStatusLabel } from '~/features/orders/domain/order'
definePageMeta({ layout: 'account', middleware: ['customer-auth'] })
useSeoMeta({ title: 'Detalle de pedido', robots: 'noindex' })
const id = String(useRoute().params.id)
const { services } = useCommerce()
const res = useResource(() => services.account.order(id))
const o = computed(() => res.data.value)
</script>

<template>
  <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
    <div v-if="o" class="space-y-6" data-testid="account-order-detail">
      <NuxtLink to="/cuenta" class="text-sm text-muted underline">← Mis pedidos</NuxtLink>
      <h1 class="font-heading text-3xl font-semibold">{{ o.orderNumber }}</h1>
      <StatusBadge :tone="o.status === 'cancelled' ? 'danger' : o.paymentStatus === 'succeeded' ? 'success' : 'warning'" :label="buyerStatusLabel(o)" />
      <div class="rounded-brand border border-line bg-surface p-5"><CheckoutTotals :quote="{ ...o, cartVersion: 0, lineSnapshots: o.lines, taxLabel: 'Impuesto', shippingMethodId: o.delivery.methodId, expiresAt: o.createdAt } as any" /></div>
      <ol class="space-y-2 text-sm"><li v-for="(e, i) in o.events.filter(x => x.type !== 'notification')" :key="i" class="flex gap-3"><span class="text-muted">{{ formatDateTime(e.at) }}</span><span>{{ e.message }}</span></li></ol>
      <p class="text-sm text-muted">¿Necesitas ayuda? <NuxtLink to="/contacto" class="underline">Contacta a la tienda</NuxtLink>.</p>
    </div>
  </AsyncView>
</template>
