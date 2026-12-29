<script setup lang="ts">
import { definePageMeta, useRoute, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Editar promoción' })
const id = String(useRoute().params.id)
</script>

<template>
  <PromotionEditor :key="id" :promotion-id="id" />
</template>
