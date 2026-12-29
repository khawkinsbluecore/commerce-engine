<script setup lang="ts">
import { computed, definePageMeta, navigateTo, ref, useAppError, useCommerce, usePermissions, useResource, useSeoMeta, useToast } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { formatDate } from '~/core/utils/format'
import { effectiveStatus, PROMOTION_STATUS_LABELS, type Promotion } from '~/features/promotions/domain/promotion'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Promociones' })
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const res = useResource(() => services.admin.promotions.list())
const now = services.clock.now()
const search = ref('')
const status = ref('')
const kind = ref('')
const rows = computed(() => (res.data.value ?? []).filter(p => (!search.value || `${p.name} ${p.code ?? ''}`.toLowerCase().includes(search.value.toLowerCase())) && (!status.value || effectiveStatus(p, now) === status.value) && (!kind.value || (kind.value === 'auto' ? p.automatic : !p.automatic))))
const busy = ref<string | null>(null)
async function act(p: Promotion, action: 'dup' | 'active' | 'disabled') {
  busy.value = p.id
  try {
    if (action === 'dup') { const c = await services.admin.promotions.duplicateDraft(p.id); toast.push('Borrador duplicado', 'success'); navigateTo(`/admin/promociones/${c.id}`) }
    else { await services.admin.promotions.setStatus(p.id, action); toast.push(action === 'active' ? 'Promoción activada' : 'Promoción desactivada', 'success') }
  } catch (e) { report(e) } finally { busy.value = null }
}
</script>

<template>
  <div>
    <PageHeader title="Promociones" description="Una promoción por pedido; un cupón válido tiene prioridad sobre las automáticas."><AppButton v-if="can('promotions.write')" to="/admin/promociones/nuevo" data-testid="promotion-new">Nueva promoción</AppButton></PageHeader>
    <div class="mb-4 grid gap-3 sm:grid-cols-3">
      <TextField v-model="search" label="Buscar nombre o código" testid="promotions-search" />
      <SelectField v-model="status" label="Estado" placeholder="Todos" :options="Object.entries(PROMOTION_STATUS_LABELS).map(([value, label]) => ({ value, label }))" testid="promotions-status-filter" />
      <SelectField v-model="kind" label="Tipo" placeholder="Cupones y automáticas" :options="[{ value: 'coupon', label: 'Cupones' }, { value: 'auto', label: 'Automáticas' }]" testid="promotions-kind-filter" />
    </div>
    <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Promociones" :columns="[{ key: 'n', label: 'Nombre / código' }, { key: 'v', label: 'Valor' }, { key: 'sc', label: 'Ámbito' }, { key: 'd', label: 'Vigencia' }, { key: 'u', label: 'Usos' }, { key: 's', label: 'Estado' }, { key: 'a', label: 'Acciones' }]" :rows="rows" :row-key="r => r.id" empty-text="Sin promociones para estos filtros" testid="promotions-table">
        <template #cell-n="{ row }"><NuxtLink :to="`/admin/promociones/${row.id}`" class="text-primary hover:underline">{{ row.name }}</NuxtLink><span class="block font-mono text-xs">{{ row.automatic ? 'Automática' : row.code }}</span></template>
        <template #cell-v="{ row }">{{ row.mode === 'percentage' ? `${row.value}%` : formatMoney(row.value) }}<span v-if="row.minimumMinor" class="block text-xs text-muted">mín. {{ formatMoney(row.minimumMinor) }}</span></template>
        <template #cell-sc="{ row }">{{ row.scope.type === 'all' ? 'Todo' : row.scope.type === 'products' ? 'Productos' : 'Categorías' }}</template>
        <template #cell-d="{ row }">{{ formatDate(row.startAt) }} – {{ formatDate(row.endAt) }}</template>
        <template #cell-u="{ row }">{{ row.usageCount }}{{ row.usageLimit ? ` / ${row.usageLimit}` : '' }}</template>
        <template #cell-s="{ row }"><StatusBadge :tone="effectiveStatus(row, now) === 'active' ? 'success' : effectiveStatus(row, now) === 'scheduled' ? 'info' : 'neutral'" :label="PROMOTION_STATUS_LABELS[effectiveStatus(row, now)]" /></template>
        <template #cell-a="{ row }">
          <div v-if="can('promotions.write')" class="flex flex-wrap gap-1">
            <AppButton size="sm" variant="ghost" :disabled="busy === row.id" :data-testid="`promotion-duplicate-${row.id}`" @click="act(row, 'dup')">Duplicar</AppButton>
            <AppButton v-if="row.status !== 'active'" size="sm" variant="secondary" :disabled="busy === row.id" :data-testid="`promotion-activate-${row.id}`" @click="act(row, 'active')">Activar</AppButton>
            <AppButton v-else size="sm" variant="secondary" :disabled="busy === row.id" :data-testid="`promotion-disable-${row.id}`" @click="act(row, 'disabled')">Desactivar</AppButton>
          </div>
        </template>
      </DataTable>
    </AsyncView>
  </div>
</template>
