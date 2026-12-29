<script setup lang="ts">
import { computed, useAsyncData, useCommerce, useSeoMeta } from '#imports'
import { defineProps } from 'vue'
const props = defineProps<{ kind: 'categories' | 'collections' }>()
const { services } = useCommerce()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const items = computed(() => (props.kind === 'categories' ? nav.value?.categories : nav.value?.collections) ?? [])
const base = props.kind === 'categories' ? '/categorias' : '/colecciones'
useSeoMeta({ title: props.kind === 'categories' ? 'Categorías' : 'Colecciones' })
</script>

<template>
  <div class="pb-4">
    <h1 class="text-4xl font-bold text-text sm:text-6xl">{{ kind === 'categories' ? 'Categorías' : 'Colecciones' }}</h1>
    <StateBlock v-if="!items.length" class="mt-8" title="Aún no hay elementos publicados" />
    <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink v-for="c in items" :key="c.id" :to="`${base}/${c.slug}`" class="group block" :data-testid="`index-card-${c.slug}`">
        <ResponsiveImage :asset-id="c.coverAssetId" ratio="aspect-[4/3]" class="rounded-brand" img-class="transition-transform duration-500 group-hover:scale-105" />
        <p class="mt-3 font-heading text-xl font-semibold text-text">{{ c.name }}</p>
        <p class="text-sm text-muted">{{ c.description }}</p>
      </NuxtLink>
    </div>
  </div>
</template>
