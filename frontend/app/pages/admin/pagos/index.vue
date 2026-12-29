<script setup lang="ts">
import { definePageMeta, ref, useCommerce, useResource, useSeoMeta } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { formatDateTime } from '~/core/utils/format'
import { PAYMENT_STATUS_LABELS } from '~/features/orders/domain/order'
import { paymentTone } from '~/core/utils/tones'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Pagos' })
const { services } = useCommerce()
const search = ref('')
const status = ref('')
const page = ref(1)
const res = useResource(() => services.admin.payments.list({ search: search.value, page: page.value, filters: { status: status.value || undefined } }), [search, status, page])
</script>

<template>
  <div>
    <PageHeader title="Pagos" description="Intentos Yappy simulados. Ningún pago se edita manualmente." />
    <div class="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]"><TextField v-model="search" label="Buscar por pedido o referencia" type="search" testid="payments-search" /><SelectField v-model="status" label="Estado" placeholder="Todos" :options="Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => ({ value, label }))" testid="payments-status-filter" /></div>
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Intentos de pago" :columns="[{ key: 'id', label: 'Intento' }, { key: 'o', label: 'Pedido' }, { key: 'a', label: 'Importe' }, { key: 'm', label: 'Método' }, { key: 's', label: 'Estado' }, { key: 'd', label: 'Actualizado' }]" :rows="res.data.value?.items ?? []" :row-key="r => r.id" testid="payments-table">
        <template #cell-id="{ row }"><NuxtLink :to="`/admin/pagos/${row.id}`" class="font-mono text-primary hover:underline">{{ row.id.slice(-8) }}</NuxtLink></template>
        <template #cell-o="{ row }"><span class="font-mono">{{ row.orderNumber }}</span></template>
        <template #cell-a="{ row }">{{ formatMoney(row.amountMinor) }}</template>
        <template #cell-m>Yappy (demo)</template>
        <template #cell-s="{ row }"><StatusBadge :tone="paymentTone(row.status)" :label="PAYMENT_STATUS_LABELS[row.status]" /></template>
        <template #cell-d="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
      </DataTable>
      <PaginationBar v-if="res.data.value" v-model="page" :total="res.data.value.total" :page-size="res.data.value.pageSize" />
    </AsyncView>
  </div>
</template>
