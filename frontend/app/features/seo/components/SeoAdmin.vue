<script setup lang="ts">
import { computed, navigateTo, ref, useAppError, useAssets, useCommerce, useResource, useToast, watch } from '#imports'
import { defineProps } from 'vue'
import { canonicalUrl, generateSitemapEntries, type SeoEntity } from '~/features/seo/domain/seo'
import { isValidSlug } from '~/core/utils/format'
const props = defineProps<{ entityId?: string }>()
const { services } = useCommerce()
const { report } = useAppError()
const toast = useToast()
const res = useResource(() => services.admin.seo.entities())
const assets = useAssets()
const assetOptions = computed(() => [...assets.value.values()].filter(a => a.status === 'ready').map(a => ({ value: a.id, label: a.name })))
const canonical = computed(() => (edit.value && res.data.value ? canonicalUrl(res.data.value.origin, edit.value.kind === 'home' ? '/' : edit.value.path.replace(/[^/]+$/, edit.value.slug)) : ''))
const edit = ref<SeoEntity & { slug: string } | null>(null)
watch(() => res.data.value, v => { if (props.entityId && v && !edit.value) { const e = v.entities.find(x => x.id === props.entityId); if (e) edit.value = { ...e, slug: e.path.split('/').pop() ?? '' } } }, { immediate: true })
const sitemap = computed(() => (res.data.value ? generateSitemapEntries(res.data.value.origin, res.data.value.entities) : []))
async function save() {
  const e = edit.value!
  if (e.kind !== 'home' && !isValidSlug(e.slug)) { toast.push('Slug inválido', 'error'); return }
  try { await services.admin.seo.save(e.kind, e.id, { title: e.title, description: e.description, indexable: e.indexable, ogAssetId: e.ogAssetId || undefined }, e.kind === 'home' ? undefined : e.slug); toast.push('SEO guardado. Si cambiaste el slug, se registró una redirección pendiente de backend.', 'success'); navigateTo('/admin/seo') } catch (x) { report(x) }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="SEO" description="Metadatos por entidad. La demo completa es noindex; no se prometen posiciones." />
    <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
      <div v-if="edit" class="grid gap-6 lg:grid-cols-2" data-testid="seo-editor">
        <div class="space-y-3 rounded-[20px] border border-line bg-surface p-5">
          <TextField v-model="edit.title" label="Título" :maxlength="70" :hint="`${edit.title.length}/60 recomendado`" testid="seo-title" />
          <TextField v-model="edit.description" label="Descripción" multiline :rows="3" :maxlength="200" :hint="`${edit.description.length}/160 recomendado`" testid="seo-description" />
          <TextField v-if="edit.kind !== 'home'" v-model="edit.slug" label="Slug" testid="seo-slug" hint="Cambiarlo registra una redirección declarativa (requiere backend para un 301 real)." />
          <SelectField :model-value="edit.ogAssetId ?? ''" label="Imagen para redes (Open Graph)" placeholder="Usar imagen principal" :options="assetOptions" testid="seo-og-image" @update:model-value="v => (edit!.ogAssetId = v || undefined)" />
          <p class="text-xs text-muted" data-testid="seo-canonical">Canonical: <span class="font-mono">{{ canonical }}</span> · se genera desde el dominio permitido y el slug, sin parámetros.</p>
          <CheckboxField v-model="edit.indexable" label="Indexable (en producción)" />
          <div class="flex gap-2"><AppButton variant="secondary" to="/admin/seo">Volver</AppButton><AppButton data-testid="seo-save" @click="save">Guardar</AppButton></div>
        </div>
        <div class="rounded-lg border border-line bg-white p-5" data-testid="serp-preview"><p class="text-xs text-slate-500">Vista aproximada de resultado de búsqueda</p><p class="mt-3 text-sm text-slate-700">{{ res.data.value?.origin }}{{ edit.path }}</p><p class="text-lg text-blue-800">{{ edit.title || edit.name }}</p><p class="text-sm text-slate-600">{{ edit.description || 'Sin descripción' }}</p>
          <p class="mt-6 text-xs text-slate-500">Vista aproximada al compartir</p>
          <div class="mt-2 overflow-hidden rounded-lg border border-slate-200" data-testid="og-preview"><ResponsiveImage v-if="edit.ogAssetId" :asset-id="edit.ogAssetId" ratio="aspect-[1.91/1]" sizes="480px" /><div v-else class="grid aspect-[1.91/1] place-items-center bg-slate-100 text-xs text-slate-500">Imagen principal de la entidad</div><div class="p-3"><p class="text-xs uppercase text-slate-500">{{ res.data.value?.origin.replace('https://', '') }}</p><p class="font-semibold text-slate-900">{{ edit.title || edit.name }}</p></div></div></div>
      </div>
      <template v-else>
        <DataTable caption="Entidades SEO" :columns="[{ key: 'name', label: 'Entidad' }, { key: 'path', label: 'URL' }, { key: 'i', label: 'Indexable' }, { key: 'issues', label: 'Alertas' }]" :rows="res.data.value?.entities ?? []" :row-key="r => r.kind + r.id" testid="seo-table">
          <template #cell-name="{ row }"><NuxtLink :to="`/admin/seo/${row.id}`" class="text-primary hover:underline">{{ row.name }}</NuxtLink><span class="block text-xs text-muted">{{ row.kind }}</span></template>
          <template #cell-path="{ row }"><span class="font-mono text-xs">{{ row.path }}</span></template>
          <template #cell-i="{ row }"><StatusBadge :tone="row.indexable ? 'success' : 'neutral'" :label="row.indexable ? 'Sí' : 'No'" /></template>
          <template #cell-issues="{ row }"><span v-for="m in row.issues" :key="m" class="mr-1"><StatusBadge tone="warning" :label="m" /></span></template>
        </DataTable>
        <div class="grid gap-4 md:grid-cols-2">
          <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Sitemap (vista previa, producción)</h2><ul class="font-mono text-xs" data-testid="sitemap-preview"><li v-for="u in sitemap" :key="u">{{ u }}</li></ul><p class="mt-2 text-xs text-muted">Excluye admin, cuenta, checkout, borradores y archivados. robots.txt demo: Disallow /.</p></section>
          <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Redirecciones declaradas</h2><p v-for="r in res.data.value?.redirects" :key="r.id" class="font-mono text-xs">{{ r.from }} → {{ r.to }} (pendiente de backend)</p><p v-if="!res.data.value?.redirects.length" class="text-muted">Ninguna</p></section>
        </div>
      </template>
    </AsyncView>
  </div>
</template>
