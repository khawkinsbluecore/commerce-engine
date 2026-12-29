<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Métodos de envío' })
</script>

<template>
  <ShippingAdmin view="methods" />
</template>
