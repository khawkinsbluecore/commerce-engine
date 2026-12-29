<script setup lang="ts">
import { computed, definePageMeta, ref, showError, useAppError, useCommerce, usePermissions, useResource, useRoute, useSeoMeta, useToast, watch } from '#imports'
import { formatDateTime } from '~/core/utils/format'
import { ACTION_LABELS, allowedActions, cancellationBlockReason, FULFILLMENT_LABELS, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, type OrderAction } from '~/features/orders/domain/order'
import { fulfillmentTone, orderTone, paymentTone } from '~/core/utils/tones'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Detalle de pedido' })
const id = String(useRoute().params.id)
const { services } = useCommerce()
const { can } = usePermissions()
const { report, describe } = useAppError()
const toast = useToast()
const res = useResource(() => services.admin.orders.get(id))
const o = computed(() => res.data.value?.order)
const actions = computed(() => (o.value ? allowedActions(o.value) : []))
const busy = ref(false)
const cancelOpen = ref(false)
const reason = ref('')
const reasonErr = ref('')
const note = ref('')
const printPage = () => window.print()
async function run(action: OrderAction, r?: string) {
  busy.value = true
  try { await services.admin.orders.transition(id, action, r); toast.push(`${ACTION_LABELS[action]}: hecho`, 'success'); cancelOpen.value = false } catch (e) { const f = report(e); reasonErr.value = f.reason ?? '' } finally { busy.value = false }
}
const noting = ref(false)
async function addNote() { if (noting.value || !note.value.trim()) return; noting.value = true; try { await services.admin.orders.addNote(id, note.value); note.value = '' } catch (e) { report(e) } finally { noting.value = false } }
const notFound = computed(() => res.error.value && describe(res.error.value).code === 'NOT_FOUND')
watch(notFound, v => { if (v) showError({ statusCode: 404, statusMessage: 'Pedido no encontrado' }) })
</script>

