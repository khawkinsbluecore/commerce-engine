<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Colecciones' })
</script>

<template>
  <TaxonomyAdmin kind="collection" />
</template>
