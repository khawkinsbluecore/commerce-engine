<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Métodos de envío' })
</script>

<template>
  <ShippingAdmin view="methods" />
</template>
