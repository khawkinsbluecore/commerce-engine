<script setup lang="ts">
import { resolveComponent } from '#imports'
import { defineProps } from 'vue'
defineProps<{ label: string; value: string | number; hint?: string; to?: string; testid?: string }>()
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <component :is="to ? NuxtLink : 'div'" :to="to" class="block rounded-[20px] border border-line bg-subtle p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/50" :data-testid="testid">
    <p class="text-xs font-semibold uppercase tracking-wider text-muted">{{ label }}</p>
    <p class="mt-2 text-3xl font-bold tracking-[-0.04em] text-text">{{ value }}</p>
    <p v-if="hint" class="mt-1 text-xs text-muted">{{ hint }}</p>
  </component>
</template>
