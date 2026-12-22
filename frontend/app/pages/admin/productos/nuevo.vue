<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Nuevo producto' })
</script>

<template>
  <ProductEditor />
</template>
