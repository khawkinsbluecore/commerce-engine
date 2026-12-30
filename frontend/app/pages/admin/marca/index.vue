<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Marca' })
</script>

<template>
  <div><BrandAdmin /><WhatsAppSettings /></div>
</template>
