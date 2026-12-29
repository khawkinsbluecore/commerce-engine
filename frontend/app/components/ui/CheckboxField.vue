<script setup lang="ts">
import { useId } from '#imports'
import { defineModel, defineProps } from 'vue'
const model = defineModel<boolean>({ default: false })
defineProps<{ label: string; description?: string; error?: string; testid?: string }>()
const id = useId()
</script>

<template>
  <div>
    <div class="flex items-start gap-3">
      <input :id="id" v-model="model" type="checkbox" class="mt-0.5 size-5 shrink-0 accent-[var(--b-primary)]" :aria-invalid="!!error" :aria-describedby="error ? `${id}-err` : undefined" :data-testid="testid">
      <label :for="id" class="text-sm text-text">{{ label }}<span v-if="description" class="block text-xs text-muted">{{ description }}</span><slot /></label>
    </div>
    <p v-if="error" :id="`${id}-err`" class="mt-1 text-xs font-medium text-danger" role="alert">{{ error }}</p>
  </div>
</template>
