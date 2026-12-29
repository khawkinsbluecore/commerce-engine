<script setup lang="ts">
import { computed, useRoute } from '#imports'
import { useBrandHead } from '~/composables/useCommerce'
useBrandHead()
const route = useRoute()
const isHome = computed(() => route.path === '/')
</script>

<template>
  <div class="min-h-screen bg-bg font-body text-text antialiased">
    <DemoBanner />
    <AnnouncementBar />
    <StoreHeader />
    <main id="contenido" class="mx-auto max-w-[1480px] px-3 pt-3 sm:px-5">
      <slot v-if="isHome" />
      <div v-else class="cb-panel min-h-[60vh] px-4 pb-14 pt-24 sm:px-8 lg:px-12"><slot /></div>
    </main>
    <StoreFooter />
    <WhatsAppButton />
  </div>
</template>
