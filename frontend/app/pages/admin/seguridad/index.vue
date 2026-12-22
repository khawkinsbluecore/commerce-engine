<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Seguridad' })
</script>

<template>
  <SecurityAdmin view="overview" />
</template>
