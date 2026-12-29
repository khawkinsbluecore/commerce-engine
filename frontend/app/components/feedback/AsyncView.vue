<script setup lang="ts">
import { computed, useAppError } from '#imports'
import { defineEmits, defineProps } from 'vue'
const props = defineProps<{ pending: boolean; error: unknown; empty?: boolean; emptyTitle?: string; emptyText?: string }>()
const emit = defineEmits<{ retry: [] }>()
const { describe } = useAppError()
const err = computed(() => (props.error ? describe(props.error) : null))
</script>

<template>
  <div v-if="pending && !error" class="space-y-3" aria-busy="true" aria-live="polite" data-testid="loading-skeleton">
    <span class="sr-only">Cargando…</span>
    <div v-for="i in 3" :key="i" class="h-16 animate-pulse rounded-brand bg-subtle" />
  </div>
  <StateBlock v-else-if="err" :kind="err.code === 'FORBIDDEN' ? 'forbidden' : 'error'" :title="err.code === 'FORBIDDEN' ? 'Acceso restringido' : 'No pudimos cargar la información'" :text="`${err.message} (ref. ${err.correlationId})`" testid="error-state" @retry="emit('retry')" />
  <StateBlock v-else-if="empty" :title="emptyTitle ?? 'Aún no hay datos'" :text="emptyText" testid="empty-state" />
  <slot v-else />
</template>
