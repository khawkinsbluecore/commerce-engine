<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Seguridad' })
</script>

<template>
  <SecurityAdmin view="activity" />
</template>
