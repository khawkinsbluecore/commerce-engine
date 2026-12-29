<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Vista previa de marca' })
</script>

<template>
  <BrandAdmin preview />
</template>
