<script setup lang="ts">
import { useToast } from '#imports'
const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
    <TransitionGroup enter-from-class="translate-y-2 opacity-0" enter-active-class="transition duration-200" leave-to-class="opacity-0" leave-active-class="transition duration-150">
      <div v-for="t in toasts" :key="t.id" :class="['pointer-events-auto flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg', t.tone === 'error' ? 'border-red-300 bg-red-50 text-red-900' : t.tone === 'success' ? 'border-green-300 bg-green-50 text-green-900' : t.tone === 'warning' ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-slate-300 bg-white text-slate-900']" role="status" data-testid="toast">
        <span>{{ t.message }}</span>
        <button type="button" class="text-xs underline" @click="dismiss(t.id)">Cerrar</button>
      </div>
    </TransitionGroup>
  </div>
</template>
