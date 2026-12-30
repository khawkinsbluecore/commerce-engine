<script setup lang="ts">
import { ref, useAsyncData, useCapabilities, useCommerce, useHead, useRoute, useSeoMeta, useStoreContext, watch } from '#imports'
import { useCatalogQuery } from '~/features/storefront/composables/useCatalogQuery'
import { parseMoneyInput } from '~/core/utils/money'
const route = useRoute()
const { services } = useCommerce()
const { has } = useCapabilities()
const { config } = useStoreContext()
const { q, setQuery, page } = useCatalogQuery()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const { data, pending, error, refresh } = await useAsyncData(() => `${services.storeId}:catalog:${JSON.stringify(q.value)}`, () => services.storefront.catalog({
  search: q.value.search || undefined, categoryId: q.value.categoryId || undefined, collectionId: q.value.collectionId || undefined, sort: q.value.sort || undefined, page: q.value.page,
  ...(has('catalog.advancedFilters') ? { minMinor: parseMoneyInput(q.value.min) ?? undefined, maxMinor: parseMoneyInput(q.value.max) ?? undefined, inStock: q.value.inStock || undefined } : {}),
}), { watch: [q] })
const searchText = ref(q.value.search)
watch(() => route.query.q, v => { const next = typeof v === 'string' ? v.slice(0, 60) : ''; if (next !== searchText.value) searchText.value = next })
let timer: ReturnType<typeof setTimeout> | undefined
watch(searchText, v => { clearTimeout(timer); timer = setTimeout(() => setQuery({ q: v || undefined, pagina: undefined }), 350) })
useSeoMeta({ title: 'Catálogo', description: () => `Catálogo de ${config.value.name}` })
useHead({ link: [{ rel: 'canonical', href: config.value.canonicalOrigin + '/catalogo' }] })
</script>

<template>
  <div class="pb-4">
    <h1 class="text-4xl font-bold text-text sm:text-6xl">Catálogo</h1>
    <div class="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside class="space-y-5" aria-label="Filtros del catálogo">
        <TextField v-model="searchText" label="Buscar por nombre o SKU" type="search" inputmode="search" testid="catalog-search" />
        <CatalogFilters :q="q" :categories="nav?.categories ?? []" :collections="nav?.collections ?? []" @set="setQuery" />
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
