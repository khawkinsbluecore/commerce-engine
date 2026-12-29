<script setup lang="ts">
import { computed, ref, useAppError, useAssets, useCommerce, usePermissions, useResource, useToast } from '#imports'
import { defineProps } from 'vue'
import { slugify } from '~/core/utils/format'
import type { Category, Collection } from '~/features/products/domain/product'
const props = defineProps<{ kind: 'category' | 'collection' }>()
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const res = useResource<(Category | Collection)[]>(() => (props.kind === 'category' ? services.admin.categories.list() : services.admin.collections.list()))
const products = useResource(() => services.admin.products.list({ pageSize: 50 }))
const assets = computed(() => [...useAssets().value.values()])
const edit = ref<(Category & Collection) | null>(null)
const errors = ref<Record<string, string>>({})
const open = computed({ get: () => !!edit.value, set: v => { if (!v) edit.value = null } })
function create() { edit.value = { id: `${props.kind === 'category' ? 'cat' : 'col'}_${Date.now().toString(36)}`, slug: '', name: '', description: '', position: (res.data.value?.length ?? 0) + 1, active: true, status: 'draft', productIds: [], seo: { indexable: true } } as Category & Collection }
async function save() {
  if (!edit.value) return
  const e = { ...edit.value, slug: edit.value.slug || slugify(edit.value.name) }
  errors.value = {}
  try { await (props.kind === 'category' ? services.admin.categories.save(e) : services.admin.collections.save(e)); toast.push('Guardado', 'success'); edit.value = null } catch (x) { errors.value = report(x) }
}
</script>

<template>
  <div>
    <PageHeader :title="kind === 'category' ? 'Categorías' : 'Colecciones'" :description="kind === 'category' ? 'Jerarquía sin ciclos; desactivar oculta la categoría en la tienda.' : 'Selección editorial manual de productos.'"><AppButton v-if="can('products.write')" data-testid="taxonomy-new" @click="create">Nueva</AppButton></PageHeader>
    <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
      <DataTable :caption="kind" :columns="[{ key: 'name', label: 'Nombre' }, { key: 'slug', label: 'Slug' }, { key: 'position', label: 'Orden' }, { key: 'st', label: 'Estado' }, { key: 'x', label: '' }]" :rows="res.data.value ?? []" :row-key="r => r.id" testid="taxonomy-table">
        <template #cell-slug="{ row }"><span class="font-mono text-xs">{{ row.slug }}</span></template>
        <template #cell-st="{ row }"><StatusBadge :tone="('active' in row ? row.active : (row as Collection).status === 'published') ? 'success' : 'neutral'" :label="('active' in row ? row.active : (row as Collection).status === 'published') ? 'Visible' : 'Oculta'" /></template>
        <template #cell-x="{ row }"><AppButton v-if="can('products.write')" size="sm" variant="secondary" :data-testid="`taxonomy-edit-${row.slug}`" @click="edit = JSON.parse(JSON.stringify({ productIds: [], status: 'draft', active: true, ...row }))">Editar</AppButton></template>
      </DataTable>
    </AsyncView>
    <AppDialog v-model:open="open" :title="edit?.name || 'Nueva'" testid="taxonomy-dialog">
      <div v-if="edit" class="space-y-3">
        <TextField v-model="edit.name" label="Nombre" :error="errors.name" testid="taxonomy-name" />
        <TextField v-model="edit.slug" label="Slug" :error="errors.slug" />
        <TextField v-model="edit.description" label="Descripción" multiline :rows="2" />
        <TextField :model-value="String(edit.position)" label="Orden" inputmode="numeric" @update:model-value="v => (edit!.position = Number(v) || 1)" />
        <SelectField :model-value="edit.coverAssetId ?? ''" label="Imagen de portada" placeholder="Sin imagen" :options="assets.map(a => ({ value: a.id, label: a.name }))" @update:model-value="v => (edit!.coverAssetId = v || undefined)" />
        <template v-if="kind === 'category'">
          <SelectField :model-value="edit.parentId ?? ''" label="Categoría padre" placeholder="Ninguna" :options="(res.data.value ?? []).filter(c => c.id !== edit!.id).map(c => ({ value: c.id, label: c.name }))" :error="errors.parentId" testid="taxonomy-parent" @update:model-value="v => (edit!.parentId = v || undefined)" />
          <CheckboxField v-model="edit.active" label="Activa (visible en tienda)" />
        </template>
        <template v-else>
          <SelectField v-model="edit.status" label="Estado" :options="[{ value: 'draft', label: 'Borrador' }, { value: 'published', label: 'Publicada' }]" />
          <fieldset><legend class="text-sm font-medium">Productos</legend><CheckboxField v-for="p in products.data.value?.items.filter(x => x.status !== 'archived')" :key="p.id" :model-value="edit.productIds.includes(p.id)" :label="p.name" @update:model-value="v => (edit!.productIds = v ? [...edit!.productIds, p.id] : edit!.productIds.filter(x => x !== p.id))" /></fieldset>
        </template>
      </div>
      <template #footer><AppButton variant="secondary" @click="edit = null">Cancelar</AppButton><AppButton data-testid="taxonomy-save" @click="save">Guardar</AppButton></template>
    </AppDialog>
  </div>
</template>
