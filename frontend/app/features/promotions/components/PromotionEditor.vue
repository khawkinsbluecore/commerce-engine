<script setup lang="ts">
import { computed, navigateTo, onMounted, ref, useAppError, useCapabilities, useCommerce, useResource, useToast, useUnsavedGuard } from '#imports'
import { defineProps } from 'vue'
import { formatMoney, parseMoneyInput, toMoneyInput } from '~/core/utils/money'
import { evaluatePromotion, ELIGIBILITY_MESSAGES, type Promotion } from '~/features/promotions/domain/promotion'
const props = defineProps<{ promotionId?: string }>()
const { services } = useCommerce()
const { has } = useCapabilities()
const { report } = useAppError()
const toast = useToast()
const cats = useResource(() => services.admin.categories.list())
const p = ref<Promotion | null>(null)
const valueText = ref('10')
const minText = ref('0')
const limitText = ref('')
const errors = ref<Record<string, string>>({})
const guard = useUnsavedGuard(() => [p.value, valueText.value, minText.value, limitText.value])
const day = (iso: string) => new Date(new Date(iso).getTime() - 5 * 3_600_000).toISOString().slice(0, 10)
const products = useResource(() => services.admin.products.list({ pageSize: 50 }))
const scopeType = computed({ get: () => p.value?.scope.type ?? 'all', set: (t: 'all' | 'categories' | 'products') => { if (p.value) p.value.scope = t === 'all' ? { type: 'all' } : { type: t, ids: [] } } })
onMounted(async () => {
  if (props.promotionId) { try { p.value = await services.admin.promotions.get(props.promotionId) } catch (e) { report(e); return } }
  else { const now = services.clock.now(); p.value = { id: `promo_${Date.now().toString(36)}`, name: '', code: '', automatic: false, mode: 'percentage', value: 10, scope: { type: 'all' }, minimumMinor: 0, startAt: now.toISOString(), endAt: new Date(now.getTime() + 30 * 86_400_000).toISOString(), usageCount: 0, status: 'draft', combinable: false } }
  valueText.value = p.value!.mode === 'fixed' ? toMoneyInput(p.value!.value) : String(p.value!.value)
  minText.value = toMoneyInput(p.value!.minimumMinor)
  limitText.value = p.value!.usageLimit ? String(p.value!.usageLimit) : ''
  guard.arm()
})
const scopeIds = computed({ get: () => (p.value && p.value.scope.type !== 'all' ? p.value.scope.ids : []), set: ids => { if (p.value && p.value.scope.type !== 'all') p.value.scope = { type: p.value.scope.type, ids } } })
function build(): Promotion | null {
  if (!p.value) return null
  const value = p.value.mode === 'fixed' ? parseMoneyInput(valueText.value) : Number(valueText.value)
  const min = parseMoneyInput(minText.value)
  if (value === null || !Number.isInteger(value) || min === null) { errors.value = { value: 'Valor o mínimo inválido' }; return null }
  return { ...p.value, value, minimumMinor: min, usageLimit: limitText.value ? Number(limitText.value) : undefined }
}
const preview = computed(() => { const b = build(); return b ? evaluatePromotion({ ...b, status: 'active' }, [{ variantId: 'x', productId: scopeType.value === 'products' ? scopeIds.value[0] ?? 'x' : 'x', categoryIds: scopeType.value === 'categories' ? scopeIds.value.slice(0, 1) : [], lineSubtotalMinor: 5000 }], new Date(b.startAt)) : null })
async function save() { const b = build(); if (!b) return; errors.value = {}; try { await services.admin.promotions.save(b); guard.markSaved(); toast.push('Promoción guardada', 'success'); navigateTo('/admin/promociones') } catch (e) { errors.value = report(e) } }
</script>

