<script setup lang="ts">
import { computed, navigateTo, onBeforeRouteLeave, onMounted, ref, useAppError, useAssets, useCommerce, usePermissions, useResource, useToast, watch } from '#imports'
import { defineProps } from 'vue'
import { parseMoneyInput, toMoneyInput } from '~/core/utils/money'
import { slugify } from '~/core/utils/format'
import { comboKey, generateCombinations, normalizeSku, PRODUCT_STATUS_LABELS, type Product } from '~/features/products/domain/product'
import { available } from '~/features/inventory/domain/inventory'
const props = defineProps<{ productId?: string }>()
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const assetsMap = useAssets()
const assets = computed(() => [...assetsMap.value.values()])
const cats = useResource(() => services.admin.categories.list())
const cols = useResource(() => services.admin.collections.list())
const form = ref<Product | null>(null)
const prices = ref<Record<string, string>>({})
const stock = ref<Record<string, string>>({})
const inventory = ref<{ variantId: string; onHand: number; reserved: number; locationId: string }[]>([])
const errors = ref<Record<string, string>>({})
const busy = ref(false)
const dirty = ref(false)
const optionsText = ref<{ name: string; values: string }[]>([])
const isNew = !props.productId
onMounted(async () => {
  if (props.productId) {
    try { const r = await services.admin.products.get(props.productId); form.value = r.product; inventory.value = r.inventory } catch (e) { report(e); return }
  } else {
    const id = `p_${Date.now().toString(36)}`
    const at = services.clock.nowIso()
    form.value = { id, storeId: services.storeId, slug: '', name: '', description: '', highlights: [], categoryIds: [], collectionIds: [], assetIds: [], options: [], variants: [{ id: `${id}-v0`, productId: id, sku: '', optionValues: {}, priceMinor: 0, active: true, inventoryPolicy: 'deny' }], status: 'draft', taxCategory: 'standard', seo: { indexable: true }, lowStockThreshold: 5, featured: false, createdAt: at, updatedAt: at }
  }
  optionsText.value = form.value!.options.map(o => ({ name: o.name, values: o.values.join(', ') }))
  form.value!.variants.forEach(v => { prices.value[v.id] = toMoneyInput(v.priceMinor) })
  watch([form, prices, stock, optionsText], () => { dirty.value = true }, { deep: true })
})
function regenerate() {
  if (!form.value) return
  try {
    const options = optionsText.value.filter(o => o.name.trim()).map(o => ({ name: o.name.trim(), values: [...new Set(o.values.split(',').map(v => v.trim()).filter(Boolean))] }))
    const combos = generateCombinations(options)
    const p = form.value
    const existing = new Map(p.variants.map(v => [comboKey(v.optionValues), v]))
    const oldCombos = p.options.length ? generateCombinations(p.options) : [{}]
    const newKeys = new Set(combos.map(comboKey))
    const used = new Set<string>()
    const renamed = (i: number) => { if (oldCombos.length !== combos.length) return undefined; const old = existing.get(comboKey(oldCombos[i] ?? {})); return old && !used.has(old.id) && !newKeys.has(comboKey(old.optionValues)) ? old : undefined }
    const previous = p.variants
    p.options = options
    p.variants = combos.map((c, i) => { const hit = existing.get(comboKey(c)) ?? renamed(i); if (hit) { used.add(hit.id); return { ...hit, optionValues: c } } return { id: `${p.id}-g${Date.now().toString(36)}${i}`, productId: p.id, sku: normalizeSku(`${(p.slug || 'SKU').slice(0, 6)}-${Object.values(c).map(v => slugify(v).replace(/-/g, '').slice(0, 4)).join('-')}`), optionValues: c, priceMinor: previous[0]?.priceMinor ?? 0, active: true, inventoryPolicy: 'deny' as const } })
    const withStock = previous.filter(v => !used.has(v.id) && (inventory.value.find(x => x.variantId === v.id)?.onHand ?? 0) > 0)
    if (withStock.length) { p.variants.push(...withStock.map(v => ({ ...v, active: false, optionValues: { ...v.optionValues, Estado: 'Retirada' } }))); toast.push(`${withStock.length} variante(s) con stock se conservaron desactivadas para no perder el inventario.`, 'warning') }
    p.variants.forEach(v => { prices.value[v.id] ??= toMoneyInput(v.priceMinor) })
    errors.value = {}
  } catch (e) { errors.value = { options: (e as Error).message } }
}
async function save() {
  if (!form.value || busy.value) return
  const p = form.value
  if (!p.slug) p.slug = slugify(p.name)
  const priceErr: Record<string, string> = {}
  p.variants.forEach((v, i) => { const m = parseMoneyInput(prices.value[v.id] ?? ''); if (m === null) priceErr[`variants.${i}.price`] = 'Precio inválido (ej. 12.50)'; else v.priceMinor = m })
  if (Object.keys(priceErr).length) { errors.value = priceErr; return }
  busy.value = true; errors.value = {}
  try {
    const saved = await services.admin.products.save(p, Object.fromEntries(Object.entries(stock.value).map(([k, v]) => [k, Number(v) || 0])))
    dirty.value = false
    toast.push('Producto guardado', 'success')
    if (isNew) navigateTo(`/admin/productos/${saved.id}`)
  } catch (e) { errors.value = report(e) } finally { busy.value = false }
}
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter(x => x !== id) : [...list, id])
onBeforeRouteLeave(() => (dirty.value && !busy.value ? window.confirm('Hay cambios sin guardar. ¿Salir de todos modos?') : true))
</script>

