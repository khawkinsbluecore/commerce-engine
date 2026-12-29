<script setup lang="ts" generic="T">
import { defineProps } from 'vue'
defineProps<{ columns: { key: string; label: string; class?: string }[]; rows: T[]; rowKey: (row: T) => string; caption: string; loading?: boolean; emptyText?: string; testid?: string }>()
</script>

<template>
  <div class="overflow-x-auto rounded-[20px] border border-line bg-surface" role="region" :aria-label="caption" tabindex="0" :data-testid="testid">
    <table class="w-full min-w-[640px] border-collapse text-sm" :aria-busy="loading || undefined">
      <caption class="sr-only">{{ caption }}</caption>
      <thead class="bg-subtle">
        <tr>
          <th v-for="c in columns" :key="c.key" scope="col" :class="['px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted', c.class]">{{ c.label }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-if="loading">
          <tr v-for="i in 4" :key="i" class="border-t border-line"><td :colspan="columns.length" class="px-4 py-3"><div class="h-4 animate-pulse rounded bg-subtle" /></td></tr>
        </template>
        <tr v-else-if="!rows.length"><td :colspan="columns.length" class="px-4 py-10 text-center text-muted">{{ emptyText ?? 'Sin resultados' }}</td></tr>
        <tr v-for="row in rows" v-else :key="rowKey(row)" class="border-t border-line transition-colors hover:bg-subtle/60">
          <td v-for="c in columns" :key="c.key" :class="['px-4 py-2.5 align-middle text-text', c.class]"><slot :name="`cell-${c.key}`" :row="row">{{ (row as Record<string, unknown>)[c.key] }}</slot></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
