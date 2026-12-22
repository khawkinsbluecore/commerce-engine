<script setup lang="ts">
import { formatMoney } from '~/core/utils/money'
import { dayKey } from '~/core/utils/format'
import { toCsv } from '~/features/analytics/domain/analytics'
import { download } from '~/core/utils/tones'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Analítica' })
const { services } = useCommerce()
const { has } = useCapabilities()
const { can } = usePermissions()
const now = services.clock.now()
const days = ref('30')
const range = computed(() => ({ from: dayKey(new Date(now.getTime() - (Number(days.value) - 1) * 86_400_000).toISOString()), to: dayKey(now.toISOString()) }))
const res = useResource(() => services.admin.analytics(range.value), [range])
const s = computed(() => res.data.value?.summary)
const max = computed(() => Math.max(1, ...(res.data.value?.series.map(p => p.collectedMinor) ?? [])))
function exportCsv() { if (res.data.value) download('top-productos-demo.csv', toCsv([['producto', 'unidades', 'ingresos'], ...res.data.value.top.map(t => [t.name, t.units, (t.revenueMinor / 100).toFixed(2)])])) }
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Analítica" description="Ingresos por fecha de pago confirmado; pedidos por fecha de creación. Zona horaria America/Panama. No es un estado financiero.">
      <SelectField v-model="days" label="Período" hide-label :options="[{ value: '7', label: 'Últimos 7 días' }, { value: '30', label: 'Últimos 30 días' }, ...(has('analytics.advanced') ? [{ value: '90', label: 'Últimos 90 días' }] : [])]" testid="analytics-period" />
      <AppButton v-if="has('analytics.advanced') && can('orders.export')" variant="secondary" data-testid="analytics-export" @click="exportCsv">Exportar CSV</AppButton>
    </PageHeader>
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <div v-if="s" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Importe cobrado" :value="formatMoney(s.collectedMinor)" hint="Suma de pagos confirmados" testid="analytics-collected" />
        <MetricCard label="Venta bruta" :value="formatMoney(s.grossSalesMinor)" :hint="`Desc. ${formatMoney(s.discountsMinor)} · Envío ${formatMoney(s.shippingMinor)} · Imp. ${formatMoney(s.taxMinor)}`" testid="analytics-gross" />
        <MetricCard label="Pedidos pagados" :value="s.paidOrders" :hint="`Pendientes ${s.pendingOrders} · Cancelados ${s.cancelledOrders}`" testid="analytics-paid" />
        <MetricCard label="Ticket promedio" :value="formatMoney(s.averageTicketMinor)" hint="Cobrado / pedidos pagados" testid="analytics-avg" />
      </div>
      <section v-if="has('analytics.advanced')" class="mt-6 rounded-lg border border-line bg-surface p-5" aria-labelledby="trend"><h2 id="trend" class="mb-4 font-semibold">Cobrado por día</h2>
        <div class="flex h-40 items-end gap-0.5" role="img" :aria-label="`Serie diaria de ${res.data.value?.series.length} días; valores en la tabla`"><div v-for="p in res.data.value?.series" :key="p.day" class="flex-1 rounded-t bg-primary/80 transition-[height]" :style="{ height: `${(p.collectedMinor / max) * 100}%`, minHeight: p.collectedMinor ? '3px' : '0' }" :title="`${p.day}: ${formatMoney(p.collectedMinor)}`" /></div>
        <details class="mt-3 text-xs"><summary class="cursor-pointer">Ver valores</summary><table class="mt-2 w-full"><tbody><tr v-for="p in res.data.value?.series.filter(x => x.collectedMinor || x.orders)" :key="p.day"><td>{{ p.day }}</td><td>{{ formatMoney(p.collectedMinor) }}</td><td>{{ p.orders }} pedidos</td></tr></tbody></table></details>
      </section>
      <section class="mt-6"><h2 class="mb-3 font-semibold">Productos más vendidos</h2>
        <DataTable caption="Top productos" :columns="[{ key: 'name', label: 'Producto' }, { key: 'units', label: 'Unidades' }, { key: 'rev', label: 'Ingresos (neto de desc.)' }]" :rows="res.data.value?.top ?? []" :row-key="r => r.productId" empty-text="Sin ventas confirmadas en el período" testid="analytics-top-products"><template #cell-rev="{ row }">{{ formatMoney(row.revenueMinor) }}</template></DataTable>
      </section>
    </AsyncView>
  </div>
</template>
