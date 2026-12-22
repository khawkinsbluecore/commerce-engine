<script setup lang="ts">
import { useBrandHead } from '~/composables/useCommerce'
useBrandHead()
</script>

<template>
  <div class="min-h-screen bg-bg font-body text-text">
    <DemoBanner />
    <main id="contenido" class="mx-auto max-w-3xl px-4 py-12"><slot /></main>
  </div>
</template>
