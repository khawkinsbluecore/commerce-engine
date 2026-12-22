<script setup lang="ts">
import { navigateTo } from '#imports'
import { useSessionGuard } from '~/composables/useCommerce'
import { useSessionStore } from '~/stores/session'
const session = useSessionStore()
useSessionGuard()
const links = [{ to: '/cuenta', label: 'Resumen' }, { to: '/cuenta/perfil', label: 'Perfil y direcciones' }, { to: '/cuenta/privacidad', label: 'Privacidad y derechos' }]
function logout() { session.logout(); navigateTo('/') }
</script>

<template>
  <NuxtLayout name="default">
    <div class="grid gap-8 py-10 md:grid-cols-[220px_1fr]">
      <nav aria-label="Mi cuenta" class="flex flex-row flex-wrap gap-1 md:flex-col" data-testid="account-nav">
        <p class="mb-2 hidden text-xs font-semibold uppercase tracking-wider text-muted md:block">{{ session.session?.name }}</p>
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="rounded-brand px-3 py-2.5 text-sm hover:bg-subtle" exact-active-class="bg-subtle font-semibold">{{ l.label }}</NuxtLink>
        <button type="button" class="rounded-brand px-3 py-2.5 text-left text-sm text-danger hover:bg-subtle" data-testid="account-logout" @click="logout">Cerrar sesión</button>
      </nav>
      <div><slot /></div>
    </div>
  </NuxtLayout>
</template>
