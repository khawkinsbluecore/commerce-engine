<script setup lang="ts">
import { computed } from '#imports'
import { defineProps, withDefaults } from 'vue'
import { Loader2 } from 'lucide-vue-next'
const props = withDefaults(defineProps<{ variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; loading?: boolean; disabled?: boolean; type?: 'button' | 'submit'; to?: string; block?: boolean }>(), { variant: 'primary', size: 'md', type: 'button' })
const cls = computed(() => [
  'inline-flex items-center justify-center gap-2 font-semibold rounded-pill transition-[background-color,color,border-color,transform,filter,box-shadow] duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed select-none',
  props.size === 'sm' ? 'min-h-9 px-3 text-sm' : props.size === 'lg' ? 'min-h-12 px-6 text-base' : 'min-h-11 px-4 text-sm',
  props.block ? 'w-full' : '',
  props.variant === 'primary' ? 'bg-brand-gradient text-on-primary shadow-[0_8px_20px_-10px_var(--b-primary)] hover:brightness-125 hover:shadow-[0_10px_24px_-8px_var(--b-accent)]' :
    props.variant === 'secondary' ? 'border border-text/15 bg-surface text-text hover:border-text/40 hover:bg-subtle' :
      props.variant === 'danger' ? 'bg-danger text-white hover:opacity-90' : 'text-text hover:bg-subtle',
])
</script>

<template>
  <NuxtLink v-if="to && !disabled" :to="to" :class="cls"><slot /></NuxtLink>
  <button v-else :type="type" :class="cls" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <Loader2 v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
    <slot />
  </button>
</template>
