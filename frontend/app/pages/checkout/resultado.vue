<script setup lang="ts">
import { computed, definePageMeta, ref, useAppError, useCommerce, useResource, useRoute, useSeoMeta, watch } from '#imports'
import { Smartphone } from 'lucide-vue-next'
import { formatMoney } from '~/core/utils/money'
import { formatDateTime } from '~/core/utils/format'
import { buyerStatusLabel, PAYMENT_STATUS_LABELS } from '~/features/orders/domain/order'
import { canRetryPayment, OUTCOME_LABELS, type DemoPaymentOutcome } from '~/features/payments/domain/payment'
import { useCartStore } from '~/stores/cart'
definePageMeta({ layout: 'checkout' })
useSeoMeta({ title: 'Resultado del pedido', robots: 'noindex, nofollow' })
const route = useRoute()
const orderId = typeof route.query.pedido === 'string' ? route.query.pedido : ''
const { services } = useCommerce()
const cart = useCartStore()
const { report, describe } = useAppError()
const res = useResource(() => services.checkout.orderResult(orderId))
const order = computed(() => res.data.value?.order)
const attempts = computed(() => res.data.value?.attempts ?? [])
const current = computed(() => attempts.value[attempts.value.length - 1])
const busy = ref(false)
const verifying = ref<string | null>(null)
let payKey = crypto.randomUUID()
const paid = computed(() => order.value?.paymentStatus === 'succeeded')
const canStart = computed(() => order.value?.status === 'pending' && canRetryPayment(attempts.value))
async function start() {
  busy.value = true; verifying.value = null
  try { await services.checkout.startPayment(orderId, payKey); await res.refresh() } catch (e) { report(e) } finally { busy.value = false }
}
async function simulate(outcome: DemoPaymentOutcome) {
  if (!current.value) return
  busy.value = true; verifying.value = null
  try { await services.checkout.simulatePayment(current.value.id, outcome); payKey = crypto.randomUUID(); await res.refresh() }
  catch (e) { const d = describe(e); if (d.code === 'NETWORK') verifying.value = d.message; else report(e) }
  finally { busy.value = false }
}
watch(paid, (v) => {
  if (!v || !order.value) return
  const k = `cartref:reconciled:${orderId}`
  if (localStorage.getItem(k)) return
  cart.reconcilePurchased(order.value.lines)
  localStorage.setItem(k, '1')
}, { immediate: true })
const print = () => window.print()
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <AsyncView :pending="res.pending.value && !res.data.value" :error="null">
      <div v-if="res.error.value || !order" class="rounded-brand border border-line bg-surface p-8 text-center" data-testid="result-unverifiable">
        <h1 class="font-heading text-2xl font-semibold">No podemos verificar este pedido</h1>
        <p class="mt-2 text-muted">El pedido no existe en esta sesión demo o no tienes acceso. No mostramos un resultado que no podamos confirmar.</p>
        <AppButton to="/" class="mt-6">Volver a la tienda</AppButton>
      </div>
      <div v-else class="space-y-6">
        <div class="rounded-brand border border-line bg-surface p-6">
          <p class="text-sm text-muted">Pedido demo</p>
          <h1 class="font-heading text-3xl font-semibold" data-testid="result-order-number">{{ order.orderNumber }}</h1>
          <p class="mt-2"><StatusBadge :tone="paid ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'" :label="buyerStatusLabel(order)" testid="result-status" /></p>
          <p class="mt-3 text-sm text-muted">{{ paid ? `Gracias, ${order.contact.name}. Tu pago demo fue confirmado.` : 'Tu pedido está creado y el stock reservado temporalmente hasta completar el pago.' }}</p>
        </div>

        <section v-if="!paid && order.status !== 'cancelled'" class="relative rounded-xl border-2 border-sky-400 bg-sky-50/70 p-6 text-sky-950" aria-labelledby="yappy-title" data-testid="yappy-simulator">
          <span class="absolute -top-3 left-4 rounded bg-sky-700 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">SIMULADOR · NO ES YAPPY REAL</span>
          <h2 id="yappy-title" class="flex items-center gap-2 text-lg font-semibold"><Smartphone class="size-5" aria-hidden="true" />Pagar {{ formatMoney(order.totalMinor) }} con Yappy (demo)</h2>
          <p class="mt-1 text-sm">No se realiza ninguna conexión con Yappy ni se solicitan datos bancarios. El resultado lo eliges tú para probar cada estado.</p>
          <InlineAlert v-if="verifying" tone="warning" class="mt-4" testid="payment-verifying">Verificando… {{ verifying }} No se creó otra transacción; puedes volver a consultar.</InlineAlert>
          <div v-if="current && ['pending', 'processing'].includes(current.status)" class="mt-4 space-y-3">
            <p class="text-sm" data-testid="payment-attempt-status">Intento {{ current.id.slice(-6) }} · <strong>{{ PAYMENT_STATUS_LABELS[current.status] }}</strong></p>
            <div class="flex flex-wrap gap-2">
              <button v-for="(label, o) in OUTCOME_LABELS" :key="o" type="button" class="min-h-11 rounded-md border border-sky-400 bg-white px-3 text-sm font-medium hover:bg-sky-100 disabled:opacity-50" :disabled="busy" :data-testid="`yappy-sim-${o}`" data-cy="demo-payment-result" @click="simulate(o)">{{ label }}</button>
            </div>
          </div>
          <div v-else-if="canStart" class="mt-4">
            <p v-if="current" class="mb-3 text-sm" role="status" data-testid="payment-last-result">Último intento: <strong>{{ PAYMENT_STATUS_LABELS[current.status] }}</strong>{{ current.failureReason ? ` · ${current.failureReason}` : '' }}</p>
            <button type="button" class="min-h-12 rounded-lg bg-sky-700 px-5 font-semibold text-white hover:bg-sky-800 disabled:opacity-50" :disabled="busy" data-testid="yappy-start-button" @click="start">{{ current ? 'Reintentar pago (demo)' : 'Iniciar pago Yappy (demo)' }}</button>
          </div>
        </section>

        <div class="rounded-brand border border-line bg-surface p-6" data-testid="result-summary">
          <h2 class="mb-3 font-semibold">Resumen</h2>
          <CheckoutTotals :quote="{ ...order, id: order.id, cartVersion: 0, lineSnapshots: order.lines, taxLabel: 'Impuesto', shippingMethodId: order.delivery.methodId, createdAt: order.createdAt, expiresAt: order.createdAt }" />
          <p class="mt-4 text-sm text-muted">Entrega: {{ order.delivery.methodName }} · {{ order.delivery.etaText }}</p>
          <p class="text-sm text-muted">Creado: {{ formatDateTime(order.createdAt) }}</p>
          <div v-if="attempts.length" class="mt-4 border-t border-line pt-3 text-xs text-muted"><p v-for="a in attempts" :key="a.id">Intento {{ a.id.slice(-6) }}: {{ PAYMENT_STATUS_LABELS[a.status] }} {{ a.providerRef ? `· ref. ${a.providerRef}` : '' }}</p></div>
          <p class="mt-4 rounded bg-subtle p-2 text-xs">Confirmación demo, no factura fiscal. No se envió ningún correo real.</p>
          <div class="no-print mt-4 flex flex-wrap gap-2"><AppButton variant="secondary" data-testid="result-print" @click="print">Imprimir confirmación</AppButton><AppButton to="/catalogo" variant="ghost">Seguir comprando</AppButton></div>
        </div>
      </div>
    </AsyncView>
  </div>
</template>
