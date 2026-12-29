<script setup lang="ts">
import { definePageMeta, useRoute, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Editar producto' })
const id = String(useRoute().params.id)
</script>

<template>
  <ProductEditor :key="id" :product-id="id" />
</template>
