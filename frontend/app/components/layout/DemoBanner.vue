<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useStoreContext, watch } from '#imports'
import { FlaskConical, Store, LayoutDashboard } from 'lucide-vue-next'
import type { DemoStoreId } from '~/core/config/store-config'
const { config, profileLabel, switchStore, storeId } = useStoreContext()
const panelOpen = ref(false)
const selected = ref<string>(storeId)
watch(selected, v => { if (v !== storeId) switchStore(v as DemoStoreId) })
const el = ref<HTMLElement | null>(null)
let ro: ResizeObserver | undefined
onMounted(() => { if (!el.value) return; ro = new ResizeObserver(([e]) => { if (e) globalThis.document.documentElement.style.setProperty('--demo-h', `${Math.round(e.target.getBoundingClientRect().height)}px`) }); ro.observe(el.value) })
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div ref="el" class="no-print sticky top-0 z-[60] border-b border-amber-300 bg-amber-100 font-admin text-amber-950" data-testid="demo-persistent-banner">
    <div class="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1 text-xs sm:gap-x-4 sm:px-4 sm:py-1.5">
      <p class="font-semibold"><span class="rounded bg-amber-900 px-1.5 py-0.5 text-[10px] tracking-wider text-amber-50">DEMO</span> Datos ficticios<span class="hidden sm:inline"> · Pagos Yappy, correos y sesiones simulados · No ingreses datos reales</span></p>
      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <label class="sr-only" for="demo-store">Tienda demo</label>
        <select id="demo-store" v-model="selected" class="min-h-8 max-w-[132px] rounded border border-amber-400 bg-amber-50 px-1 text-xs sm:max-w-none sm:px-2" data-testid="demo-store-switcher">
          <option value="studio-demo-cafe">Studio Demo Café · Commerce</option>
          <option value="atelier-demo-home">Atelier Demo Home · E-commerce</option>
        </select>
        <span class="hidden md:inline">{{ config.name }} · {{ profileLabel }}</span>
        <NuxtLink to="/" class="inline-flex min-h-8 items-center gap-1 rounded px-2 hover:bg-amber-200" data-testid="demo-go-store" aria-label="Tienda"><Store class="size-3.5" aria-hidden="true" /><span class="hidden sm:inline">Tienda</span></NuxtLink>
        <NuxtLink to="/admin" class="inline-flex min-h-8 items-center gap-1 rounded px-2 hover:bg-amber-200" data-testid="demo-go-admin" aria-label="Backoffice"><LayoutDashboard class="size-3.5" aria-hidden="true" /><span class="hidden sm:inline">Backoffice</span></NuxtLink>
        <button type="button" class="inline-flex min-h-8 items-center gap-1 rounded bg-amber-900 px-2 font-semibold text-amber-50 hover:bg-amber-800" data-testid="demo-open-scenarios" @click="panelOpen = true"><FlaskConical class="size-3.5" aria-hidden="true" /><span class="hidden sm:inline">Escenarios</span><span class="sr-only sm:hidden">Escenarios</span></button>
      </div>
    </div>
    <ClientOnly><DemoPanel v-model:open="panelOpen" /></ClientOnly>
  </div>
</template>
