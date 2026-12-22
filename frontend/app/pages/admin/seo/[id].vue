<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Editar SEO' })
const id = String(useRoute().params.id)
</script>

<template>
  <SeoAdmin :key="id" :entity-id="id" />
</template>
