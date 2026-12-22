<script setup lang="ts">
import { computed, defineProps } from 'vue'
import { useHead, useRoute } from '#imports'
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const code = computed(() => props.error.statusCode)
const title = computed(() => (code.value === 404 ? 'Página no encontrada' : code.value === 403 ? 'Acceso restringido' : 'Algo salió mal'))
useHead({ title: title.value, meta: [{ name: 'robots', content: 'noindex' }] })
const home = computed(() => (useRoute().path.startsWith('/admin') ? '/admin' : '/'))
</script>

<template>
  <main id="contenido" class="grid min-h-screen place-items-center bg-slate-50 p-6 font-admin text-slate-900">
    <div class="max-w-md text-center" :data-testid="`error-page-${code}`">
      <p class="font-mono text-sm text-slate-500">Error {{ code }}</p>
      <h1 class="mt-2 text-3xl font-semibold">{{ title }}</h1>
      <p class="mt-3 text-slate-600">{{ error.statusMessage || error.message }}</p>
      <div class="mt-6 flex justify-center gap-3">
        <button class="min-h-11 rounded-md bg-sky-700 px-4 text-sm font-medium text-white hover:bg-sky-800" data-testid="error-home" @click="clearError({ redirect: home })">Volver al inicio</button>
        <button v-if="code === 403" class="min-h-11 rounded-md border border-slate-300 px-4 text-sm" @click="clearError({ redirect: '/inicio-sesion' })">Cambiar de persona demo</button>
      </div>
    </div>
  </main>
</template>