<template>
  <form v-if="form" class="space-y-6" novalidate data-testid="product-form" @submit.prevent="save">
    <PageHeader :title="isNew ? 'Nuevo producto' : form.name" description="Los cambios se publican en la tienda al guardar con estado Activo.">
      <AppButton variant="secondary" to="/admin/productos">Volver</AppButton>
      <AppButton v-if="!isNew && form.status === 'active'" variant="secondary" :to="`/producto/${form.slug}`">Ver en tienda</AppButton>
      <AppButton type="submit" :loading="busy" :disabled="!can('products.write')" data-testid="product-save">Guardar</AppButton>
    </PageHeader>
    <InlineAlert v-if="Object.keys(errors).length" tone="danger" testid="product-errors"><ul><li v-for="(m, k) in errors" :key="k">{{ m }}</li></ul></InlineAlert>
    <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div class="space-y-6">
        <section class="space-y-4 rounded-[20px] border border-line bg-surface p-5"><h2 class="font-semibold">Datos básicos</h2>
          <TextField v-model="form.name" label="Nombre" required :error="errors.name" testid="product-name" />
          <TextField v-model="form.slug" label="Slug (URL)" :error="errors.slug" hint="Se genera del nombre si lo dejas vacío." testid="product-slug" />
          <TextField v-model="form.description" label="Descripción" multiline :error="errors.description" testid="product-description" />
        </section>
        <section class="space-y-4 rounded-[20px] border border-line bg-surface p-5" data-testid="variant-editor"><h2 class="font-semibold">Opciones y variantes</h2>
          <div v-for="(o, i) in optionsText" :key="i" class="grid gap-2 sm:grid-cols-[180px_1fr_auto] sm:items-end"><TextField v-model="o.name" label="Opción" :testid="`option-name-${i}`" /><TextField v-model="o.values" label="Valores (separados por coma)" :testid="`option-values-${i}`" /><AppButton variant="ghost" size="sm" @click="optionsText.splice(i, 1)">Quitar</AppButton></div>
          <p v-if="errors.options" class="text-xs text-danger" role="alert">{{ errors.options }}</p>
          <div class="flex gap-2"><AppButton variant="secondary" size="sm" data-testid="option-add" @click="optionsText.push({ name: '', values: '' })">Agregar opción</AppButton><AppButton variant="secondary" size="sm" data-testid="variants-generate" @click="regenerate">Generar variantes</AppButton></div>
          <div class="overflow-x-auto"><table class="w-full min-w-[640px] text-sm"><thead><tr class="text-left text-xs uppercase text-muted"><th class="py-2">Variante</th><th>SKU</th><th>Precio ($)</th><th>Imagen</th><th>{{ isNew ? 'Stock inicial' : 'Disponible' }}</th><th>Activa</th></tr></thead>
            <tbody><tr v-for="(v, i) in form.variants" :key="v.id" class="border-t border-line">
              <td class="py-2 pr-2">{{ Object.values(v.optionValues).join(' / ') || 'Estándar' }}</td>
              <td class="pr-2"><input v-model="v.sku" class="min-h-9 w-36 rounded border border-line px-2 font-mono text-xs" :aria-label="`SKU variante ${i + 1}`" :aria-invalid="!!errors[`variants.${i}.sku`]" :data-testid="`variant-sku-${i}`"><p v-if="errors[`variants.${i}.sku`]" class="text-xs text-danger">{{ errors[`variants.${i}.sku`] }}</p></td>
              <td class="pr-2"><input v-model="prices[v.id]" inputmode="decimal" class="min-h-9 w-24 rounded border border-line px-2" :aria-label="`Precio variante ${i + 1}`" :data-testid="`variant-price-${i}`"><p v-if="errors[`variants.${i}.price`]" class="text-xs text-danger">{{ errors[`variants.${i}.price`] }}</p></td>
              <td class="pr-2"><select v-model="v.assetId" class="min-h-9 max-w-36 rounded border border-line px-1 text-xs" :aria-label="`Imagen variante ${i + 1}`"><option :value="undefined">Del producto</option><option v-for="a in assets.filter(x => form!.assetIds.includes(x.id))" :key="a.id" :value="a.id">{{ a.name }}</option></select></td>
              <td class="pr-2"><input v-if="isNew || !inventory.some(x => x.variantId === v.id)" v-model="stock[v.id]" inputmode="numeric" class="min-h-9 w-16 rounded border border-line px-2" :aria-label="`Stock inicial variante ${i + 1}`" :data-testid="`variant-stock-${i}`"><span v-else>{{ available(inventory.find(x => x.variantId === v.id)!) }}</span></td>
              <td><input v-model="v.active" type="checkbox" class="size-4" :aria-label="`Variante ${i + 1} activa`"></td>
            </tr></tbody></table></div>
        </section>
        <section class="space-y-3 rounded-[20px] border border-line bg-surface p-5" data-testid="product-media"><h2 class="font-semibold">Imágenes</h2>
          <div class="grid grid-cols-4 gap-3 sm:grid-cols-6"><button v-for="a in assets" :key="a.id" type="button" :class="['overflow-hidden rounded border-2', form.assetIds.includes(a.id) ? 'border-primary' : 'border-transparent opacity-60']" :aria-pressed="form.assetIds.includes(a.id)" :aria-label="a.altText || a.name" :data-testid="`product-asset-${a.id}`" @click="form.assetIds = toggle(form.assetIds, a.id)"><ResponsiveImage :asset-id="a.id" sizes="100px" /></button></div>
          <p class="text-xs text-muted">Sube nuevas imágenes en <NuxtLink to="/admin/medios" class="underline">Medios</NuxtLink>. La primera seleccionada es la principal.</p>
        </section>
      </div>
      <aside class="space-y-6">
        <section class="space-y-3 rounded-[20px] border border-line bg-surface p-5"><h2 class="font-semibold">Publicación</h2>
          <SelectField v-model="form.status" label="Estado" :options="Object.entries(PRODUCT_STATUS_LABELS).map(([value, label]) => ({ value, label }))" :error="errors.status" testid="product-status" />
          <CheckboxField v-model="form.featured" label="Destacado en portada" />
          <TextField :model-value="String(form.lowStockThreshold)" label="Umbral de stock bajo" inputmode="numeric" @update:model-value="v => (form!.lowStockThreshold = Math.max(0, Math.floor(Number(v) || 0)))" />
          <SelectField v-model="form.taxCategory" label="Categoría fiscal (demo)" :options="[{ value: 'standard', label: 'Estándar (demo)' }, { value: 'food', label: 'Alimentos (demo)' }]" />
        </section>
        <section class="space-y-2 rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="font-semibold">Categorías</h2>
          <CheckboxField v-for="c in cats.data.value" :key="c.id" :model-value="form.categoryIds.includes(c.id)" :label="c.name" @update:model-value="form.categoryIds = toggle(form.categoryIds, c.id)" />
          <h2 class="pt-2 font-semibold">Colecciones</h2>
          <CheckboxField v-for="c in cols.data.value" :key="c.id" :model-value="form.collectionIds.includes(c.id)" :label="c.name" @update:model-value="form.collectionIds = toggle(form.collectionIds, c.id)" />
        </section>
        <section class="space-y-3 rounded-[20px] border border-line bg-surface p-5"><h2 class="font-semibold">SEO</h2>
          <TextField :model-value="form.seo.title ?? ''" label="Título SEO" :maxlength="70" @update:model-value="v => (form!.seo.title = v)" />
          <TextField :model-value="form.seo.description ?? ''" label="Descripción SEO" multiline :rows="3" :maxlength="200" @update:model-value="v => (form!.seo.description = v)" />
        </section>
      </aside>
    </div>
  </form>
  <AsyncView v-else :pending="true" :error="null" />
</template>
