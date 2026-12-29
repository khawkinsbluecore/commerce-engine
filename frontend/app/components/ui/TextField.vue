<script setup lang="ts">
import { computed, useId } from '#imports'
import { defineModel, defineProps } from 'vue'
const model = defineModel<string>({ default: '' })
const props = defineProps<{ label: string; error?: string; hint?: string; type?: string; required?: boolean; autocomplete?: string; inputmode?: 'text' | 'decimal' | 'numeric' | 'email' | 'tel' | 'search'; placeholder?: string; multiline?: boolean; rows?: number; maxlength?: number; disabled?: boolean; testid?: string }>()
const id = useId()
const describedBy = computed(() => [props.hint ? `${id}-hint` : '', props.error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined)
const inputCls = 'w-full rounded-brand border border-line bg-surface px-3 text-text placeholder:text-muted/70 transition-[border-color] focus:border-primary aria-[invalid=true]:border-danger disabled:opacity-60'
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-text">{{ label }}<span v-if="required" class="text-danger" aria-hidden="true"> *</span></label>
    <textarea v-if="multiline" :id="id" v-model="model" :rows="rows ?? 4" :class="[inputCls, 'py-2']" :aria-invalid="!!error" :aria-describedby="describedBy" :required="required" :maxlength="maxlength" :placeholder="placeholder" :disabled="disabled" :data-testid="testid" />
    <input v-else :id="id" v-model="model" :type="type ?? 'text'" :class="[inputCls, 'min-h-11']" :aria-invalid="!!error" :aria-describedby="describedBy" :required="required" :autocomplete="autocomplete" :inputmode="inputmode" :placeholder="placeholder" :maxlength="maxlength" :disabled="disabled" :data-testid="testid">
    <p v-if="hint" :id="`${id}-hint`" class="text-xs text-muted">{{ hint }}</p>
    <p v-if="error" :id="`${id}-err`" class="text-xs font-medium text-danger" role="alert">{{ error }}</p>
  </div>
</template>
