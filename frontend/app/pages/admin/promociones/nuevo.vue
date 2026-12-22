<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Nueva promoción' })
</script>

<template>
  <PromotionEditor />
</template>
