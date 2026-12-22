<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Categorías' })
</script>

<template>
  <TaxonomyAdmin kind="category" />
</template>
