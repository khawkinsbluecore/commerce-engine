<script setup lang="ts">
import { computed, definePageMeta, navigateTo, onMounted, reactive, ref, useAppError, useCapabilities, useCommerce, useResource, useSeoMeta, useStoreContext, watch } from '#imports'
import { AppError } from '~/core/errors/app-error'
import { formatMoney } from '~/core/utils/money'
import { PANAMA_AREAS, type DeliveryAddress } from '~/features/shipping/domain/shipping'
import type { Quote } from '~/features/checkout/domain/quote'
import { ELIGIBILITY_MESSAGES } from '~/features/promotions/domain/promotion'
import { useCartStore } from '~/stores/cart'
import { useCartView } from '~/features/cart/composables/useCartView'
import { useSessionStore } from '~/stores/session'
definePageMeta({ layout: 'checkout' })
useSeoMeta({ title: 'Checkout', robots: 'noindex, nofollow' })
const cart = useCartStore()
const session = useSessionStore()
const { services } = useCommerce()
const { config } = useStoreContext()
const { has } = useCapabilities()
const { report, describe } = useAppError()
const wizard = computed(() => config.value.profile === 'ecommerce')
const step = ref(1)
const accountMode = computed(() => has('checkout.customerAccount') && session.isCustomer)
const me = ref<Awaited<ReturnType<typeof services.account.me>> | null>(null)
const contact = reactive({ name: '', email: '', phone: '' })
const address = reactive<DeliveryAddress>({ province: '', district: '', corregimiento: '', line1: '', reference: '' })
const methodId = ref('')
const acceptTerms = ref(false)
const marketing = ref(false)
const errors = ref<Record<string, string>>({})
const quote = ref<Quote | null>(null)
const quoteError = ref<string | null>(null)
const alert = ref<{ tone: 'warning' | 'danger'; text: string } | null>(null)
const submitting = ref(false)
const quoting = ref(false)
let idemKey = crypto.randomUUID()
const { data: methods, error: methodsError, refresh: refreshMethods } = useResource(() => services.checkout.shippingOptions())
const { priceChanges } = useCartView()
watch(() => priceChanges.value.length, (n) => { if (n) navigateTo('/carrito') })
const method = computed(() => methods.value?.find(m => m.id === methodId.value))
onMounted(async () => {
  if (!cart.lines.length) return navigateTo('/carrito')
  if (accountMode.value) {
    try {
      me.value = await services.account.me()
      Object.assign(contact, { name: me.value.name, email: me.value.email, phone: me.value.phone ?? '' })
      const a = me.value.addresses[0]
      if (a) Object.assign(address, { province: a.province, district: a.district, corregimiento: a.corregimiento, line1: a.line1, reference: a.reference })
    } catch (e) { report(e) }
  }
})
const quoteInput = computed(() => ({ lines: cart.lines.map(l => ({ ...l })), couponCode: cart.couponCode, shippingMethodId: methodId.value || undefined, address: method.value?.type === 'delivery' && address.province && address.district ? { province: address.province, district: address.district } : undefined, cartVersion: cart.version }))
let qTimer: ReturnType<typeof setTimeout> | undefined
async function refreshQuote() {
  quoting.value = true
  try {
    const r = await services.checkout.quote(quoteInput.value)
    quote.value = r.quote
    quoteError.value = r.shippingError ?? (r.issues.length ? 'Algunos artículos ya no tienen stock suficiente.' : null)
    if (cart.couponCode && r.quote.couponReason !== 'ok') { alert.value = { tone: 'warning', text: `Quitamos el cupón ${cart.couponCode}: ${ELIGIBILITY_MESSAGES[r.quote.couponReason ?? 'not_found']}` }; cart.setCoupon(undefined) }
    idemKey = crypto.randomUUID()
  } catch (e) { quoteError.value = describe(e).message } finally { quoting.value = false }
}
watch(quoteInput, () => { clearTimeout(qTimer); qTimer = setTimeout(refreshQuote, 250) }, { immediate: true, deep: true })
const districts = computed(() => (PANAMA_AREAS[address.province] ?? []).map(d => ({ value: d, label: d })))
watch(() => address.province, () => { if (!districts.value.some(d => d.value === address.district)) address.district = '' })
const canSubmit = computed(() => !!quote.value && !quoteError.value && !quoting.value && !submitting.value)

