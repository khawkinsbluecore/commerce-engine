<script setup lang="ts">
defineProps<{ label: string; value: string | number; hint?: string; to?: string; testid?: string }>()
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <component :is="to ? NuxtLink : 'div'" :to="to" class="block rounded-lg border border-line bg-surface p-5 transition-[border-color] hover:border-primary/40" :data-testid="testid">
    <p class="text-xs font-semibold uppercase tracking-wider text-muted">{{ label }}</p>
    <p class="mt-2 font-mono text-2xl font-semibold text-text">{{ value }}</p>
    <p v-if="hint" class="mt-1 text-xs text-muted">{{ hint }}</p>
  </component>
</template>
