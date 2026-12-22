<script setup lang="ts">
import { ref, watch } from 'vue'
import { navigateTo, useHead, useRoute } from '#imports'
import { useSessionGuard, useStoreContext } from '~/composables/useCommerce'
import { Menu, LogOut } from 'lucide-vue-next'
import { useSessionStore } from '~/stores/session'
const session = useSessionStore()
useSessionGuard()
const { config, profileLabel } = useStoreContext()
const mobileNav = ref(false)
const route = useRoute()
watch(() => route.path, () => { mobileNav.value = false })
const adminVars = '--b-bg:#F8FAFC;--b-surface:#FFFFFF;--b-surface-subtle:#F1F5F9;--b-text:#0F172A;--b-muted:#5B6B80;--b-border:#E2E8F0;--b-primary:#0369A1;--b-primary-hover:#075985;--b-on-primary:#FFFFFF;--b-accent:#0284C7;--b-success:#166534;--b-warning:#92400E;--b-danger:#B91C1C;--b-focus:#0284C7;--b-radius:6px;--b-radius-pill:6px;--b-font-heading:"IBM Plex Sans",system-ui,sans-serif;--b-font-body:"IBM Plex Sans",system-ui,sans-serif'
useHead({ link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap' }] })
function logout() { session.logout(); navigateTo('/inicio-sesion') }
</script>

<template>
  <div class="min-h-screen bg-bg font-admin text-text antialiased" :style="adminVars">
    <DemoBanner />
    <div class="flex">
      <aside class="sticky top-9 hidden h-[calc(100vh-2.25rem)] w-64 shrink-0 overflow-y-auto bg-slate-900 lg:block"><AdminSidebar /></aside>
      <div class="min-w-0 flex-1">
        <header class="flex h-14 items-center gap-3 border-b border-line bg-surface px-4 lg:px-8">
          <button type="button" class="grid size-10 place-items-center rounded-md hover:bg-subtle lg:hidden" aria-label="Abrir navegación" data-testid="admin-mobile-nav" @click="mobileNav = true"><Menu class="size-5" aria-hidden="true" /></button>
          <p class="text-sm text-muted"><span class="font-semibold text-text">{{ config.name }}</span> · {{ profileLabel }}</p>
          <div class="ml-auto flex items-center gap-3 text-sm">
            <span class="hidden text-muted sm:inline" data-testid="admin-session-name">{{ session.session?.name }}</span>
            <button type="button" class="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-line px-3 hover:bg-subtle" data-testid="admin-logout" @click="logout"><LogOut class="size-4" aria-hidden="true" />Salir</button>
          </div>
        </header>
        <main id="contenido" class="mx-auto max-w-[1280px] px-4 py-8 lg:px-8"><slot /></main>
      </div>
    </div>
    <AppDialog v-model:open="mobileNav" title="Navegación" side="right"><div class="-m-5 bg-slate-900"><AdminSidebar /></div></AppDialog>
  </div>
</template>
