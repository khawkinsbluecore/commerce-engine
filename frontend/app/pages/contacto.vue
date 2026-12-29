<script setup lang="ts">
import { computed, useSeoMeta, useStoreContext } from '#imports'
const { config } = useStoreContext()
const m = computed(() => config.value.publicMerchant)
useSeoMeta({ title: 'Contacto y derechos', description: () => `Contacto de ${config.value.name}` })
</script>

<template>
  <div class="grid gap-10 py-12 md:grid-cols-2">
    <div>
      <h1 class="text-4xl font-bold text-text sm:text-6xl">Contacto</h1>
      <address class="mt-6 space-y-1 not-italic text-muted" data-testid="contact-merchant">
        <p class="font-medium text-text">{{ m.legalName }}</p><p>{{ m.address }}</p><p>{{ m.email }} · {{ m.phone }}</p><p v-if="m.whatsapp">WhatsApp (demo): {{ m.whatsapp }}</p>
        <p class="pt-3 text-sm">Responsable de datos: {{ m.privacyContact }}</p>
      </address>
      <p class="mt-6 text-sm text-muted">Consulta nuestras políticas: <NuxtLink to="/legal/privacidad" class="underline">privacidad</NuxtLink>, <NuxtLink to="/legal/derechos" class="underline">derechos del titular</NuxtLink>.</p>
    </div>
    <section class="rounded-brand border border-line bg-surface p-6" aria-labelledby="rights">
      <h2 id="rights" class="font-heading text-2xl font-semibold">Ejercer mis derechos de datos</h2>
      <p class="mb-4 mt-1 text-sm text-muted">Disponible también para compras como invitado.</p>
      <PrivacyRequestForm channel="formulario_publico" />
    </section>
  </div>
</template>
