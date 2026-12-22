<script setup lang="ts">
import { formatMoney } from '~/core/utils/money'
import { formatDate } from '~/core/utils/format'
import { effectiveStatus, PROMOTION_STATUS_LABELS } from '~/features/promotions/domain/promotion'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Promociones' })
const { services } = useCommerce()
const { can } = usePermissions()
const res = useResource(() => services.admin.promotions.list())
const now = services.clock.now()
</script>

<template>
  <div>
    <PageHeader title="Promociones" description="Una promoción por pedido; un cupón válido tiene prioridad sobre las automáticas."><AppButton v-if="can('promotions.write')" to="/admin/promociones/nuevo" data-testid="promotion-new">Nueva promoción</AppButton></PageHeader>
    <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Promociones" :columns="[{ key: 'n', label: 'Nombre / código' }, { key: 'v', label: 'Valor' }, { key: 'sc', label: 'Ámbito' }, { key: 'd', label: 'Vigencia' }, { key: 'u', label: 'Usos' }, { key: 's', label: 'Estado' }]" :rows="res.data.value ?? []" :row-key="r => r.id" testid="promotions-table">
        <template #cell-n="{ row }"><NuxtLink :to="`/admin/promociones/${row.id}`" class="text-primary hover:underline">{{ row.name }}</NuxtLink><span class="block font-mono text-xs">{{ row.automatic ? 'Automática' : row.code }}</span></template>
        <template #cell-v="{ row }">{{ row.mode === 'percentage' ? `${row.value}%` : formatMoney(row.value) }}<span v-if="row.minimumMinor" class="block text-xs text-muted">mín. {{ formatMoney(row.minimumMinor) }}</span></template>
        <template #cell-sc="{ row }">{{ row.scope.type === 'all' ? 'Todo' : row.scope.type === 'products' ? 'Productos' : 'Categorías' }}</template>
        <template #cell-d="{ row }">{{ formatDate(row.startAt) }} – {{ formatDate(row.endAt) }}</template>
        <template #cell-u="{ row }">{{ row.usageCount }}{{ row.usageLimit ? ` / ${row.usageLimit}` : '' }}</template>
        <template #cell-s="{ row }"><StatusBadge :tone="effectiveStatus(row, now) === 'active' ? 'success' : effectiveStatus(row, now) === 'scheduled' ? 'info' : 'neutral'" :label="PROMOTION_STATUS_LABELS[effectiveStatus(row, now)]" /></template>
      </DataTable>
    </AsyncView>
  </div>
</template>
