<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Notificaciones' })
</script>

<template>
  <NotificationsAdmin view="logs" />
</template>
