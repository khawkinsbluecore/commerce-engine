<script setup lang="ts">
import { lookupError, orNull, useAsyncData, useCommerce, useHead, useRoute, useSeoMeta, useStoreContext } from '#imports'
import { defineProps } from 'vue'
const props = defineProps<{ kind: 'info' | 'legal' }>()
const slug = String(useRoute().params.slug)
const { services } = useCommerce()
const { config } = useStoreContext()
const { data, error } = await useAsyncData(`${services.storeId}:page:${props.kind}:${slug}`, () => orNull(services.storefront.page(slug, props.kind)))
if (error.value || !data.value) throw lookupError(error.value, 'Página')
useSeoMeta({ title: () => data.value?.seo.title || data.value?.content.title, description: () => data.value?.seo.description, robots: 'noindex, nofollow' })
useHead({ link: [{ rel: 'canonical', href: `${config.value.canonicalOrigin}/${props.kind === 'legal' ? 'legal' : 'paginas'}/${slug}` }] })
</script>

<template>
  <div>
    <p v-if="kind === 'legal'" class="pt-8 text-xs text-muted" data-testid="legal-version">Versión vigente: {{ slug === 'privacidad' ? config.policyVersions.privacy : slug === 'terminos' ? config.policyVersions.terms : slug === 'devoluciones' ? config.policyVersions.returns : 'general' }} · Responsable: {{ config.publicMerchant.legalName }}</p>
    <h1 v-if="data && data.content.sections[0]?.type !== 'hero'" class="text-4xl font-bold text-text sm:text-6xl" data-testid="page-title">{{ data.content.title }}</h1>
    <SectionRenderer v-if="data" :key="data.id" :sections="data.content.sections" />
  </div>
</template>
