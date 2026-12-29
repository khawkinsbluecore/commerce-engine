<script setup lang="ts">
import { computed } from '#imports'
import { defineEmits, defineProps } from 'vue'
import { PackageOpen, RefreshCw, ShieldOff } from 'lucide-vue-next'
const props = defineProps<{ kind?: 'empty' | 'error' | 'forbidden'; title: string; text?: string; actionLabel?: string; actionTo?: string; testid?: string }>()
const emit = defineEmits<{ retry: [] }>()
const Icon = computed(() => (props.kind === 'error' ? RefreshCw : props.kind === 'forbidden' ? ShieldOff : PackageOpen))
</script>

<template>
  <div class="flex flex-col items-center gap-3 rounded-brand border border-dashed border-line px-6 py-12 text-center" :role="kind === 'error' ? 'alert' : undefined" :data-testid="testid">
    <component :is="Icon" class="size-8 text-muted" aria-hidden="true" />
    <p class="font-heading text-lg font-semibold text-text">{{ title }}</p>
    <p v-if="text" class="max-w-md text-sm text-muted">{{ text }}</p>
    <AppButton v-if="kind === 'error'" variant="secondary" size="sm" data-testid="state-retry" @click="emit('retry')">Reintentar</AppButton>
    <AppButton v-else-if="actionLabel && actionTo" :to="actionTo" size="sm">{{ actionLabel }}</AppButton>
  </div>
</template>
