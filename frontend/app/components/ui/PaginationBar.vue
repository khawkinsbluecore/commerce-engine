<script setup lang="ts">
import { computed } from '#imports'
import { defineModel, defineProps } from 'vue'
const page = defineModel<number>({ required: true })
const props = defineProps<{ total: number; pageSize: number }>()
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
</script>

<template>
  <nav v-if="pages > 1" class="mt-4 flex items-center justify-between gap-3 text-sm text-muted" aria-label="Paginación">
    <span>Página {{ page }} de {{ pages }} · {{ total }} resultados</span>
    <div class="flex gap-2">
      <AppButton variant="secondary" size="sm" :disabled="page <= 1" data-testid="pagination-prev" @click="page--">Anterior</AppButton>
      <AppButton variant="secondary" size="sm" :disabled="page >= pages" data-testid="pagination-next" @click="page++">Siguiente</AppButton>
    </div>
  </nav>
</template>
