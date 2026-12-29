<script setup lang="ts">
import { computed, definePageMeta, reactive, ref, useAppError, useCommerce, usePermissions, useResource, useSeoMeta, useToast } from '#imports'
import { available, stockLevel } from '~/features/inventory/domain/inventory'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Inventario' })
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const search = ref('')
const level = ref('')
const page = ref(1)
const res = useResource(() => services.admin.inventory.positions({ search: search.value, page: page.value, filters: { level: level.value || undefined } }), [search, level, page])
type Row = NonNullable<typeof res.data.value>['items'][number]
const target = ref<Row | null>(null)
const form = reactive({ kind: 'adjustment_in' as 'adjustment_in' | 'adjustment_out' | 'correction', qty: '1', note: '' })
const err = ref<Record<string, string>>({})
const saving = ref(false)
const delta = computed(() => { const n = Math.floor(Number(form.qty)); return form.kind === 'adjustment_out' ? -n : n })
const preview = computed(() => (target.value ? target.value.position.onHand + (Number.isFinite(delta.value) ? delta.value : 0) : 0))
const open = computed({ get: () => !!target.value, set: v => { if (!v) target.value = null } })
async function save() {
  if (!target.value || saving.value) return
  err.value = {}
  if (!Number.isInteger(Number(form.qty)) || Number(form.qty) === 0) { err.value = { qty: 'Entero distinto de cero (en corrección puede ser negativo)' }; return }
  saving.value = true
  try { await services.admin.inventory.adjust(target.value.variant.id, delta.value, form.kind, form.note); toast.push('Ajuste registrado', 'success'); target.value = null; form.note = '' } catch (e) { err.value = report(e) } finally { saving.value = false }
}
</script>

<template>
  <div>
    <PageHeader title="Inventario" description="Una ubicación demo. Disponible = físico − reservado."><AppButton variant="secondary" to="/admin/inventario/movimientos" data-testid="inventory-movements-link">Ver movimientos</AppButton></PageHeader>
    <div class="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]"><TextField v-model="search" label="Buscar producto o SKU" type="search" testid="inventory-search" /><SelectField v-model="level" label="Alerta" placeholder="Todas" :options="[{ value: 'low', label: 'Stock bajo o agotado' }, { value: 'out', label: 'Agotado' }]" testid="inventory-level-filter" /></div>
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Posiciones de inventario" :columns="[{ key: 'p', label: 'Producto / variante' }, { key: 'sku', label: 'SKU' }, { key: 'oh', label: 'Físico' }, { key: 'r', label: 'Reservado' }, { key: 'a', label: 'Disponible' }, { key: 'l', label: 'Alerta' }, { key: 'x', label: '' }]" :rows="res.data.value?.items ?? []" :row-key="r => r.variant.id" testid="inventory-table">
        <template #cell-p="{ row }">{{ row.product.name }}<span class="block text-xs text-muted">{{ Object.values(row.variant.optionValues).join(' / ') || 'Estándar' }}</span></template>
        <template #cell-sku="{ row }"><span class="font-mono text-xs">{{ row.variant.sku }}</span></template>
        <template #cell-oh="{ row }"><span :data-testid="`inv-onhand-${row.variant.sku}`">{{ row.position.onHand }}</span></template>
        <template #cell-r="{ row }"><span :data-testid="`inv-reserved-${row.variant.sku}`">{{ row.position.reserved }}</span></template>
        <template #cell-a="{ row }"><span class="font-semibold" :data-testid="`inv-available-${row.variant.sku}`">{{ available(row.position) }}</span></template>
        <template #cell-l="{ row }"><StatusBadge :tone="stockLevel(row.position, row.product.threshold) === 'out' ? 'danger' : stockLevel(row.position, row.product.threshold) === 'low' ? 'warning' : 'success'" :label="stockLevel(row.position, row.product.threshold) === 'out' ? 'Agotado' : stockLevel(row.position, row.product.threshold) === 'low' ? 'Bajo' : 'OK'" /></template>
        <template #cell-x="{ row }"><AppButton v-if="can('inventory.adjust')" size="sm" variant="secondary" :data-testid="`inv-adjust-${row.variant.sku}`" @click="target = row">Ajustar</AppButton></template>
      </DataTable>
      <PaginationBar v-if="res.data.value" v-model="page" :total="res.data.value.total" :page-size="res.data.value.pageSize" />
    </AsyncView>
    <AppDialog v-model:open="open" :title="`Ajustar ${target?.variant.sku}`" testid="stock-adjust-dialog">
      <div class="space-y-3">
        <SelectField v-model="form.kind" label="Tipo" :options="[{ value: 'adjustment_in', label: 'Entrada' }, { value: 'adjustment_out', label: 'Salida' }, { value: 'correction', label: 'Corrección (±)' }]" testid="adjust-kind" />
        <TextField v-model="form.qty" label="Cantidad" inputmode="numeric" :error="err.qty || err.quantity" testid="adjust-qty" />
        <TextField v-model="form.note" label="Motivo" required :error="err.note" testid="adjust-note" />
        <p class="text-sm" data-testid="adjust-preview">Resultado: físico {{ target?.position.onHand }} → <strong>{{ preview }}</strong> · reservado {{ target?.position.reserved }}</p>
      </div>
      <template #footer><AppButton variant="secondary" @click="target = null">Cancelar</AppButton><AppButton data-testid="adjust-save" :disabled="saving" @click="save">Registrar ajuste</AppButton></template>
    </AppDialog>
  </div>
</template>
