<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Plantillas' })
</script>

<template>
  <NotificationsAdmin view="templates" />
</template>
