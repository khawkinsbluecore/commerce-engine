<script setup lang="ts">
import { createError, useAsyncData, useCommerce, useHead, useSeoMeta, useStoreContext } from '#imports'
const { services } = useCommerce()
const { config } = useStoreContext()
const { data, error } = await useAsyncData(`${services.storeId}:home`, () => services.storefront.page('inicio', 'home'))
if (error.value) throw createError({ statusCode: 500, statusMessage: 'No se pudo cargar la portada' })
useSeoMeta({ title: () => data.value?.seo.title ?? config.value.name, description: () => data.value?.seo.description, ogTitle: () => config.value.name, ogType: 'website', robots: 'noindex, nofollow' })
useHead({ link: [{ rel: 'canonical', href: config.value.canonicalOrigin + '/' }] })
</script>

<template>
  <SectionRenderer v-if="data" :key="data.id" :sections="data.content.sections" with-collections />
</template>
