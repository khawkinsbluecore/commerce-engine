import { computed, ref, useNuxtApp } from '#imports'
import { defineStore } from 'pinia'
import { addLine, lineKey, cartStorageKey, parsePersistedCart, setLineQuantity, type CartLine } from '~/features/cart/domain/cart'
import type { LineSnapshot } from '~/features/checkout/domain/quote'
import { browserStorage } from '~/infrastructure/storage/browser-storage'

/** Cart stores only non-sensitive lines, version and coupon code, scoped per tenant/store. */
export const useCartStore = defineStore('cart', () => {
  const { $commerce } = useNuxtApp()
  const lines = ref<CartLine[]>([])
  const couponCode = ref<string | undefined>()
  const version = ref(0)
  const hydrated = ref(false)
  const drawerOpen = ref(false)
  const recoveredFromCorruption = ref(false)

  const scope = () => { const c = $commerce.storefront.config(); return { tenantId: c.tenantId, storeId: c.storeId } }
  const storageKey = () => cartStorageKey(scope().tenantId, scope().storeId)
  const count = computed(() => lines.value.reduce((a, l) => a + l.quantity, 0))

  function hydrate() {
    if (import.meta.server) return
    const raw = browserStorage().read(storageKey())
    const parsed = parsePersistedCart(raw, scope(), $commerce.clock.now(), $commerce.storefront.config().cartTtlDays)
    if (raw && !parsed) { browserStorage().remove(storageKey()); recoveredFromCorruption.value = true }
    lines.value = parsed?.lines ?? []
    couponCode.value = parsed?.couponCode
    version.value = parsed?.version ?? 0
    hydrated.value = true
  }

  function persist() {
    version.value += 1
    const { tenantId, storeId } = scope()
    browserStorage().write(storageKey(), JSON.stringify({ schemaVersion: 1, tenantId, storeId, version: version.value, lines: lines.value, couponCode: couponCode.value, updatedAt: $commerce.clock.nowIso() }))
  }

  function add(variantId: string, quantity: number, priceMinor?: number, designId?: string) { lines.value = addLine(lines.value, variantId, quantity, priceMinor, designId); persist() }
  const quantityOf = (variantId: string) => lines.value.filter(l => l.variantId === variantId).reduce((a, l) => a + l.quantity, 0)
  function replaceDesign(key: string, designId: string) { lines.value = lines.value.map(l => (lineKey(l) === key ? { ...l, designId } : l)); persist() }
  function acceptPrices(prices: Record<string, number>) { lines.value = lines.value.map(l => (prices[l.variantId] !== undefined ? { ...l, seenPriceMinor: prices[l.variantId] } : l)); persist() }
  function setQuantity(variantId: string, quantity: number) { lines.value = setLineQuantity(lines.value, variantId, quantity); persist() }
  function remove(key: string) { lines.value = lines.value.filter(l => lineKey(l) !== key); persist() }
  function setCoupon(code?: string) { couponCode.value = code?.trim().toUpperCase() || undefined; persist() }
  function clear() { lines.value = []; couponCode.value = undefined; persist() }

  /** After a confirmed purchase, remove only the purchased quantities (keeps a different, newer cart intact). */
  function reconcilePurchased(purchased: LineSnapshot[]) {
    lines.value = lines.value.flatMap(l => {
      const bought = purchased.find(p => p.variantId === l.variantId && p.personalization?.designId === l.designId)
      if (!bought) return [l]
      const rest = l.quantity - bought.quantity
      return rest > 0 ? [{ ...l, quantity: rest }] : []
    })
    if (!lines.value.length) couponCode.value = undefined
    persist()
  }

  return { lines, couponCode, version, hydrated, drawerOpen, recoveredFromCorruption, count, hydrate, add, quantityOf, acceptPrices, replaceDesign, setQuantity, remove, setCoupon, clear, reconcilePurchased }
})
