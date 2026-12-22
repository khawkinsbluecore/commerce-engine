<script setup lang="ts">
const props = defineProps<{ kind: 'category' | 'collection' }>()
const route = useRoute()
const slug = String(route.params.slug)
const { services } = useCommerce()
const { config } = useStoreContext()
const { data: entity, error } = await useAsyncData(`${services.storeId}:${props.kind}:${slug}`, async (): Promise<any> => orNull<any>(props.kind === 'category' ? services.storefront.category(slug) : services.storefront.collection(slug)))
if (error.value || !entity.value) throw lookupError(error.value, props.kind === 'category' ? 'Categoría' : 'Colección')
const { data: products } = await useAsyncData(`${services.storeId}:${props.kind}-products:${slug}`, () => services.storefront.catalog(props.kind === 'category' ? { categoryId: entity.value!.id, pageSize: 48 } : { collectionId: entity.value!.id, pageSize: 48 }))
const base = props.kind === 'category' ? '/categorias' : '/colecciones'
useSeoMeta({ title: () => entity.value?.seo.title || entity.value?.name, description: () => entity.value?.seo.description || entity.value?.description })
useHead({ link: [{ rel: 'canonical', href: `${config.value.canonicalOrigin}${base}/${slug}` }] })
</script>

<template>
  <div class="py-10">
    <nav aria-label="Migas de pan" class="mb-4 text-sm text-muted"><NuxtLink to="/" class="hover:text-text">Inicio</NuxtLink> / <NuxtLink :to="base" class="hover:text-text">{{ kind === 'category' ? 'Categorías' : 'Colecciones' }}</NuxtLink> / <span aria-current="page" class="text-text">{{ entity?.name }}</span></nav>
    <div class="grid items-end gap-6 md:grid-cols-2">
      <div><h1 class="font-heading text-4xl font-semibold text-text" data-testid="listing-title">{{ entity?.name }}</h1><p class="mt-3 max-w-xl text-muted">{{ entity?.description }}</p></div>
      <ResponsiveImage :asset-id="entity?.coverAssetId" eager ratio="aspect-[16/7]" class="rounded-brand" />
    </div>
    <div class="mt-10">
      <StateBlock v-if="!products?.items.length" title="Sin productos publicados" text="Esta sección aún no tiene productos disponibles." action-label="Ver catálogo" action-to="/catalogo" />
      <div v-else class="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4"><ProductCard v-for="p in products.items" :key="p.id" :product="p" /></div>
    </div>
  </div>
</template>
