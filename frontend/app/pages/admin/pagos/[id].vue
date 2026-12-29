<script setup lang="ts">
import { computed, definePageMeta, useCommerce, useResource, useRoute, useSeoMeta } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { formatDateTime } from '~/core/utils/format'
import { PAYMENT_STATUS_LABELS } from '~/features/orders/domain/order'
import { paymentTone } from '~/core/utils/tones'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Detalle de pago' })
const id = String(useRoute().params.id)
const { services } = useCommerce()
const res = useResource(() => services.admin.payments.get(id))
const a = computed(() => res.data.value?.attempt)
const reconciled = computed(() => a.value?.status === 'succeeded' && res.data.value?.order?.stockConsumed && res.data.value?.order?.paymentStatus === 'succeeded')
</script>

<template>
  <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
    <div v-if="a" class="space-y-6" data-testid="payment-detail">
      <PageHeader :title="`Intento ${a.id.slice(-8)}`" :description="`Pedido ${a.orderNumber} · Yappy simulado`"><AppButton variant="secondary" :to="`/admin/pedidos/${a.orderId}`">Ver pedido</AppButton></PageHeader>
      <div class="grid gap-4 sm:grid-cols-3"><MetricCard label="Importe" :value="formatMoney(a.amountMinor)" /><MetricCard label="Referencia proveedor" :value="a.providerRef ?? '—'" /><div class="rounded-[20px] border border-line bg-surface p-5"><p class="text-xs font-semibold uppercase text-muted">Estado</p><StatusBadge class="mt-3" :tone="paymentTone(a.status)" :label="PAYMENT_STATUS_LABELS[a.status]" /></div></div>
      <InlineAlert :tone="reconciled ? 'success' : 'info'" title="Conciliación (vista demo)">{{ reconciled ? 'Pago confirmado, pedido pagado y stock consumido una sola vez.' : 'Sin conciliación final: el pago no está confirmado.' }} {{ a.failureReason ? `Motivo: ${a.failureReason}` : '' }}</InlineAlert>
      <section class="rounded-[20px] border border-line bg-surface p-5"><h2 class="mb-3 font-semibold">Historial del intento</h2><ol class="space-y-2 text-sm" data-testid="payment-timeline"><li v-for="(h, i) in a.history" :key="i"><span class="font-mono text-xs text-muted">{{ formatDateTime(h.at) }}</span> · {{ PAYMENT_STATUS_LABELS[h.status] }} — {{ h.note }}</li></ol></section>
      <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Otros intentos del pedido</h2><p v-for="s in res.data.value?.siblings" :key="s.id">{{ s.id.slice(-8) }} · {{ PAYMENT_STATUS_LABELS[s.status] }} · {{ formatDateTime(s.createdAt) }}</p></section>
    </div>
  </AsyncView>
</template>
