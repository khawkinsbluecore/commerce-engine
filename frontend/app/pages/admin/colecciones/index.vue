<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Colecciones' })
</script>

<template>
  <TaxonomyAdmin kind="collection" />
</template>
