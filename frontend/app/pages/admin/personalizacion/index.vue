<script setup lang="ts">
import { computed, definePageMeta, ref, useAppError, useCommerce, usePermissions, useResource, useSeoMeta, useToast, watch } from '#imports'
import { formatMoney, parseMoneyInput } from '~/core/utils/money'
import { formatDate } from '~/core/utils/format'
import { LOCAL_PREFIX, putFile } from '~/features/personalization/composables/localFiles'
import { ELEMENT_LABELS, PRODUCTION_LABELS, PRODUCTION_NEXT, TECHNIQUE_LABELS, type PersonalizationTemplate, type PriceRules, type ProductionStatus } from '~/features/personalization/domain/personalization'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Personalización' })
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const tab = ref<'jobs' | 'prices' | 'templates' | 'quotes'>('jobs')
const statusFilter = ref('')
const cfg = useResource(() => services.admin.personalization.get())
const jobs = useResource(() => services.admin.personalization.jobs(statusFilter.value || undefined), [statusFilter])
const quotes = useResource(() => services.admin.personalization.quotes())
const money = ref<Record<string, string>>({})
const vol = ref<{ min: number; pct: number }[]>([])
const freeFrom = ref(12)
const quoteFrom = ref(100)
const MONEY_KEYS: [keyof PriceRules, string][] = [['textMinor', 'Texto, nombre o iniciales (1 zona)'], ['iconMinor', 'Ícono de galería (1 zona)'], ['comboMinor', 'Texto + ícono en la misma zona'], ['extraZoneMinor', 'Cada zona adicional'], ['logoMinor', 'Logo propio por unidad'], ['artReviewMinor', 'Revisión de arte (una vez por pedido)']]
watch(() => cfg.data.value, (c) => {
  if (!c) return
  money.value = Object.fromEntries(MONEY_KEYS.map(([k]) => [k, ((c.rules[k] as number) / 100).toFixed(2)]))
  vol.value = c.rules.volume.map(v => ({ min: v.min, pct: v.bps / 100 })); freeFrom.value = c.rules.artReviewFreeFrom; quoteFrom.value = c.rules.quoteFrom
}, { immediate: true })
const notes = ref<Record<string, string>>({})
const busy = ref(false)
async function act(fn: () => Promise<unknown>, ok: string) { if (busy.value) return; busy.value = true; try { await fn(); toast.push(ok, 'success') } catch (e) { report(e) } finally { busy.value = false } }
function saveRules() {
  const parsed = Object.fromEntries(MONEY_KEYS.map(([k]) => [k, parseMoneyInput(money.value[k] ?? '')]))
  if (Object.values(parsed).some(v => v === null)) { toast.push('Revisa los montos (formato 5.00).', 'warning'); return }
  act(() => services.admin.personalization.saveRules({ ...(parsed as Record<string, number>), volume: vol.value.map(v => ({ min: v.min, bps: Math.round(v.pct * 100) })), artReviewFreeFrom: freeFrom.value, quoteFrom: quoteFrom.value } as PriceRules), 'Precios de personalización guardados')
}
const productName = (id: string) => cfg.data.value?.products.find(p => p.id === id)?.name ?? id
const meshes = ref<Record<string, string[]>>({})
const previewOpen = ref<Record<string, boolean>>({})
async function onModel(t: PersonalizationTemplate, e: Event) {
  const input = e.target as HTMLInputElement, f = input.files?.[0]; input.value = ''
  if (!f) return
  if (!/\.glb$/i.test(f.name) || f.size > 25 * 1024 * 1024) { toast.push('Sube un archivo .glb de hasta 25 MB.', 'warning'); return }
  try { t.modelUrl = `${LOCAL_PREFIX}${await putFile(f, f.name)}`; t.modelName = f.name; t.printMesh = undefined; previewOpen.value[t.productId] = true; toast.push('Modelo cargado. Revisa la vista previa y guarda la plantilla.', 'info') } catch (err) { report(err) }
}
function clearModel(t: PersonalizationTemplate) { t.modelUrl = undefined; t.modelName = undefined; t.printMesh = undefined; meshes.value[t.productId] = [] }
const tabs = computed(() => [['jobs', `Producción (${jobs.data.value?.length ?? 0})`], ['prices', 'Precios'], ['templates', 'Productos y zonas'], ['quotes', `Cotizaciones (${quotes.data.value?.length ?? 0})`]] as const)
</script>

