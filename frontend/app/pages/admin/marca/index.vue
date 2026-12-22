<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Marca' })
</script>

<template>
  <BrandAdmin />
</template>
