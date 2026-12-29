<script setup lang="ts">
import { definePageMeta, ref, useAppError, useCapabilities, useCommerce, usePermissions, useResource, useRoute, useSeoMeta } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { formatDateTime } from '~/core/utils/format'
import { toCsv } from '~/features/analytics/domain/analytics'
import { FULFILLMENT_LABELS, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '~/features/orders/domain/order'
import { download, fulfillmentTone, orderTone, paymentTone } from '~/core/utils/tones'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Pedidos' })
const route = useRoute()
const { services } = useCommerce()
const { can } = usePermissions()
const { has } = useCapabilities()
const { report } = useAppError()
const tab = ref(typeof route.query.tab === 'string' ? route.query.tab : '')
const search = ref('')
const page = ref(1)
const res = useResource(() => services.admin.orders.list({ search: search.value, page: page.value, filters: { tab: tab.value || undefined } }), [tab, search, page])
const tabs: [string, string][] = [['', 'Todos'], ['pending', 'Pendientes'], ['paid', 'Pagados'], ['processing', 'Procesando'], ['shipped', 'Enviados'], ['cancelled', 'Cancelados']]
async function exportCsv() {
  try { const rows = await services.admin.orders.exportAll({ search: search.value || undefined, filters: { tab: tab.value || undefined } }); download('pedidos-demo.csv', toCsv([['pedido', 'comprador', 'estado', 'pago', 'entrega', 'total', 'creado'], ...rows.map(r => [r.orderNumber, r.buyer, r.status, r.paymentStatus, r.fulfillmentStatus, (r.totalMinor / 100).toFixed(2), r.createdAt])])) } catch (e) { report(e) }
}
</script>

<template>
  <div>
    <PageHeader title="Pedidos" description="Estados comercial, de pago y de entrega se muestran por separado.">
      <AppButton v-if="has('orders.export') && can('orders.export')" variant="secondary" data-testid="orders-export" @click="exportCsv">Exportar CSV sintético</AppButton>
    </PageHeader>
    <div class="mb-4 flex flex-wrap gap-1" role="tablist" aria-label="Filtrar pedidos">
      <button v-for="[v, l] in tabs" :key="v" type="button" role="tab" :aria-selected="tab === v" :class="['min-h-9 rounded-md px-3 text-sm', tab === v ? 'bg-primary text-on-primary' : 'border border-line bg-surface hover:bg-subtle']" :data-testid="`orders-tab-${v || 'all'}`" @click="tab = v; page = 1">{{ l }}</button>
    </div>
    <TextField v-model="search" label="Buscar por número o comprador" type="search" class="mb-4 max-w-md" testid="orders-search" />
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Pedidos" :columns="[{ key: 'n', label: 'Pedido' }, { key: 'c', label: 'Comprador' }, { key: 't', label: 'Total' }, { key: 's', label: 'Estado' }, { key: 'p', label: 'Pago' }, { key: 'f', label: 'Entrega' }, { key: 'd', label: 'Fecha' }]" :rows="res.data.value?.items ?? []" :row-key="r => r.id" testid="orders-table">
        <template #cell-n="{ row }"><NuxtLink :to="`/admin/pedidos/${row.id}`" class="font-mono font-medium text-primary hover:underline" :data-testid="`order-link-${row.orderNumber}`">{{ row.orderNumber }}</NuxtLink></template>
        <template #cell-c="{ row }">{{ row.contact.name }}<span class="block text-xs text-muted">{{ row.contact.email }}</span></template>
        <template #cell-t="{ row }">{{ formatMoney(row.totalMinor) }}</template>
        <template #cell-s="{ row }"><StatusBadge :tone="orderTone(row.status)" :label="ORDER_STATUS_LABELS[row.status]" /></template>
        <template #cell-p="{ row }"><StatusBadge :tone="paymentTone(row.paymentStatus)" :label="PAYMENT_STATUS_LABELS[row.paymentStatus]" /></template>
        <template #cell-f="{ row }"><StatusBadge :tone="fulfillmentTone(row.fulfillmentStatus)" :label="FULFILLMENT_LABELS[row.fulfillmentStatus]" /></template>
        <template #cell-d="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </DataTable>
      <PaginationBar v-if="res.data.value" v-model="page" :total="res.data.value.total" :page-size="res.data.value.pageSize" />
    </AsyncView>
  </div>
</template>
