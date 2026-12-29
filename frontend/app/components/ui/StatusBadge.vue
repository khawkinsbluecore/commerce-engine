<script setup lang="ts">
import { computed } from '#imports'
import { defineProps } from 'vue'
import { CheckCircle2, AlertTriangle, XCircle, Circle, Clock } from 'lucide-vue-next'
type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info'
const props = defineProps<{ tone: Tone; label: string; testid?: string }>()
const icons = { success: CheckCircle2, warning: AlertTriangle, danger: XCircle, neutral: Circle, info: Clock }
const cls: Record<Tone, string> = {
  success: 'bg-green-50 text-green-800 border-green-300', warning: 'bg-amber-50 text-amber-900 border-amber-300',
  danger: 'bg-red-50 text-red-800 border-red-300', neutral: 'bg-slate-100 text-slate-700 border-slate-300', info: 'bg-sky-50 text-sky-900 border-sky-300',
}
const Icon = computed(() => icons[props.tone])
</script>

<template>
  <span :class="['inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium', cls[tone]]" :data-testid="testid">
    <component :is="Icon" class="size-3.5" aria-hidden="true" />{{ label }}
  </span>
</template>
