<script setup lang="ts">
import { useId } from '#imports'
import { defineModel, defineProps } from 'vue'
const model = defineModel<string>({ default: '' })
defineProps<{ label: string; options: { value: string; label: string }[]; error?: string; required?: boolean; placeholder?: string; testid?: string; hideLabel?: boolean }>()
const id = useId()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" :class="hideLabel ? 'sr-only' : 'text-sm font-medium text-text'">{{ label }}<span v-if="required" class="text-danger" aria-hidden="true"> *</span></label>
    <select :id="id" v-model="model" class="min-h-11 w-full rounded-brand border border-line bg-surface px-3 text-sm text-text focus:border-primary" :aria-invalid="!!error" :aria-describedby="error ? `${id}-err` : undefined" :data-testid="testid">
      <option v-if="placeholder" value="">{{ placeholder }}</option>
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <p v-if="error" :id="`${id}-err`" class="text-xs font-medium text-danger" role="alert">{{ error }}</p>
  </div>
</template>
