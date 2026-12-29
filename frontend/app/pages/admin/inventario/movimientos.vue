<script setup lang="ts">
import { definePageMeta, ref, useCommerce, useResource, useSeoMeta } from '#imports'
import { formatDateTime } from '~/core/utils/format'
import { MOVEMENT_LABELS } from '~/features/inventory/domain/inventory'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Movimientos de inventario' })
const { services } = useCommerce()
const search = ref('')
const reason = ref('')
const page = ref(1)
const res = useResource(() => services.admin.inventory.movements({ search: search.value, page: page.value, filters: { reason: reason.value || undefined } }), [search, reason, page])
const sign = (n: number) => (n > 0 ? `+${n}` : String(n))
</script>

<template>
  <div>
    <PageHeader title="Movimientos" description="Ledger inmutable: las correcciones se registran como nuevos movimientos."><AppButton variant="secondary" to="/admin/inventario">Volver a inventario</AppButton></PageHeader>
    <div class="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]"><TextField v-model="search" label="Buscar variante o pedido" type="search" /><SelectField v-model="reason" label="Motivo" placeholder="Todos" :options="Object.entries(MOVEMENT_LABELS).map(([value, label]) => ({ value, label }))" testid="movements-reason-filter" /></div>
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Movimientos" :columns="[{ key: 'd', label: 'Fecha' }, { key: 'sku', label: 'SKU' }, { key: 'r', label: 'Motivo' }, { key: 'oh', label: 'Δ físico' }, { key: 'rv', label: 'Δ reservado' }, { key: 'ref', label: 'Referencia' }, { key: 'a', label: 'Actor' }]" :rows="res.data.value?.items ?? []" :row-key="r => r.id" testid="movements-table">
        <template #cell-d="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        <template #cell-sku="{ row }"><span class="font-mono text-xs">{{ row.sku }}</span></template>
        <template #cell-r="{ row }">{{ MOVEMENT_LABELS[row.reason] }}<span v-if="row.note" class="block text-xs text-muted">{{ row.note }}</span></template>
        <template #cell-oh="{ row }"><span class="font-mono">{{ sign(row.onHandDelta) }}</span></template>
        <template #cell-rv="{ row }"><span class="font-mono">{{ sign(row.reservedDelta) }}</span></template>
        <template #cell-ref="{ row }"><NuxtLink v-if="row.orderId" :to="`/admin/pedidos/${row.orderId}`" class="font-mono text-primary underline">{{ row.orderNumber }}</NuxtLink><span v-else class="text-muted">Ajuste</span></template>
        <template #cell-a="{ row }"><span class="text-xs">{{ row.actorId }}</span></template>
      </DataTable>
      <PaginationBar v-if="res.data.value" v-model="page" :total="res.data.value.total" :page-size="res.data.value.pageSize" />
    </AsyncView>
  </div>
</template>