<template>
  <div>
    <PageHeader title="Personalización" description="Estudio de diseño con vista 3D, precios por zona y elemento, cola de producción y cotizaciones por volumen." />
    <div class="mb-6 flex flex-wrap gap-2" role="tablist"><button v-for="t in tabs" :key="t[0]" type="button" role="tab" :aria-selected="tab === t[0]" :class="['rounded-full px-4 py-2 text-sm font-semibold', tab === t[0] ? 'bg-brand-gradient text-white' : 'border border-line hover:bg-subtle']" :data-testid="`perso-tab-${t[0]}`" @click="tab = t[0]">{{ t[1] }}</button></div>

    <section v-if="tab === 'jobs'" data-testid="perso-jobs">
      <SelectField v-model="statusFilter" label="Estado" placeholder="Todos" class="mb-4 max-w-xs" :options="Object.entries(PRODUCTION_LABELS).map(([value, label]) => ({ value, label }))" testid="jobs-status-filter" />
      <AsyncView :pending="jobs.pending.value" :error="jobs.error.value" @retry="jobs.refresh">
        <StateBlock v-if="!jobs.data.value?.length" title="Sin trabajos de personalización" text="Aparecen aquí cuando un cliente compra un producto personalizado." />
        <ul class="space-y-3">
          <li v-for="j in jobs.data.value" :key="j.id" class="grid gap-4 rounded-[20px] border border-line p-4 md:grid-cols-[96px_minmax(0,1fr)_260px]" :data-testid="`job-${j.id}`">
            <img v-if="j.design?.previewDataUrl" :src="j.design.previewDataUrl" alt="Vista previa del diseño" class="size-24 rounded-2xl object-cover">
            <div v-else class="size-24 rounded-2xl bg-subtle" />
            <div class="min-w-0 text-sm">
              <p class="font-bold"><NuxtLink :to="`/admin/pedidos/${j.orderId}`" class="hover:underline">{{ j.orderNumber }}</NuxtLink> · {{ j.quantity }} × {{ j.productName }} ({{ j.variantLabel }})</p>
              <p class="mt-1 text-muted">{{ j.design?.summary }}</p>
              <p class="mt-1 text-xs text-muted">Entrega de producción: {{ formatDate(j.dueDate) }}<template v-if="j.note"> · Nota: {{ j.note }}</template></p>
              <NuxtLink :to="`/admin/personalizacion/ficha/${j.orderId}`" class="mt-2 inline-flex text-xs font-semibold underline underline-offset-4" :data-testid="`job-sheet-${j.id}`">Ficha de taller (medidas y PDF)</NuxtLink>
              <div v-if="j.design?.elements.some(e => e.type === 'logo')" class="mt-2 flex gap-2"><img v-for="e in j.design.elements.filter(x => x.type === 'logo')" :key="e.id" :src="e.logoDataUrl" alt="Logo del cliente" class="h-12 rounded border border-line bg-white p-1"></div>
            </div>
            <div class="space-y-2">
              <StatusBadge :tone="j.status === 'ready' ? 'success' : j.status === 'rejected' ? 'danger' : j.status === 'art_review' || j.status === 'proof_sent' ? 'warning' : 'info'" :label="PRODUCTION_LABELS[j.status]" />
              <template v-if="can('orders.fulfill') && PRODUCTION_NEXT[j.status].length">
                <TextField v-if="j.status === 'art_review' || j.status === 'proof_sent'" v-model="notes[j.id]" label="Nota para el cliente" :testid="`job-note-${j.id}`" />
                <div class="flex flex-wrap gap-2"><AppButton v-for="n in PRODUCTION_NEXT[j.status]" :key="n" size="sm" :variant="n === 'rejected' ? 'ghost' : 'secondary'" :disabled="busy" :data-testid="`job-${j.id}-${n}`" @click="act(() => services.admin.personalization.advanceJob(j.id, n as ProductionStatus, notes[j.id]), `Trabajo: ${PRODUCTION_LABELS[n as ProductionStatus]}`)">{{ PRODUCTION_LABELS[n as ProductionStatus] }}</AppButton></div>
              </template>
            </div>
          </li>
        </ul>
      </AsyncView>
    </section>

    <section v-else-if="tab === 'prices'" class="max-w-3xl space-y-5" data-testid="perso-prices">
      <div class="grid gap-3 sm:grid-cols-2"><TextField v-for="[k, label] in MONEY_KEYS" :key="k" v-model="money[k]" :label="`${label} ($)`" inputmode="decimal" :testid="`price-${k}`" /></div>
      <div class="grid gap-3 sm:grid-cols-2"><TextField :model-value="String(freeFrom)" label="Revisión de arte gratis desde (unidades)" inputmode="numeric" testid="price-free-from" @update:model-value="v => (freeFrom = Number(v) || 0)" /><TextField :model-value="String(quoteFrom)" label="Cotización obligatoria desde (unidades)" inputmode="numeric" testid="price-quote-from" @update:model-value="v => (quoteFrom = Number(v) || 0)" /></div>
      <fieldset class="space-y-2"><legend class="text-sm font-semibold">Descuento por volumen (sobre la personalización)</legend>
        <div v-for="(v, i) in vol" :key="i" class="grid grid-cols-[1fr_1fr_auto] items-end gap-2"><TextField :model-value="String(v.min)" label="Desde (unidades)" inputmode="numeric" @update:model-value="x => (v.min = Number(x) || 0)" /><TextField :model-value="String(v.pct)" label="Descuento %" inputmode="decimal" @update:model-value="x => (v.pct = Number(x) || 0)" /><AppButton size="sm" variant="ghost" @click="vol.splice(i, 1)">Quitar</AppButton></div>
        <AppButton size="sm" variant="secondary" data-testid="volume-add" @click="vol.push({ min: 100, pct: 30 })">Agregar tramo</AppButton>
      </fieldset>
      <AppButton :disabled="!can('products.write') || busy" data-testid="prices-save" @click="saveRules">Guardar precios</AppButton>
      <p class="text-xs text-muted">Los precios se congelan en cada diseño al agregarlo al carrito y en el pedido. Texto + ícono en una misma zona usa el precio combinado.</p>
    </section>

    <section v-else-if="tab === 'templates'" class="space-y-4" data-testid="perso-templates">
      <article v-for="t in cfg.data.value?.templates" :key="t.productId" class="space-y-3 rounded-[20px] border border-line p-4" :data-testid="`template-${t.productId}`">
        <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="text-lg font-bold">{{ productName(t.productId) }}</h2><CheckboxField v-model="t.enabled" label="Personalizable en la tienda" :testid="`template-enabled-${t.productId}`" /></div>
        <div class="grid gap-3 sm:grid-cols-3">
          <SelectField v-model="t.technique" label="Técnica" :options="Object.entries(TECHNIQUE_LABELS).map(([value, label]) => ({ value, label }))" />
          <TextField :model-value="String(t.leadTimeDays)" label="Días de producción" inputmode="numeric" @update:model-value="v => (t.leadTimeDays = Math.max(0, Number(v) || 0))" />
          <div class="text-sm"><p class="font-semibold">Modelo 3D (.glb)</p><p class="truncate text-xs text-muted" :data-testid="`template-model-name-${t.productId}`">{{ t.modelUrl ? (t.modelName ?? t.modelUrl) : 'Forma generada automáticamente' }}</p><label class="mt-1 inline-flex cursor-pointer text-xs font-semibold underline">Subir GLB<input type="file" accept=".glb,model/gltf-binary" class="sr-only" :data-testid="`template-model-${t.productId}`" @change="onModel(t, $event)"></label><button v-if="t.modelUrl" type="button" class="ml-3 text-xs underline" :data-testid="`template-model-remove-${t.productId}`" @click="clearModel(t)">Quitar</button><button type="button" class="ml-3 text-xs underline" :data-testid="`template-preview-${t.productId}`" @click="previewOpen[t.productId] = !previewOpen[t.productId]">{{ previewOpen[t.productId] ? 'Ocultar vista 3D' : 'Ver en 3D' }}</button></div>
        </div>
        <div v-if="previewOpen[t.productId]" class="grid gap-3 md:grid-cols-[minmax(0,1fr)_240px]">
          <ModelPreview :tpl="t" @meshes="n => (meshes[t.productId] = n)" />
          <div v-if="t.modelUrl" class="space-y-3">
            <SelectField :model-value="t.printMesh ?? ''" label="Malla imprimible" placeholder="Automática" :options="(meshes[t.productId] ?? []).map(m => ({ value: m, label: m }))" :testid="`template-mesh-${t.productId}`" @update:model-value="v => (t.printMesh = v || undefined)" />
            <TextField :model-value="String(t.modelRotationY ?? 0)" label="Girar modelo (grados)" inputmode="numeric" :testid="`template-rotation-${t.productId}`" @update:model-value="v => (t.modelRotationY = Number(v) || 0)" />
            <p class="text-xs text-muted">Las zonas se ubican sobre el mapa UV de la malla imprimible (0–1). Ajusta la posición de cada zona abajo.</p>
          </div>
        </div>
        <div v-for="z in t.zones" :key="z.id" class="grid gap-2 rounded-2xl bg-subtle p-3 sm:grid-cols-4">
          <TextField v-model="z.name" label="Zona" /><TextField :model-value="String(z.maxChars)" label="Máx. caracteres" inputmode="numeric" @update:model-value="v => (z.maxChars = Number(v) || 0)" />
          <TextField :model-value="String(z.widthMm)" label="Ancho (mm)" inputmode="numeric" @update:model-value="v => (z.widthMm = Number(v) || 1)" /><TextField :model-value="String(z.heightMm)" label="Alto (mm)" inputmode="numeric" @update:model-value="v => (z.heightMm = Number(v) || 1)" />
          <TextField v-for="k in (['u0', 'u1', 'v0', 'v1'] as const)" :key="k" :model-value="String(z[k])" :label="`Posición ${k.toUpperCase()} (0–1)`" inputmode="decimal" :testid="`zone-${z.id}-${k}-${t.productId}`" @update:model-value="v => (z[k] = Math.min(1, Math.max(0, Number(v) || 0)))" />
          <div class="flex flex-wrap gap-x-4 sm:col-span-4"><CheckboxField v-for="(label, type) in ELEMENT_LABELS" :key="type" :model-value="z.allowed.includes(type)" :label="label" @update:model-value="on => (z.allowed = on ? [...z.allowed, type] : z.allowed.filter(x => x !== type))" /></div>
        </div>
        <AppButton size="sm" :disabled="!can('products.write') || busy" :data-testid="`template-save-${t.productId}`" @click="act(() => services.admin.personalization.saveTemplate(JSON.parse(JSON.stringify(t))), 'Plantilla guardada')">Guardar plantilla</AppButton>
      </article>
      <p class="text-xs text-muted">En el GLB, nombra la malla imprimible "print" o "etiqueta" para aplicar el diseño sobre ella. En esta demo los modelos se guardan solo en este navegador.</p>
    </section>

    <section v-else data-testid="perso-quotes">
      <StateBlock v-if="!quotes.data.value?.length" title="Sin solicitudes" text="Las empresas solicitan cotización desde el estudio de personalización." />
      <DataTable v-else caption="Cotizaciones" :columns="[{ key: 'c', label: 'Empresa' }, { key: 'p', label: 'Producto' }, { key: 'q', label: 'Cantidad' }, { key: 's', label: 'Estado' }, { key: 'a', label: 'Precio unitario' }]" :rows="quotes.data.value" :row-key="r => r.id" testid="quotes-table">
        <template #cell-c="{ row }"><span class="font-semibold">{{ row.company }}</span><span class="block text-xs text-muted">{{ row.contactName }} · {{ row.email }}</span><span v-if="row.notes" class="block text-xs text-muted">{{ row.notes }}</span></template>
        <template #cell-p="{ row }">{{ productName(row.productId) }}</template>
        <template #cell-q="{ row }">{{ row.quantity }}</template>
        <template #cell-s="{ row }"><SelectField :model-value="row.status" label="Estado" :options="[{ value: 'new', label: 'Nueva' }, { value: 'quoted', label: 'Cotizada' }, { value: 'won', label: 'Ganada' }, { value: 'lost', label: 'Perdida' }]" @update:model-value="v => act(() => services.admin.personalization.updateQuote(row.id, { status: v as typeof row.status, quotedUnitMinor: row.quotedUnitMinor }), 'Cotización actualizada')" /></template>
        <template #cell-a="{ row }"><TextField :model-value="row.quotedUnitMinor ? formatMoney(row.quotedUnitMinor).replace('$', '') : ''" label="USD" inputmode="decimal" @update:model-value="v => (row.quotedUnitMinor = parseMoneyInput(v) ?? undefined)" /></template>
      </DataTable>
    </section>
  </div>
</template>
