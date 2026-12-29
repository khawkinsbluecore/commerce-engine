<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Categorías' })
</script>

<template>
  <TaxonomyAdmin kind="category" />
</template>
