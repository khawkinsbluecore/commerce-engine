<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Envíos' })
</script>

<template>
  <ShippingAdmin view="overview" />
</template>
