<script setup lang="ts">
import { useHead } from '#imports'
useHead({ titleTemplate: t => (t ? `${t} · Demo Cartref` : 'Cartref Commerce Engine (demo)') })
</script>

<template>
  <div>
    <a href="#contenido" class="skip-link">Saltar al contenido</a>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ToastHost />
  </div>
</template>
