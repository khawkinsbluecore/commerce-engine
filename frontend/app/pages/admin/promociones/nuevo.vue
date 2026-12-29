<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Nueva promoción' })
</script>

<template>
  <PromotionEditor />
</template>
