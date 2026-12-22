<script setup lang="ts">
useBrandHead()
</script>

<template>
  <div class="min-h-screen bg-bg font-body text-text antialiased">
    <DemoBanner />
    <StoreHeader />
    <main id="contenido" class="mx-auto max-w-7xl px-4 sm:px-6"><slot /></main>
    <StoreFooter />
  </div>
</template>
