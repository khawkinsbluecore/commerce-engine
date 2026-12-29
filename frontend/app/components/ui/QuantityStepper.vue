<script setup lang="ts">
import { defineModel, defineProps, withDefaults } from 'vue'
import { Minus, Plus } from 'lucide-vue-next'
const model = defineModel<number>({ required: true })
const props = withDefaults(defineProps<{ min?: number; max?: number; label?: string; testid?: string }>(), { min: 1, max: 20, label: 'Cantidad' })
const set = (n: number) => { if (Number.isInteger(n)) model.value = Math.min(props.max, Math.max(props.min, n)) }
</script>

<template>
  <div class="inline-flex items-center rounded-pill border border-line bg-surface" role="group" :aria-label="label">
    <button type="button" class="grid size-11 place-items-center rounded-pill hover:bg-subtle disabled:opacity-40" :disabled="model <= min" aria-label="Disminuir cantidad" :data-testid="testid && `${testid}-dec`" @click="set(model - 1)"><Minus class="size-4" aria-hidden="true" /></button>
    <input :value="model" inputmode="numeric" class="w-10 bg-transparent text-center text-sm font-semibold text-text" :aria-label="label" :data-testid="testid" @change="set(Number(($event.target as HTMLInputElement).value))">
    <button type="button" class="grid size-11 place-items-center rounded-pill hover:bg-subtle disabled:opacity-40" :disabled="model >= max" aria-label="Aumentar cantidad" :data-testid="testid && `${testid}-inc`" @click="set(model + 1)"><Plus class="size-4" aria-hidden="true" /></button>
  </div>
</template>
