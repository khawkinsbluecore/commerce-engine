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
const adminVars = '--b-bg:#EEEEF1;--b-surface:#FFFFFF;--b-surface-subtle:#F5F5F7;--b-text:#16161D;--b-muted:#5D5D6B;--b-border:#E4E4EA;--b-primary:#1F2133;--b-primary-hover:#14152A;--b-on-primary:#FFFFFF;--b-accent:#6D3FE0;--b-success:#166534;--b-warning:#92400E;--b-danger:#B91C1C;--b-focus:#6D3FE0;--b-radius:14px;--b-radius-pill:9999px;--b-font-heading:"DM Sans",system-ui,sans-serif;--b-font-body:"DM Sans",system-ui,sans-serif'
useHead({ link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500;600&display=swap' }] })
function logout() { session.logout(); navigateTo('/inicio-sesion') }
</script>

<template>
  <div class="min-h-screen bg-bg font-admin text-text antialiased" :style="adminVars">
    <DemoBanner />
    <div class="flex">
      <aside class="sticky top-[var(--demo-h,36px)] hidden h-[calc(100vh-var(--demo-h,36px))] w-72 shrink-0 p-3 lg:block"><div class="no-scrollbar h-full overflow-y-auto rounded-[24px] bg-surface shadow-[0_10px_30px_-20px_rgba(0,0,0,.35)]"><AdminSidebar /></div></aside>
      <div class="min-w-0 flex-1">
        <header class="glass sticky top-[calc(var(--demo-h,36px)+12px)] z-30 mx-3 mt-3 flex h-14 items-center gap-3 rounded-full border border-white/70 px-4 shadow-[0_10px_28px_-16px_rgba(0,0,0,.35)] lg:ml-0 lg:px-6">
          <button type="button" class="grid size-10 place-items-center rounded-full hover:bg-subtle lg:hidden" aria-label="Abrir navegación" data-testid="admin-mobile-nav" @click="mobileNav = true"><Menu class="size-5" aria-hidden="true" /></button>
          <p class="text-sm text-muted"><span class="font-semibold text-text">{{ config.name }}</span> · {{ profileLabel }}</p>
          <div class="ml-auto flex items-center gap-3 text-sm">
            <span class="hidden text-muted sm:inline" data-testid="admin-session-name">{{ session.session?.name }}</span>
            <button type="button" class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-4 font-semibold hover:bg-subtle" data-testid="admin-logout" @click="logout"><LogOut class="size-4" aria-hidden="true" />Salir</button>
          </div>
        </header>
        <main id="contenido" class="mx-auto max-w-[1320px] px-3 py-6 lg:pl-0 lg:pr-3"><div class="rounded-[24px] bg-surface p-4 sm:p-6 lg:p-8"><slot /></div></main>
      </div>
    </div>
    <AppDialog v-model:open="mobileNav" title="Navegación" side="right"><div class="-m-5"><AdminSidebar /></div></AppDialog>
  </div>
</template>