<template>
  <form v-if="p" class="max-w-3xl space-y-5" novalidate data-testid="promotion-form" @submit.prevent="save">
    <PageHeader :title="promotionId ? p.name : 'Nueva promoción'"><AppButton variant="secondary" to="/admin/promociones">Volver</AppButton><AppButton type="submit" data-testid="promotion-save">Guardar</AppButton></PageHeader>
    <div class="grid gap-4 rounded-[20px] border border-line bg-surface p-5 sm:grid-cols-2">
      <TextField v-model="p.name" label="Nombre" required :error="errors.name" testid="promotion-name" />
      <CheckboxField v-if="has('promotions.advancedRules')" v-model="p.automatic" label="Automática (sin código)" :error="errors.automatic" testid="promotion-automatic" />
      <TextField v-if="!p.automatic" :model-value="p.code ?? ''" label="Código de cupón" :error="errors.code" testid="promotion-code" @update:model-value="v => (p!.code = v.toUpperCase())" />
      <SelectField v-model="p.mode" label="Tipo" :options="[{ value: 'percentage', label: 'Porcentaje' }, { value: 'fixed', label: 'Monto fijo' }]" testid="promotion-mode" />
      <TextField v-model="valueText" :label="p.mode === 'percentage' ? 'Porcentaje (1–100)' : 'Monto ($)'" inputmode="decimal" :error="errors.value" testid="promotion-value" />
      <TextField v-model="minText" label="Compra mínima ($)" inputmode="decimal" :error="errors.minimumMinor" testid="promotion-minimum" />
      <TextField :model-value="day(p.startAt)" label="Inicio" type="date" @update:model-value="v => (p!.startAt = new Date(`${v}T00:00:00-05:00`).toISOString())" />
      <TextField :model-value="day(p.endAt)" label="Fin" type="date" :error="errors.endAt" @update:model-value="v => (p!.endAt = new Date(`${v}T23:59:59-05:00`).toISOString())" />
      <TextField v-if="has('promotions.advancedRules')" v-model="limitText" label="Límite de usos (opcional)" inputmode="numeric" />
      <SelectField v-model="p.status" label="Estado" :options="[{ value: 'draft', label: 'Borrador' }, { value: 'active', label: 'Activa' }, { value: 'disabled', label: 'Desactivada' }]" testid="promotion-status" />
    </div>
    <fieldset v-if="has('promotions.advancedRules')" class="space-y-3 rounded-[20px] border border-line bg-surface p-5"><legend class="px-1 text-sm font-semibold">Ámbito</legend>
      <SelectField v-model="scopeType" label="Aplica a" class="max-w-xs" :options="[{ value: 'all', label: 'Toda la tienda' }, { value: 'categories', label: 'Categorías seleccionadas' }, { value: 'products', label: 'Productos seleccionados' }]" testid="promotion-scope-type" />
      <template v-if="scopeType === 'products'"><CheckboxField v-for="x in products.data.value?.items.filter(x => x.status !== 'archived')" :key="x.id" :model-value="scopeIds.includes(x.id)" :label="x.name" :testid="`promotion-scope-product-${x.slug}`" @update:model-value="v => (scopeIds = v ? [...scopeIds, x.id] : scopeIds.filter(y => y !== x.id))" /></template>
      <template v-else-if="scopeType === 'categories'"><CheckboxField v-for="c in cats.data.value" :key="c.id" :model-value="scopeIds.includes(c.id)" :label="c.name" @update:model-value="v => (scopeIds = v ? [...scopeIds, c.id] : scopeIds.filter(x => x !== c.id))" /></template>
      <p v-if="errors.scope" class="text-xs text-danger">{{ errors.scope }}</p></fieldset>
    <InlineAlert v-if="preview" tone="info" title="Vista previa con caso sintético ($50.00 elegible)" testid="promotion-preview">{{ preview.reason === 'ok' ? `Descuento: ${formatMoney(preview.discountMinor)}` : ELIGIBILITY_MESSAGES[preview.reason] }}</InlineAlert>
  </form>
</template>
