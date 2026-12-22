<script setup lang="ts">
import { formatMoney, parseMoneyInput, toMoneyInput } from '~/core/utils/money'
import { findZoneOverlaps, PANAMA_AREAS, type ShippingMethod, type ShippingZone } from '~/features/shipping/domain/shipping'
defineProps<{ view: 'overview' | 'methods' | 'zones' }>()
const { services } = useCommerce()
const { can } = usePermissions()
const { has } = useCapabilities()
const { report } = useAppError()
const toast = useToast()
const methods = ref<(ShippingMethod & { feeText: string; freeText: string })[]>([])
const zones = ref<(ShippingZone & { feeText: string; freeText: string })[]>([])
async function load() {
  try {
    const r = await services.admin.shipping.get()
    methods.value = r.methods.map(m => ({ ...m, feeText: toMoneyInput(m.feeMinor), freeText: m.freeThresholdMinor !== undefined ? toMoneyInput(m.freeThresholdMinor) : '' }))
    zones.value = r.zones.map(z => ({ ...z, feeText: z.feeMinor !== undefined ? toMoneyInput(z.feeMinor) : '', freeText: z.freeThresholdMinor !== undefined ? toMoneyInput(z.freeThresholdMinor) : '' }))
  } catch (e) { report(e) }
}
onMounted(load)
const overlaps = computed(() => findZoneOverlaps(zones.value))
const money = (t: string) => (t.trim() ? parseMoneyInput(t) ?? -1 : undefined)
async function saveMethods() { try { await services.admin.shipping.saveMethods(methods.value.map(({ feeText, freeText, ...m }) => ({ ...m, feeMinor: money(feeText) ?? 0, freeThresholdMinor: money(freeText) }))); toast.push('Métodos guardados', 'success') } catch (e) { report(e) } }
async function saveZones() { try { await services.admin.shipping.saveZones(zones.value.map(({ feeText, freeText, ...z }) => ({ ...z, feeMinor: money(feeText), freeThresholdMinor: money(freeText) }))); toast.push('Zonas guardadas', 'success') } catch (e) { report(e) } }
const tabs = computed(() => [['/admin/envios', 'Resumen'], ['/admin/envios/metodos', 'Métodos'], ...(has('shipping.zones') ? [['/admin/envios/zonas', 'Zonas']] : [])])
function addZone() { zones.value.push({ id: `zone_${Date.now().toString(36)}`, name: 'Nueva zona', areas: [{ province: 'Panamá' }], priority: zones.value.length + 1, enabled: true, feeText: '5.00', freeText: '' }) }
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="Envíos" description="Retiro y delivery local. Tarifas deterministas; los plazos son estimados." />
    <nav class="flex gap-2" aria-label="Secciones de envíos"><NuxtLink v-for="[to, l] in tabs" :key="to" :to="to" class="rounded-md border border-line px-3 py-2 text-sm hover:bg-subtle" exact-active-class="!bg-primary !text-on-primary">{{ l }}</NuxtLink></nav>
    <div v-if="view === 'overview'" class="grid gap-4 md:grid-cols-2" data-testid="shipping-overview">
      <div v-for="m in methods" :key="m.id" class="rounded-lg border border-line bg-surface p-5 text-sm"><p class="font-semibold">{{ m.name }} <StatusBadge :tone="m.enabled ? 'success' : 'neutral'" :label="m.enabled ? 'Activo' : 'Inactivo'" /></p><p class="mt-1 text-muted">{{ m.type === 'pickup' ? 'Retiro' : 'Delivery' }} · {{ formatMoney(m.feeMinor) }}{{ m.zoneIds?.length ? ' base (según zona)' : '' }} · {{ m.etaText }}</p><p v-if="m.pickupLocation" class="mt-2">{{ m.pickupLocation.address }} · {{ m.pickupLocation.hours }} · {{ m.pickupLocation.phone }}</p><p v-if="m.coverageProvinces" class="mt-2">Cobertura: {{ m.coverageProvinces.join(', ') }}</p></div>
    </div>
    <div v-else-if="view === 'methods'" class="space-y-4" data-testid="shipping-methods-editor">
      <div v-for="(m, i) in methods" :key="m.id" class="grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-4">
        <TextField v-model="m.name" label="Nombre" /><TextField v-model="m.feeText" label="Tarifa ($)" inputmode="decimal" :testid="`method-fee-${i}`" /><TextField v-model="m.freeText" label="Gratis desde ($)" inputmode="decimal" :testid="`method-free-${i}`" /><TextField v-model="m.etaText" label="Tiempo estimado" />
        <CheckboxField v-model="m.enabled" label="Habilitado" :testid="`method-enabled-${i}`" />
      </div>
      <AppButton v-if="can('shipping.write')" data-testid="shipping-methods-save" @click="saveMethods">Guardar métodos</AppButton>
    </div>
    <div v-else class="space-y-4" data-testid="shipping-zones-editor">
      <InlineAlert v-for="w in overlaps" :key="w" tone="warning">{{ w }}</InlineAlert>
      <div v-for="(z, i) in zones" :key="z.id" class="space-y-3 rounded-lg border border-line bg-surface p-4">
        <div class="grid gap-3 sm:grid-cols-4"><TextField v-model="z.name" label="Nombre" /><TextField :model-value="String(z.priority)" label="Prioridad (1 = mayor)" inputmode="numeric" @update:model-value="v => (z.priority = Number(v) || 1)" /><TextField v-model="z.feeText" label="Tarifa ($)" inputmode="decimal" :testid="`zone-fee-${i}`" /><TextField v-model="z.freeText" label="Gratis desde ($)" inputmode="decimal" /></div>
        <div v-for="(a, j) in z.areas" :key="j" class="flex flex-wrap items-end gap-2"><SelectField v-model="a.province" label="Provincia" :options="Object.keys(PANAMA_AREAS).map(p => ({ value: p, label: p }))" /><SelectField :model-value="a.district ?? ''" label="Distrito" placeholder="Toda la provincia" :options="(PANAMA_AREAS[a.province] ?? []).map(d => ({ value: d, label: d }))" @update:model-value="v => (a.district = v || undefined)" /><AppButton size="sm" variant="ghost" @click="z.areas.splice(j, 1)">Quitar</AppButton></div>
        <div class="flex gap-2"><AppButton size="sm" variant="secondary" @click="z.areas.push({ province: 'Panamá' })">Agregar área</AppButton><CheckboxField v-model="z.enabled" label="Habilitada" /></div>
      </div>
      <div class="flex gap-2"><AppButton variant="secondary" data-testid="zone-add" @click="addZone">Nueva zona</AppButton><AppButton v-if="can('shipping.write')" data-testid="shipping-zones-save" @click="saveZones">Guardar zonas</AppButton></div>
      <p class="text-xs text-muted">Nota: asigna la zona a un método de delivery para que se use en checkout (métodos actuales: {{ methods.filter(m => m.zoneIds).map(m => m.name).join(', ') }}).</p>
    </div>
  </div>
</template>