<template>
  <AsyncView :pending="res.pending.value && !o" :error="notFound ? null : res.error.value" @retry="res.refresh">
    <div v-if="o" class="space-y-6" data-testid="order-detail">
      <PageHeader :title="`Pedido ${o.orderNumber}`" :description="`Creado ${formatDateTime(o.createdAt)} · ${o.delivery.methodName}`">
        <AppButton variant="secondary" to="/admin/pedidos">Volver</AppButton>
        <AppButton variant="secondary" data-testid="order-print" @click="printPage">Imprimir</AppButton>
      </PageHeader>
      <div class="flex flex-wrap gap-2"><StatusBadge :tone="orderTone(o.status)" :label="`Pedido: ${ORDER_STATUS_LABELS[o.status]}`" testid="order-status" /><StatusBadge :tone="paymentTone(o.paymentStatus)" :label="`Pago: ${PAYMENT_STATUS_LABELS[o.paymentStatus]}`" testid="order-payment-status" /><StatusBadge :tone="fulfillmentTone(o.fulfillmentStatus)" :label="`Entrega: ${FULFILLMENT_LABELS[o.fulfillmentStatus]}`" testid="order-fulfillment-status" /><StatusBadge :tone="o.stockConsumed ? 'success' : o.stockReserved ? 'info' : 'neutral'" :label="o.stockConsumed ? 'Stock consumido' : o.stockReserved ? 'Stock reservado' : 'Sin reserva'" testid="order-stock-status" /></div>
      <section v-if="can('orders.fulfill')" class="no-print rounded-[20px] border border-line bg-surface p-5" data-testid="order-actions"><h2 class="mb-3 font-semibold">Acciones permitidas</h2>
        <div class="flex flex-wrap gap-2">
          <AppButton v-for="a in actions.filter(x => x !== 'cancel')" :key="a" :loading="busy" :data-testid="`order-action-${a}`" data-cy="order-transition" @click="run(a)">{{ ACTION_LABELS[a] }}</AppButton>
          <AppButton v-if="actions.includes('cancel')" variant="danger" data-testid="order-action-cancel" @click="cancelOpen = true">Cancelar pedido</AppButton>
          <p v-if="!actions.length" class="text-sm text-muted">No hay acciones disponibles en este estado.</p>
        </div>
        <InlineAlert v-if="cancellationBlockReason(o)" tone="info" class="mt-3">{{ cancellationBlockReason(o) }}</InlineAlert>
        <p v-if="o.paymentStatus !== 'succeeded' && o.status === 'pending'" class="mt-3 text-xs text-muted">El pago no puede marcarse manualmente: solo el adaptador de pagos lo confirma.</p>
      </section>
      <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section class="rounded-[20px] border border-line bg-surface p-5"><h2 class="mb-3 font-semibold">Artículos (snapshot inmutable)</h2><CheckoutTotals :quote="{ ...o, cartVersion: 0, lineSnapshots: o.lines, taxLabel: 'Impuesto', shippingMethodId: o.delivery.methodId, expiresAt: o.createdAt } as any" />
          <p class="mt-3 font-mono text-xs text-muted">SKUs: {{ o.lines.map(l => l.sku).join(', ') }}</p></section>
        <aside class="space-y-4">
          <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Contacto y entrega</h2><p>{{ o.contact.name }}</p><p class="text-muted">{{ o.contact.email }} · {{ o.contact.phone ?? 'sin teléfono' }}</p>
            <p class="mt-2">{{ o.delivery.methodName }}</p><p v-if="o.delivery.address" class="text-muted">{{ o.delivery.address.line1 }}, {{ o.delivery.address.corregimiento }}, {{ o.delivery.address.district }}, {{ o.delivery.address.province }} · Ref: {{ o.delivery.address.reference }}</p><p v-else class="text-muted">{{ o.delivery.pickupAddress }}</p>
            <NuxtLink v-if="res.data.value?.customer" :to="`/admin/clientes/${res.data.value.customer.id}`" class="mt-2 inline-block text-primary underline">Ver comprador</NuxtLink></section>
          <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Intentos de pago</h2><p v-for="a in res.data.value?.attempts" :key="a.id"><NuxtLink :to="`/admin/pagos/${a.id}`" class="text-primary underline">{{ a.id.slice(-6) }}</NuxtLink> · {{ PAYMENT_STATUS_LABELS[a.status] }}</p><p v-if="!res.data.value?.attempts.length" class="text-muted">Sin intentos</p></section>
          <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Aceptación legal</h2><p class="text-muted">Términos {{ o.policyAcceptances.terms }} · Privacidad {{ o.policyAcceptances.privacy }} · {{ formatDateTime(o.policyAcceptances.acceptedAt) }}</p><p class="text-muted">Marketing: {{ o.marketingOptIn ? 'aceptado' : 'no' }}</p></section>
        </aside>
      </div>
      <section class="rounded-[20px] border border-line bg-surface p-5"><h2 class="mb-3 font-semibold">Historial</h2>
        <ol class="space-y-2 border-l border-line pl-4 text-sm" data-testid="order-timeline"><li v-for="(e, i) in o.events" :key="i"><span class="font-mono text-xs text-muted">{{ formatDateTime(e.at) }}</span> · {{ e.message }} <span class="text-xs text-muted">({{ e.actor }})</span></li></ol></section>
      <section class="no-print rounded-[20px] border border-line bg-surface p-5"><h2 class="mb-3 font-semibold">Notas internas</h2>
        <p v-for="(n, i) in o.notes" :key="i" class="text-sm"><span class="text-xs text-muted">{{ formatDateTime(n.at) }} · {{ n.author }}:</span> {{ n.text }}</p>
        <form v-if="can('orders.fulfill')" class="mt-3 flex items-end gap-2" @submit.prevent="addNote"><TextField v-model="note" class="flex-1" label="Nueva nota operativa" :maxlength="500" testid="order-note-input" /><AppButton type="submit" variant="secondary" :disabled="noting" data-testid="order-note-add">Agregar</AppButton></form></section>
      <AppDialog v-model:open="cancelOpen" title="Cancelar pedido pendiente">
        <p class="mb-3 text-sm">Se liberará la reserva de stock y se cancelarán intentos de pago abiertos.</p>
        <TextField v-model="reason" label="Motivo (obligatorio)" required :error="reasonErr" testid="order-cancel-reason" />
        <template #footer><AppButton variant="secondary" @click="cancelOpen = false">Volver</AppButton><AppButton variant="danger" :loading="busy" data-testid="order-cancel-confirm" @click="run('cancel', reason)">Confirmar cancelación</AppButton></template>
      </AppDialog>
      <p class="hidden text-xs print:block">Confirmación demo, no factura fiscal.</p>
    </div>
  </AsyncView>
</template>
