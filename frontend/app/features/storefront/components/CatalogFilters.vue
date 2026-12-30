<script setup lang="ts">
import { computed, ref, useCapabilities } from '#imports'
import { defineEmits, defineProps } from 'vue'
const props = defineProps<{ q: { categoryId: string; collectionId: string; sort: string; min: string; max: string; inStock: boolean }; categories?: { id: string; name: string }[]; collections?: { id: string; name: string }[] }>()
const emit = defineEmits<{ set: [patch: Record<string, string | undefined>] }>()
const { has } = useCapabilities()
const open = ref(false)
const active = computed(() => [props.q.categoryId, props.q.collectionId, props.q.sort, props.q.min, props.q.max, props.q.inStock].filter(Boolean).length)
const set = (patch: Record<string, string | undefined>) => emit('set', { ...patch, pagina: undefined })
</script>

<template>
  <div class="space-y-5">
    <button type="button" class="flex min-h-11 w-full items-center justify-between rounded-brand border border-line bg-surface px-4 text-sm font-medium lg:hidden" :aria-expanded="open" aria-controls="catalog-filters" data-testid="catalog-filters-toggle" @click="open = !open">Filtros y orden{{ active ? ` (${active})` : '' }}<span aria-hidden="true">{{ open ? '−' : '+' }}</span></button>
    <div id="catalog-filters" :class="['space-y-5', open ? '' : 'hidden lg:block']">
      <SelectField v-if="categories" :model-value="q.categoryId" label="Categoría" placeholder="Todas" :options="categories.map(c => ({ value: c.id, label: c.name }))" testid="catalog-filter-category" @update:model-value="v => set({ categoria: v || undefined })" />
      <SelectField v-if="collections" :model-value="q.collectionId" label="Colección" placeholder="Todas" :options="collections.map(c => ({ value: c.id, label: c.name }))" testid="catalog-filter-collection" @update:model-value="v => set({ coleccion: v || undefined })" />
      <SelectField :model-value="q.sort" label="Ordenar" placeholder="Destacados" :options="[{ value: 'price_asc', label: 'Precio: menor a mayor' }, { value: 'price_desc', label: 'Precio: mayor a menor' }, { value: 'name', label: 'Nombre A–Z' }]" testid="catalog-sort-select" @update:model-value="v => set({ orden: v || undefined })" />
      <fieldset v-if="has('catalog.advancedFilters')" class="space-y-3 border-t border-line pt-4" data-testid="catalog-advanced-filters">
        <legend class="text-sm font-semibold">Filtros combinados</legend>
        <div class="grid grid-cols-2 gap-2">
          <TextField :model-value="q.min" label="Precio mín. ($)" inputmode="decimal" testid="catalog-filter-min" @update:model-value="v => set({ min: v || undefined })" />
          <TextField :model-value="q.max" label="Precio máx. ($)" inputmode="decimal" testid="catalog-filter-max" @update:model-value="v => set({ max: v || undefined })" />
        </div>
        <CheckboxField :model-value="q.inStock" label="Solo disponibles" testid="catalog-filter-instock" @update:model-value="v => set({ disponible: v ? '1' : undefined })" />
      </fieldset>
      <button v-if="active" type="button" class="text-sm font-semibold text-text underline underline-offset-4" data-testid="catalog-filters-clear" @click="set({ categoria: undefined, coleccion: undefined, orden: undefined, min: undefined, max: undefined, disponible: undefined })">Limpiar filtros</button>
    </div>
  </div>
</template>
