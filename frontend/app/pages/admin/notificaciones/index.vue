<script setup lang="ts">
import { definePageMeta, useSeoMeta } from '#imports'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Notificaciones' })
</script>

<template>
  <NotificationsAdmin view="logs" />
</template>
