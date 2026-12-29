<script setup lang="ts">
import { computed, ref, useAsyncData, useCapabilities, useCommerce, useHead, useRoute, useRouter, useSeoMeta, useStoreContext, watch } from '#imports'
import { parseMoneyInput } from '~/core/utils/money'
const route = useRoute()
const router = useRouter()
const { services } = useCommerce()
const { has } = useCapabilities()
const { config } = useStoreContext()
const q = computed(() => ({
  search: typeof route.query.q === 'string' ? route.query.q.slice(0, 60) : '',
  categoryId: typeof route.query.categoria === 'string' ? route.query.categoria : '',
  collectionId: typeof route.query.coleccion === 'string' ? route.query.coleccion : '',
  sort: typeof route.query.orden === 'string' ? route.query.orden : '',
  page: Math.max(1, Number(route.query.pagina) || 1),
  min: typeof route.query.min === 'string' ? route.query.min : '',
  max: typeof route.query.max === 'string' ? route.query.max : '',
  inStock: route.query.disponible === '1',
}))
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const { data, pending, error, refresh } = await useAsyncData(() => `${services.storeId}:catalog:${JSON.stringify(q.value)}`, () => services.storefront.catalog({
  search: q.value.search || undefined, categoryId: q.value.categoryId || undefined, collectionId: q.value.collectionId || undefined, sort: q.value.sort || undefined, page: q.value.page,
  ...(has('catalog.advancedFilters') ? { minMinor: parseMoneyInput(q.value.min) ?? undefined, maxMinor: parseMoneyInput(q.value.max) ?? undefined, inStock: q.value.inStock || undefined } : {}),
}), { watch: [q] })
const searchText = ref(q.value.search)
const filtersOpen = ref(false)
const activeFilters = computed(() => [q.value.categoryId, q.value.collectionId, q.value.sort, q.value.min, q.value.max, q.value.inStock].filter(Boolean).length)
watch(() => route.query.q, v => { const next = typeof v === 'string' ? v.slice(0, 60) : ''; if (next !== searchText.value) searchText.value = next })
let timer: ReturnType<typeof setTimeout> | undefined
watch(searchText, v => { clearTimeout(timer); timer = setTimeout(() => setQuery({ q: v || undefined, pagina: undefined }), 350) })
function setQuery(patch: Record<string, string | undefined>) { router.push({ query: { ...route.query, ...patch } }) }
const page = computed({ get: () => q.value.page, set: v => setQuery({ pagina: v > 1 ? String(v) : undefined }) })
useSeoMeta({ title: 'Catálogo', description: () => `Catálogo de ${config.value.name}` })
useHead({ link: [{ rel: 'canonical', href: config.value.canonicalOrigin + '/catalogo' }] })
</script>

<template>
  <div class="pb-4">
    <h1 class="text-4xl font-bold text-text sm:text-6xl">Catálogo</h1>
    <div class="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside class="space-y-5" aria-label="Filtros del catálogo">
        <TextField v-model="searchText" label="Buscar por nombre o SKU" type="search" inputmode="search" testid="catalog-search" />
        <button type="button" class="flex min-h-11 w-full items-center justify-between rounded-brand border border-line bg-surface px-4 text-sm font-medium lg:hidden" :aria-expanded="filtersOpen" aria-controls="catalog-filters" data-testid="catalog-filters-toggle" @click="filtersOpen = !filtersOpen">Filtros y orden{{ activeFilters ? ` (${activeFilters})` : '' }}<span aria-hidden="true">{{ filtersOpen ? '−' : '+' }}</span></button>
        <div id="catalog-filters" :class="['space-y-5', filtersOpen ? '' : 'hidden lg:block']">
        <SelectField :model-value="q.categoryId" label="Categoría" placeholder="Todas" :options="(nav?.categories ?? []).map(c => ({ value: c.id, label: c.name }))" testid="catalog-filter-category" @update:model-value="v => setQuery({ categoria: v || undefined, pagina: undefined })" />
        <SelectField :model-value="q.collectionId" label="Colección" placeholder="Todas" :options="(nav?.collections ?? []).map(c => ({ value: c.id, label: c.name }))" testid="catalog-filter-collection" @update:model-value="v => setQuery({ coleccion: v || undefined, pagina: undefined })" />
        <SelectField :model-value="q.sort" label="Ordenar" placeholder="Destacados" :options="[{ value: 'price_asc', label: 'Precio: menor a mayor' }, { value: 'price_desc', label: 'Precio: mayor a menor' }, { value: 'name', label: 'Nombre A–Z' }]" testid="catalog-sort-select" @update:model-value="v => setQuery({ orden: v || undefined })" />
        <fieldset v-if="has('catalog.advancedFilters')" class="space-y-3 border-t border-line pt-4" data-testid="catalog-advanced-filters">
          <legend class="text-sm font-semibold">Filtros combinados</legend>
          <div class="grid grid-cols-2 gap-2">
            <TextField :model-value="q.min" label="Precio mín. ($)" inputmode="decimal" testid="catalog-filter-min" @update:model-value="v => setQuery({ min: v || undefined, pagina: undefined })" />
            <TextField :model-value="q.max" label="Precio máx. ($)" inputmode="decimal" testid="catalog-filter-max" @update:model-value="v => setQuery({ max: v || undefined, pagina: undefined })" />
          </div>
          <CheckboxField :model-value="q.inStock" label="Solo disponibles" testid="catalog-filter-instock" @update:model-value="v => setQuery({ disponible: v ? '1' : undefined, pagina: undefined })" />
        </fieldset>
        </div>
      </aside>
      <section aria-live="polite" data-testid="catalog-products-container">
        <AsyncView :pending="pending && !data" :error="error" :empty="!!data && !data.items.length" empty-title="No encontramos productos" empty-text="Prueba con otros filtros o términos." @retry="refresh">
          <p class="mb-4 text-sm text-muted">{{ data?.total }} productos</p>
          <div class="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3"><ProductCard v-for="(p, i) in data?.items" :key="p.id" :product="p" :eager="i < 3" /></div>
          <PaginationBar v-if="data" v-model="page" :total="data.total" :page-size="data.pageSize" />
        </AsyncView>
      </section>
    </div>
  </div>
</template>
