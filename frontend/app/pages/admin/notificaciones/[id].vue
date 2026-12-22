<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Editar plantilla' })
const id = String(useRoute().params.id)
</script>

<template>
  <NotificationsAdmin view="edit" :template-id="id" />
</template>