async function submit() {
  if (submitting.value || !quote.value) return
  submitting.value = true
  errors.value = {}
  alert.value = null
  try {
    const res = await services.checkout.placeOrder({
      cart: quoteInput.value, expectedTotalMinor: quote.value.totalMinor, quoteExpiresAt: quote.value.expiresAt,
      contact: { ...contact }, address: method.value?.type === 'delivery' ? { ...address } : undefined,
      marketingOptIn: marketing.value, acceptTerms: acceptTerms.value, accountCustomerId: accountMode.value ? me.value?.id : undefined,
    }, idemKey)
    await navigateTo({ path: '/checkout/resultado', query: { pedido: res.id } })
  } catch (e) {
    const err = e instanceof AppError ? e : null
    if (err?.code === 'VALIDATION') { errors.value = err.fieldErrors; alert.value = { tone: 'danger', text: err.message } ; if (wizard.value) step.value = err.fieldErrors['contact.name'] || err.fieldErrors['contact.email'] ? 1 : err.fieldErrors.acceptTerms ? 3 : 2 }
    else if (err && ['QUOTE_EXPIRED', 'CONFLICT', 'STOCK_CHANGED'].includes(err.code)) { alert.value = { tone: 'warning', text: `${err.message} Revisa la cotización actualizada antes de confirmar.` }; await refreshQuote(); if (wizard.value) step.value = 3 }
    else report(e)
  } finally { submitting.value = false }
}
const show = (n: number) => !wizard.value || step.value === n
</script>

