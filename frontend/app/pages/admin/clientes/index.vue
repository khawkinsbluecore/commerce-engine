<script setup lang="ts">
import { definePageMeta, ref, useCommerce, useResource, useSeoMeta } from '#imports'
import { formatDate } from '~/core/utils/format'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Clientes' })
const { services } = useCommerce()
const search = ref('')
const page = ref(1)
const res = useResource(() => services.admin.customers.list({ search: search.value, page: page.value }), [search, page])
</script>

<template>
  <div>
    <PageHeader title="Clientes" description="Registro mínimo por pedido. Los contactos se muestran enmascarados." />
    <TextField v-model="search" label="Buscar por nombre" type="search" class="mb-4 max-w-md" testid="customers-search" />
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <DataTable caption="Clientes" :columns="[{ key: 'n', label: 'Nombre' }, { key: 'e', label: 'Contacto' }, { key: 'k', label: 'Tipo' }, { key: 'o', label: 'Pedidos' }, { key: 'l', label: 'Última compra' }]" :rows="res.data.value?.items ?? []" :row-key="r => r.id" testid="customers-table">
        <template #cell-n="{ row }"><NuxtLink :to="`/admin/clientes/${row.id}`" class="text-primary hover:underline">{{ row.name }}</NuxtLink></template>
        <template #cell-e="{ row }"><span class="font-mono text-xs" data-testid="masked-contact">{{ row.emailMasked }}</span></template>
        <template #cell-k="{ row }"><StatusBadge :tone="row.hasAccount ? 'info' : 'neutral'" :label="row.hasAccount ? 'Cuenta' : 'Invitado'" /></template>
        <template #cell-o="{ row }">{{ row.orderCount }}</template>
        <template #cell-l="{ row }">{{ row.lastOrderAt ? formatDate(row.lastOrderAt) : '—' }}</template>
      </DataTable>
      <PaginationBar v-if="res.data.value" v-model="page" :total="res.data.value.total" :page-size="res.data.value.pageSize" />
    </AsyncView>
  </div>
</template>
