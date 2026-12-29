<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Zonas de entrega' })
</script>

<template>
  <ShippingAdmin view="zones" />
</template>