<template>
  <div>
    <h1 class="font-heading text-3xl font-semibold">Finalizar compra</h1>
    <ol v-if="wizard" class="mt-4 flex gap-2 text-sm" aria-label="Pasos del checkout" data-testid="checkout-steps">
      <li v-for="(s, i) in ['Contacto', 'Entrega', 'Revisión']" :key="s" :aria-current="step === i + 1 ? 'step' : undefined" :class="['rounded-pill border px-3 py-1', step === i + 1 ? 'border-primary bg-primary text-on-primary' : 'border-line text-muted']">{{ i + 1 }}. {{ s }}</li>
    </ol>
    <InlineAlert v-if="alert" :tone="alert.tone" class="mt-4" testid="checkout-alert">{{ alert.text }}</InlineAlert>
    <form class="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]" novalidate @submit.prevent="submit">
      <div class="space-y-8">
        <section v-show="show(1)" class="space-y-4 rounded-brand border border-line bg-surface p-5" aria-labelledby="sec-contact">
          <h2 id="sec-contact" class="text-lg font-semibold">1. Contacto</h2>
          <p class="text-sm text-muted">
            <template v-if="accountMode">Comprando con tu cuenta demo: {{ session.session?.name }}.</template>
            <template v-else>Compras como invitado; no necesitas crear una cuenta.<NuxtLink v-if="has('checkout.customerAccount')" to="/inicio-sesion?returnTo=/checkout&tipo=comprador" class="ml-1 text-primary underline" data-testid="checkout-login-link">Entrar con cuenta demo</NuxtLink></template>
          </p>
          <TextField v-model="contact.name" label="Nombre completo" required autocomplete="name" :error="errors['contact.name']" testid="checkout-name" />
          <div class="grid gap-4 sm:grid-cols-2">
            <TextField v-model="contact.email" label="Correo electrónico" type="email" inputmode="email" required autocomplete="email" :error="errors['contact.email']" hint="Usa un correo ficticio: esta es una demo." testid="checkout-email" />
            <TextField v-model="contact.phone" label="Teléfono (opcional)" type="tel" inputmode="tel" autocomplete="tel" :error="errors['contact.phone']" testid="checkout-phone" />
          </div>
          <AppButton v-if="wizard" data-testid="checkout-next-1" @click="step = 2">Continuar a entrega</AppButton>
        </section>

        <section v-show="show(2)" class="space-y-4 rounded-brand border border-line bg-surface p-5" aria-labelledby="sec-delivery">
          <h2 id="sec-delivery" class="text-lg font-semibold">2. Entrega</h2>
          <fieldset class="space-y-2" data-testid="delivery-methods">
            <legend class="sr-only">Método de entrega</legend>
            <label v-for="m in methods" :key="m.id" :class="['flex cursor-pointer items-start gap-3 rounded-brand border p-4', methodId === m.id ? 'border-primary bg-subtle' : 'border-line']" :data-testid="`delivery-method-${m.id}`">
              <input v-model="methodId" type="radio" name="method" :value="m.id" class="mt-1 size-4 accent-[var(--b-primary)]">
              <span class="flex-1 text-sm"><span class="font-medium">{{ m.name }}</span> · {{ m.type === 'pickup' ? 'Gratis' : (m.zoneIds?.length ? 'según zona' : formatMoney(m.feeMinor)) }}<span class="block text-xs text-muted">{{ m.etaText }}<template v-if="m.pickupLocation"> · {{ m.pickupLocation.address }} · {{ m.pickupLocation.hours }}</template></span></span>
            </label>
          </fieldset>
          <p v-if="errors.shippingMethodId" class="text-xs text-danger" role="alert">{{ errors.shippingMethodId }}</p>
          <div v-if="method?.type === 'delivery'" class="grid gap-4 sm:grid-cols-2" data-testid="address-form">
            <SelectField v-model="address.province" label="Provincia" required placeholder="Selecciona" :options="Object.keys(PANAMA_AREAS).map(p => ({ value: p, label: p }))" :error="errors['address.province']" testid="address-province" />
            <SelectField v-model="address.district" label="Distrito" required placeholder="Selecciona" :options="districts" :error="errors['address.district']" testid="address-district" />
            <TextField v-model="address.corregimiento" label="Corregimiento" required :error="errors['address.corregimiento']" testid="address-corregimiento" />
            <TextField v-model="address.line1" label="Calle, edificio o casa" required autocomplete="address-line1" :error="errors['address.line1']" testid="address-line1" />
            <TextField v-model="address.reference" class="sm:col-span-2" label="Punto de referencia" required :error="errors['address.reference']" testid="address-reference" />
          </div>
          <InlineAlert v-if="methodsError" tone="danger" testid="shipping-load-error">No pudimos cargar los métodos de entrega. <button type="button" class="underline" data-testid="shipping-retry" @click="refreshMethods">Reintentar</button></InlineAlert>
          <InlineAlert v-if="quoteError && method?.type !== 'delivery' && !quote" tone="danger" testid="quote-load-error">{{ quoteError }} <button type="button" class="underline" data-testid="quote-retry" @click="refreshQuote">Reintentar</button></InlineAlert>
          <InlineAlert v-if="quoteError && method?.type === 'delivery'" tone="warning" testid="coverage-alert">{{ quoteError }} <template v-if="methods?.some(m => m.type === 'pickup')">Puedes elegir retiro en tienda.</template></InlineAlert>
          <div v-if="wizard" class="flex gap-2"><AppButton variant="secondary" @click="step = 1">Atrás</AppButton><AppButton :disabled="!methodId" data-testid="checkout-next-2" @click="step = 3">Continuar a revisión</AppButton></div>
        </section>

        <section v-show="show(3)" class="space-y-4 rounded-brand border border-line bg-surface p-5" aria-labelledby="sec-review">
          <h2 id="sec-review" class="text-lg font-semibold">3. Revisión y pago</h2>
          <div class="rounded-brand border border-sky-300 bg-sky-50 p-4 text-sm text-sky-950" data-testid="payment-method-yappy"><p class="font-semibold">Método de pago: Yappy (simulado)</p><p class="mt-1">Al confirmar se crea tu pedido y luego podrás completar el pago en el simulador. No se solicitarán datos bancarios.</p></div>
          <div class="text-xs text-muted">Vendedor: {{ config.publicMerchant.legalName }} · {{ config.publicMerchant.address }} · {{ config.publicMerchant.email }}</div>
          <CheckboxField v-model="acceptTerms" label="Acepto los términos, la política de privacidad y de devoluciones" :error="errors.acceptTerms" testid="checkout-accept-terms">
            <span class="block text-xs text-muted">Versiones: <NuxtLink to="/legal/terminos" target="_blank" class="underline">{{ config.policyVersions.terms }}</NuxtLink> · <NuxtLink to="/legal/privacidad" target="_blank" class="underline">{{ config.policyVersions.privacy }}</NuxtLink> · <NuxtLink to="/legal/devoluciones" target="_blank" class="underline">{{ config.policyVersions.returns }}</NuxtLink></span>
          </CheckboxField>
          <CheckboxField v-model="marketing" label="Quiero recibir novedades y promociones (opcional)" description="Independiente de tu compra. Puedes retirarlo cuando quieras." testid="checkout-marketing-optin" />
          <div v-if="wizard" class="flex gap-2"><AppButton variant="secondary" @click="step = 2">Atrás</AppButton></div>
        </section>
      </div>
      <aside class="h-fit space-y-4 rounded-brand border border-line bg-surface p-5 lg:sticky lg:top-16" aria-label="Resumen del pedido">
        <h2 class="font-semibold">Resumen</h2>
        <CheckoutTotals :quote="quote" :loading="quoting" />
        <p v-if="quote" class="text-xs text-muted">Cotización demo válida hasta las {{ new Date(quote.expiresAt).toLocaleTimeString('es-PA', { timeZone: 'America/Panama', hour: '2-digit', minute: '2-digit' }) }}.</p>
        <AppButton type="submit" block size="lg" :loading="submitting" :disabled="!canSubmit || (wizard && step !== 3)" data-testid="checkout-submit" data-cy="checkout-submit">Confirmar pedido {{ quote ? formatMoney(quote.totalMinor) : '' }}</AppButton>
        <NuxtLink to="/carrito" class="block text-center text-sm text-muted underline">Volver al carrito</NuxtLink>
      </aside>
    </form>
  </div>
</template>
