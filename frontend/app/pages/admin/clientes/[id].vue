<script setup lang="ts">
import { definePageMeta, ref, useAppError, useCommerce, usePermissions, useResource, useRoute, useSeoMeta, useToast, watch } from '#imports'
import { formatMoney } from '~/core/utils/money'
import { formatDate } from '~/core/utils/format'
import { ORDER_STATUS_LABELS } from '~/features/orders/domain/order'
import { PRIVACY_STATUS_LABELS, PRIVACY_TYPE_LABELS } from '~/features/customers/domain/customer'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Cliente' })
const id = String(useRoute().params.id)
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const res = useResource(() => services.admin.customers.get(id))
const notes = ref('')
watch(() => res.data.value, v => { if (v) notes.value = v.customer.notes })
async function save() { try { await services.admin.customers.saveNote(id, notes.value); toast.push('Nota guardada', 'success') } catch (e) { report(e) } }
</script>

<template>
  <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
    <div v-if="res.data.value" class="space-y-6" data-testid="customer-detail">
      <PageHeader :title="res.data.value.customer.name" :description="`${res.data.value.customer.email} · ${res.data.value.customer.phone ?? 'sin teléfono'} · ${res.data.value.customer.hasAccount ? 'Cuenta demo' : 'Invitado (sin fusión por email)'}`"><AppButton variant="secondary" to="/admin/clientes">Volver</AppButton></PageHeader>
      <section class="rounded-[20px] border border-line bg-surface p-5"><h2 class="mb-3 font-semibold">Pedidos</h2><ul class="text-sm"><li v-for="o in res.data.value.orders" :key="o.id" class="flex gap-3 py-1"><NuxtLink :to="`/admin/pedidos/${o.id}`" class="font-mono text-primary underline">{{ o.orderNumber }}</NuxtLink>{{ ORDER_STATUS_LABELS[o.status] }} · {{ formatMoney(o.totalMinor) }} · {{ formatDate(o.createdAt) }}</li></ul></section>
      <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Preferencias y privacidad</h2><p>Marketing: {{ res.data.value.customer.preferences.marketingEmail ? 'Sí' : 'No' }}</p><p v-for="r in res.data.value.privacy" :key="r.id">{{ PRIVACY_TYPE_LABELS[r.type] }} · {{ PRIVACY_STATUS_LABELS[r.status] }} <NuxtLink to="/admin/seguridad/privacidad" class="text-primary underline">gestionar</NuxtLink></p></section>
      <form v-if="can('orders.fulfill')" class="rounded-[20px] border border-line bg-surface p-5" @submit.prevent="save"><TextField v-model="notes" label="Nota operativa (sin datos sensibles)" multiline :maxlength="500" /><AppButton type="submit" variant="secondary" class="mt-3">Guardar nota</AppButton></form>
    </div>
  </AsyncView>
</template>
