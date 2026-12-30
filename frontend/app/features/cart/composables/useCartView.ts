import { lineKey } from '~/features/cart/domain/cart'
import { computed, useCommerce, useResource } from '#imports'
import { useCartStore } from '~/stores/cart'
import { variantLabel } from '~/features/products/domain/product'

/** Joins persisted cart lines with live catalog data; totals are estimates until the checkout quote. */
export function useCartView() {
  const cart = useCartStore()
  const { services } = useCommerce()
  const ids = computed(() => cart.lines.map(l => l.variantId).join(','))
  const res = useResource(() => services.storefront.variantsSnapshot(cart.lines.map(l => l.variantId)), [ids])
  const rows = computed(() => cart.lines.map(l => {
    const snap = res.data.value?.find(s => s.variantId === l.variantId)
    const unavailable = !snap?.product || !snap.variant
    return {
      ...l, key: lineKey(l), snap, unavailable,
      name: snap?.product?.name ?? 'Producto no disponible',
      label: snap?.variant ? variantLabel(snap.variant) : '',
      unitMinor: snap?.variant?.priceMinor ?? 0,
      available: snap?.available ?? 0,
      previousUnitMinor: l.seenPriceMinor,
      priceChanged: !unavailable && l.seenPriceMinor !== undefined && !!snap?.variant && l.seenPriceMinor !== snap.variant.priceMinor,
      insufficient: !unavailable && (snap?.available ?? 0) < cart.quantityOf(l.variantId),
      assetId: snap?.variant?.assetId ?? snap?.product?.assetIds[0],
      slug: snap?.product?.slug,
    }
  }))
  const estimatedSubtotal = computed(() => rows.value.filter(r => !r.unavailable).reduce((a, r) => a + r.unitMinor * r.quantity, 0))
  const hasIssues = computed(() => rows.value.some(r => r.unavailable || r.insufficient))
  const priceChanges = computed(() => rows.value.filter(r => r.priceChanged))
  const acceptPrices = () => cart.acceptPrices(Object.fromEntries(priceChanges.value.map(r => [r.variantId, r.unitMinor])))
  return { cart, rows, estimatedSubtotal, hasIssues, priceChanges, acceptPrices, pending: res.pending, error: res.error, refresh: res.refresh }
}
