<script setup lang="ts">
import { definePageMeta, useCommerce, useResource, useSeoMeta } from '#imports'
import { formatDateTime } from '~/core/utils/format'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Contenido' })
const { services } = useCommerce()
const res = useResource(() => services.admin.pages.list())
</script>

<template>
  <div>
    <PageHeader title="Contenido" description="Páginas con secciones tipadas. El borrador no es visible hasta publicar." />
    <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Páginas" :columns="[{ key: 't', label: 'Página' }, { key: 'k', label: 'Tipo' }, { key: 's', label: 'Estado' }, { key: 'd', label: 'Publicada' }]" :rows="res.data.value ?? []" :row-key="r => r.id" testid="pages-table">
        <template #cell-t="{ row }"><NuxtLink :to="`/admin/contenido/${row.id}`" class="text-primary hover:underline" :data-testid="`page-edit-${row.slug}`">{{ row.published.title }}</NuxtLink></template>
        <template #cell-k="{ row }">{{ row.kind === 'home' ? 'Portada' : row.kind === 'legal' ? 'Legal' : 'Informativa' }}</template>
        <template #cell-s="{ row }"><StatusBadge :tone="row.hasUnpublishedChanges ? 'warning' : 'success'" :label="row.hasUnpublishedChanges ? 'Borrador con cambios' : 'Publicada'" /></template>
        <template #cell-d="{ row }">{{ formatDateTime(row.publishedAt) }}</template>
      </DataTable>
    </AsyncView>
  </div>
</template>
