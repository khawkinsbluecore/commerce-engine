<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Zonas de entrega' })
</script>

<template>
  <ShippingAdmin view="zones" />
</template>
