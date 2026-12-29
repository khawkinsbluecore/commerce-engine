<script setup lang="ts">
import { definePageMeta, useCommerce, usePermissions, useResource, useSeoMeta } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { dayKey, formatDateTime } from '~/core/utils/format'
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '~/features/orders/domain/order'
import { available } from '~/features/inventory/domain/inventory'
import { orderTone, paymentTone } from '~/core/utils/tones'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Dashboard' })
const { services } = useCommerce()
const { can } = usePermissions()
const now = services.clock.now()
const range = { from: dayKey(new Date(now.getTime() - 29 * 86_400_000).toISOString()), to: dayKey(now.toISOString()) }
const dash = useResource(() => services.admin.dashboard())
const kpi = useResource(() => (can('analytics.read') ? services.admin.analytics(range) : Promise.resolve(null)))
</script>

<template>
  <div>
    <PageHeader title="Dashboard operativo" description="Últimos 30 días · Métricas derivadas del mismo dataset demo de pedidos y pagos." />
    <div v-if="kpi.data.value" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MetricCard label="Importe cobrado" :value="formatMoney(kpi.data.value.summary.collectedMinor)" hint="Pagos confirmados" to="/admin/analitica" testid="kpi-collected" />
      <MetricCard label="Pedidos pagados" :value="kpi.data.value.summary.paidOrders" to="/admin/pedidos?tab=paid" testid="kpi-paid-orders" />
      <MetricCard label="Pendientes" :value="kpi.data.value.summary.pendingOrders" to="/admin/pedidos?tab=pending" testid="kpi-pending-orders" />
      <MetricCard label="Ticket promedio" :value="formatMoney(kpi.data.value.summary.averageTicketMinor)" testid="kpi-avg-ticket" />
    </div>
    <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <section v-if="dash.data.value?.canOrders !== false"><h2 class="mb-3 font-semibold">Pedidos recientes</h2>
        <AsyncView :pending="dash.pending.value" :error="dash.error.value" @retry="dash.refresh">
          <DataTable caption="Pedidos recientes" :columns="[{ key: 'orderNumber', label: 'Pedido' }, { key: 'status', label: 'Estado' }, { key: 'pay', label: 'Pago' }, { key: 'total', label: 'Total' }, { key: 'date', label: 'Fecha' }]" :rows="dash.data.value?.orders ?? []" :row-key="r => r.id" testid="dashboard-orders">
            <template #cell-orderNumber="{ row }"><NuxtLink :to="`/admin/pedidos/${row.id}`" class="font-mono font-medium text-primary hover:underline">{{ row.orderNumber }}</NuxtLink></template>
            <template #cell-status="{ row }"><StatusBadge :tone="orderTone(row.status)" :label="ORDER_STATUS_LABELS[row.status]" /></template>
            <template #cell-pay="{ row }"><StatusBadge :tone="paymentTone(row.paymentStatus)" :label="PAYMENT_STATUS_LABELS[row.paymentStatus]" /></template>
            <template #cell-total="{ row }">{{ formatMoney(row.totalMinor) }}</template>
            <template #cell-date="{ row }">{{ formatDateTime(row.createdAt) }}</template>
          </DataTable>
        </AsyncView>
      </section>
      <section><h2 class="mb-3 font-semibold">Alertas de stock</h2>
        <ul class="divide-y divide-line rounded-[20px] border border-line bg-surface text-sm" data-testid="dashboard-low-stock">
          <li v-for="x in dash.data.value?.lowStock" :key="x.variant.id" class="flex items-center justify-between gap-2 px-4 py-3"><span><span class="font-medium">{{ x.product.name }}</span><span class="block font-mono text-xs text-muted">{{ x.variant.sku }}</span></span><StatusBadge :tone="available(x.pos) <= 0 ? 'danger' : 'warning'" :label="available(x.pos) <= 0 ? 'Agotado' : `${available(x.pos)} disp.`" /></li>
          <li v-if="!dash.data.value?.lowStock.length" class="px-4 py-6 text-center text-muted">Sin alertas</li>
        </ul>
        <InlineAlert class="mt-4" tone="info">Modo demo: datos sintéticos guardados en este navegador. Usa «Escenarios» para simular fallas o restablecer.</InlineAlert>
      </section>
    </div>
  </div>
</template>
