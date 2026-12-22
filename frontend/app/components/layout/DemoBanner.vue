<script setup lang="ts">
import { FlaskConical, Store, LayoutDashboard } from 'lucide-vue-next'
import type { DemoStoreId } from '~/core/config/store-config'
const { config, profileLabel, switchStore, storeId } = useStoreContext()
const panelOpen = ref(false)
const selected = ref<string>(storeId)
watch(selected, v => { if (v !== storeId) switchStore(v as DemoStoreId) })
</script>

<template>
  <div class="no-print sticky top-0 z-[60] border-b border-amber-300 bg-amber-100 font-admin text-amber-950" data-testid="demo-persistent-banner">
    <div class="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-1.5 text-xs">
      <p class="font-semibold"><span class="rounded bg-amber-900 px-1.5 py-0.5 text-[10px] tracking-wider text-amber-50">DEMO</span> Datos ficticios · Pagos Yappy, correos y sesiones simulados · No ingreses datos reales</p>
      <div class="ml-auto flex flex-wrap items-center gap-2">
        <label class="sr-only" for="demo-store">Tienda demo</label>
        <select id="demo-store" v-model="selected" class="min-h-8 rounded border border-amber-400 bg-amber-50 px-2 text-xs" data-testid="demo-store-switcher">
          <option value="studio-demo-cafe">Studio Demo Café · Commerce</option>
          <option value="atelier-demo-home">Atelier Demo Home · E-commerce</option>
        </select>
        <span class="hidden md:inline">{{ config.name }} · {{ profileLabel }}</span>
        <NuxtLink to="/" class="inline-flex min-h-8 items-center gap-1 rounded px-2 hover:bg-amber-200" data-testid="demo-go-store"><Store class="size-3.5" aria-hidden="true" />Tienda</NuxtLink>
        <NuxtLink to="/admin" class="inline-flex min-h-8 items-center gap-1 rounded px-2 hover:bg-amber-200" data-testid="demo-go-admin"><LayoutDashboard class="size-3.5" aria-hidden="true" />Backoffice</NuxtLink>
        <button type="button" class="inline-flex min-h-8 items-center gap-1 rounded bg-amber-900 px-2 font-semibold text-amber-50 hover:bg-amber-800" data-testid="demo-open-scenarios" @click="panelOpen = true"><FlaskConical class="size-3.5" aria-hidden="true" />Escenarios</button>
      </div>
    </div>
    <ClientOnly><DemoPanel v-model:open="panelOpen" /></ClientOnly>
  </div>
</template>
