<script setup lang="ts">
import { definePageMeta, useCommerce, useResource, useSeoMeta } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { formatDate } from '~/core/utils/format'
import { buyerStatusLabel } from '~/features/orders/domain/order'
definePageMeta({ layout: 'account', middleware: ['customer-auth'] })
useSeoMeta({ title: 'Mi cuenta', robots: 'noindex' })
const { services } = useCommerce()
const me = useResource(() => services.account.me())
const orders = useResource(() => services.account.orders())
</script>

<template>
  <div class="space-y-8">
    <h1 class="font-heading text-3xl font-semibold">Hola, {{ me.data.value?.name }}</h1>
    <section aria-labelledby="orders-title">
      <h2 id="orders-title" class="mb-3 text-lg font-semibold">Mis pedidos</h2>
      <AsyncView :pending="orders.pending.value" :error="orders.error.value" :empty="!orders.data.value?.length" empty-title="Aún no tienes pedidos" @retry="orders.refresh">
        <ul class="divide-y divide-line rounded-brand border border-line bg-surface" data-testid="account-orders">
          <li v-for="o in orders.data.value" :key="o.id"><NuxtLink :to="`/cuenta/pedidos/${o.id}`" class="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-subtle" :data-testid="`account-order-${o.orderNumber}`"><span class="font-medium">{{ o.orderNumber }}</span><span class="text-sm text-muted">{{ formatDate(o.createdAt) }}</span><StatusBadge :tone="o.status === 'cancelled' ? 'danger' : o.paymentStatus === 'succeeded' ? 'success' : 'warning'" :label="buyerStatusLabel(o)" /><span class="font-semibold">{{ formatMoney(o.totalMinor) }}</span></NuxtLink></li>
        </ul>
      </AsyncView>
    </section>
    <section v-if="me.data.value" class="rounded-brand border border-line bg-surface p-5 text-sm"><h2 class="font-semibold">Preferencias</h2><p class="mt-1 text-muted">Promociones por correo: {{ me.data.value.preferences.marketingEmail ? 'Sí' : 'No' }} · Avisos de pedido: siempre (transaccionales). <NuxtLink to="/cuenta/perfil" class="text-primary underline">Cambiar</NuxtLink></p></section>
  </div>
</template>
