<script setup lang="ts">
import { computed } from '#imports'
import { defineProps } from 'vue'
import { AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-vue-next'
const props = defineProps<{ tone?: 'info' | 'warning' | 'danger' | 'success'; title?: string; testid?: string }>()
const tone = computed(() => props.tone ?? 'info')
const map = { info: ['border-sky-300 bg-sky-50 text-sky-950', Info], warning: ['border-amber-300 bg-amber-50 text-amber-950', AlertTriangle], danger: ['border-red-300 bg-red-50 text-red-900', XCircle], success: ['border-green-300 bg-green-50 text-green-900', CheckCircle2] } as const
</script>

<template>
  <div :class="['flex gap-3 rounded-brand border p-3 text-sm', map[tone][0]]" :role="tone === 'danger' ? 'alert' : 'status'" :data-testid="testid">
    <component :is="map[tone][1]" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <div><p v-if="title" class="font-semibold">{{ title }}</p><slot /></div>
  </div>
</template>
