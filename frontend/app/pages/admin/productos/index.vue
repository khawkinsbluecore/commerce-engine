<script setup lang="ts">
import { computed, definePageMeta, navigateTo, ref, useAppError, useCapabilities, useCommerce, usePermissions, useResource, useSeoMeta, useToast } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { PRODUCT_STATUS_LABELS, priceRange } from '~/features/products/domain/product'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Productos' })
const { services } = useCommerce()
const { can } = usePermissions()
const { has } = useCapabilities()
const { report } = useAppError()
const toast = useToast()
const search = ref('')
const status = ref('')
const page = ref(1)
const selected = ref<string[]>([])
const res = useResource(() => services.admin.products.list({ search: search.value, page: page.value, filters: { status: status.value || undefined } }), [search, status, page])
const confirmArchive = ref<{ id: string; name: string } | null>(null)
async function act(fn: () => Promise<unknown>, msg: string) { try { await fn(); toast.push(msg, 'success') } catch (e) { report(e) } }
async function duplicate(id: string) { try { const c = await services.admin.products.duplicateDraft(id); navigateTo(`/admin/productos/${c.id}`) } catch (e) { report(e) } }
const archiveOpen = computed({ get: () => !!confirmArchive.value, set: v => { if (!v) confirmArchive.value = null } })
</script>

<template>
  <div>
    <PageHeader title="Productos" description="Catálogo físico. El stock se gestiona en Inventario.">
      <AppButton v-if="can('products.write')" to="/admin/productos/nuevo" data-testid="product-new-button">Nuevo producto</AppButton>
    </PageHeader>
    <div class="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
      <TextField v-model="search" label="Buscar por nombre o SKU" type="search" testid="admin-product-search" />
      <SelectField v-model="status" label="Estado" placeholder="Todos" :options="Object.entries(PRODUCT_STATUS_LABELS).map(([value, label]) => ({ value, label }))" testid="admin-product-status-filter" />
    </div>
    <div v-if="has('products.bulkEdit') && can('products.write') && selected.length" class="mb-3 flex items-center gap-2 rounded-md border border-line bg-subtle p-2 text-sm" data-testid="bulk-action-bar">
      {{ selected.length }} seleccionados
      <AppButton size="sm" variant="secondary" data-testid="bulk-activate" @click="act(() => services.admin.products.bulkStatus(selected, 'active'), 'Productos activados')">Activar</AppButton>
      <AppButton size="sm" variant="secondary" data-testid="bulk-draft" @click="act(() => services.admin.products.bulkStatus(selected, 'draft'), 'Pasados a borrador')">A borrador</AppButton>
    </div>
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Productos" :columns="[{ key: 'sel', label: '' }, { key: 'name', label: 'Producto' }, { key: 'sku', label: 'SKU' }, { key: 'price', label: 'Precio desde' }, { key: 'stock', label: 'Stock físico' }, { key: 'status', label: 'Estado' }, { key: 'actions', label: 'Acciones' }]" :rows="res.data.value?.items ?? []" :row-key="r => r.id" testid="admin-products-table">
        <template #cell-sel="{ row }"><input v-if="has('products.bulkEdit')" v-model="selected" type="checkbox" :value="row.id" class="size-4" :aria-label="`Seleccionar ${row.name}`"></template>
        <template #cell-name="{ row }"><div class="flex items-center gap-3"><ResponsiveImage :asset-id="row.assetIds[0]" class="w-10 shrink-0 rounded" sizes="40px" /><NuxtLink :to="`/admin/productos/${row.id}`" class="font-medium text-primary hover:underline" :data-testid="`admin-product-link-${row.slug}`">{{ row.name }}</NuxtLink></div></template>
        <template #cell-sku="{ row }"><span class="font-mono text-xs">{{ row.variants[0]?.sku }}{{ row.variants.length > 1 ? ` +${row.variants.length - 1}` : '' }}</span></template>
        <template #cell-price="{ row }">{{ formatMoney(priceRange(row).min) }}</template>
        <template #cell-stock="{ row }">{{ row.stock }}</template>
        <template #cell-status="{ row }"><StatusBadge :tone="row.status === 'active' ? 'success' : row.status === 'draft' ? 'neutral' : 'warning'" :label="PRODUCT_STATUS_LABELS[row.status]" /></template>
        <template #cell-actions="{ row }"><div v-if="can('products.write')" class="flex gap-1"><AppButton size="sm" variant="ghost" :data-testid="`product-duplicate-${row.slug}`" @click="duplicate(row.id)">Duplicar</AppButton><AppButton v-if="row.status !== 'archived'" size="sm" variant="ghost" :data-testid="`product-archive-${row.slug}`" @click="confirmArchive = { id: row.id, name: row.name }">Archivar</AppButton></div></template>
      </DataTable>
      <PaginationBar v-if="res.data.value" v-model="page" :total="res.data.value.total" :page-size="res.data.value.pageSize" />
    </AsyncView>
    <AppDialog v-model:open="archiveOpen" title="Archivar producto">
      <p class="text-sm">¿Archivar «{{ confirmArchive?.name }}»? Dejará de verse en la tienda, pero se conserva para pedidos e historial.</p>
      <template #footer><AppButton variant="secondary" @click="confirmArchive = null">Cancelar</AppButton><AppButton variant="danger" data-testid="product-archive-confirm" @click="act(() => services.admin.products.archive(confirmArchive!.id), 'Producto archivado'); confirmArchive = null">Archivar</AppButton></template>
    </AppDialog>
  </div>
</template>
