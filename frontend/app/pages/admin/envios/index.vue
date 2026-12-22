<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Envíos' })
</script>

<template>
  <ShippingAdmin view="overview" />
</template>
