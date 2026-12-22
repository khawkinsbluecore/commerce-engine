import { dayKey } from '~/core/utils/format'
import type { Minor } from '~/core/utils/money'
import type { Order } from '~/features/orders/domain/order'
import type { PaymentAttempt } from '~/features/payments/domain/payment'

export interface DateRange { from: string; to: string }
export interface AnalyticsSummary {
  grossSalesMinor: Minor
  collectedMinor: Minor
  discountsMinor: Minor
  shippingMinor: Minor
  taxMinor: Minor
  paidOrders: number
  pendingOrders: number
  cancelledOrders: number
  createdOrders: number
  averageTicketMinor: Minor
}
export interface TopProduct { productId: string; name: string; units: number; revenueMinor: Minor }
export interface SeriesPoint { day: string; collectedMinor: Minor; orders: number }

const inRange = (iso: string | undefined, r: DateRange) => !!iso && dayKey(iso) >= r.from && dayKey(iso) <= r.to

/**
 * Definitions: gross sales = sum of subtotals of orders with confirmed payment (by payment date);
 * collected = sum of succeeded payment attempts (by payment date); average ticket = collected / unique paid orders.
 * Order counts use creation date.
 */
export function aggregate(orders: Order[], payments: PaymentAttempt[], range: DateRange): { summary: AnalyticsSummary; top: TopProduct[]; series: SeriesPoint[] } {
  const succeeded = payments.filter(p => p.status === 'succeeded' && inRange(p.updatedAt, range))
  const paidIds = new Set(succeeded.map(p => p.orderId))
  const paidOrders = orders.filter(o => paidIds.has(o.id))
  const created = orders.filter(o => inRange(o.createdAt, range))
  const collectedMinor = [...new Map(succeeded.map(p => [p.orderId, p.amountMinor])).values()].reduce((a, b) => a + b, 0)
  const summary: AnalyticsSummary = {
    grossSalesMinor: paidOrders.reduce((a, o) => a + o.subtotalMinor, 0),
    collectedMinor,
    discountsMinor: paidOrders.reduce((a, o) => a + o.discountMinor, 0),
    shippingMinor: paidOrders.reduce((a, o) => a + o.shippingMinor, 0),
    taxMinor: paidOrders.reduce((a, o) => a + o.taxMinor, 0),
    paidOrders: paidIds.size,
    pendingOrders: created.filter(o => o.status === 'pending').length,
    cancelledOrders: created.filter(o => o.status === 'cancelled').length,
    createdOrders: created.length,
    averageTicketMinor: paidIds.size ? Math.round(collectedMinor / paidIds.size) : 0,
  }
  const topMap = new Map<string, TopProduct>()
  for (const o of paidOrders) for (const l of o.lines) {
    const t = topMap.get(l.productId) ?? { productId: l.productId, name: l.productName, units: 0, revenueMinor: 0 }
    t.units += l.quantity
    t.revenueMinor += l.lineSubtotalMinor - l.discountMinor
    topMap.set(l.productId, t)
  }
  const seriesMap = new Map<string, SeriesPoint>()
  const start = new Date(`${range.from}T12:00:00-05:00`)
  const end = new Date(`${range.to}T12:00:00-05:00`)
  for (let d = start; d <= end && seriesMap.size < 120; d = new Date(d.getTime() + 86_400_000)) seriesMap.set(dayKey(d.toISOString()), { day: dayKey(d.toISOString()), collectedMinor: 0, orders: 0 })
  for (const p of succeeded) { const pt = seriesMap.get(dayKey(p.updatedAt)); if (pt) pt.collectedMinor += p.amountMinor }
  for (const o of created) { const pt = seriesMap.get(dayKey(o.createdAt)); if (pt) pt.orders += 1 }
  return { summary, top: [...topMap.values()].sort((a, b) => b.units - a.units || b.revenueMinor - a.revenueMinor), series: [...seriesMap.values()] }
}

export function toCsv(rows: (string | number)[][]): string {
  // Prefix formula-like cells to prevent CSV injection in spreadsheet apps.
  const cell = (v: string | number) => {
    const s = String(v)
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
    return `"${safe.replace(/"/g, '""')}"`
  }
  return rows.map(r => r.map(cell).join(',')).join('\n')
}
