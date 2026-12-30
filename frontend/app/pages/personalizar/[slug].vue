<script setup lang="ts">
import { computed, navigateTo, onMounted, reactive, ref, useAppError, useCommerce, useHead, useRoute, useSeoMeta, useToast, watch } from '#imports'
import { Copy, Image as ImageIcon, MessageCircle, RotateCcw, Share2, Shapes, Trash2, Type, Upload } from 'lucide-vue-next'
import { formatMoney } from '~/core/utils/money'
import { designBaseUnitMinor, ELEMENT_LABELS, ICONS, TECHNIQUE_LABELS, unitForQuantity, validateDesign, volumeBps, type DesignElement, type ElementType, type PersonalizationTemplate, type PriceRules } from '~/features/personalization/domain/personalization'
import { paintDesign, prepareLogo } from '~/features/personalization/composables/designCanvas'
import { putFile } from '~/features/personalization/composables/localFiles'
import { decodeDesign, encodeDesign } from '~/features/personalization/composables/shareDesign'
import { useCartStore } from '~/stores/cart'
const route = useRoute()
const slug = String(route.params.slug)
const { services } = useCommerce()
const { report } = useAppError()
const toast = useToast()
const cart = useCartStore()
const COLORS: Record<string, string> = { terracota: '#C0603A', salvia: '#9CAF88', negro: '#2B2B2E', arena: '#D8C3A5' }
const PALETTE = ['#1A1A1A', '#FFFFFF', '#B8642F', '#2B1D16', '#3B5B7A', '#4F6B4A', '#9A2B2B', '#C9A227']
const product = ref<Awaited<ReturnType<typeof services.storefront.product>>['product'] | null>(null)
const tpl = ref<PersonalizationTemplate | null>(null)
const rules = ref<PriceRules | null>(null)
const failed = ref('')
const variantId = ref('')
const elements = ref<DesignElement[]>([])
const zoneId = ref('')
const selectedId = ref<string>()
const qty = ref(1)
const accepted = ref(false)
const busy = ref(false)
const no3d = ref(false)
const viewer = ref<{ setView: (v: 'front' | 'back' | 'side') => void; snapshot: () => string | undefined } | null>(null)
const texture = ref<HTMLCanvasElement | null>(null)
const version = ref(0)
const logoError = ref('')
const share = reactive({ open: false, url: '', droppedLogos: false, busy: false, fromLink: false })
const b2b = reactive({ open: false, company: '', contactName: '', email: '', notes: '', sent: false })
useHead({ link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Caveat:wght@600&family=Playfair+Display:wght@600&family=Space+Mono:wght@700&display=swap' }] })

const variant = computed(() => product.value?.variants.find(v => v.id === variantId.value))
const zone = computed(() => tpl.value?.zones.find(z => z.id === zoneId.value))
const zoneEls = computed(() => elements.value.filter(e => e.zoneId === zoneId.value))
const selected = computed(() => elements.value.find(e => e.id === selectedId.value))
const baseColor = computed(() => (tpl.value?.shape === 'bag' ? '#B48A5A' : COLORS[(Object.values(variant.value?.optionValues ?? {})[0] ?? '').toLowerCase()] ?? '#E8E4DD'))
const errors = computed(() => (tpl.value ? validateDesign(elements.value, tpl.value) : []))
const baseUnit = computed(() => (rules.value ? designBaseUnitMinor(elements.value, rules.value) : 0))
const pUnit = computed(() => (rules.value ? unitForQuantity(baseUnit.value, qty.value, rules.value) : 0))
const hasLogo = computed(() => elements.value.some(e => e.type === 'logo'))
const artFee = computed(() => (rules.value && hasLogo.value && qty.value < rules.value.artReviewFreeFrom ? rules.value.artReviewMinor : 0))
const total = computed(() => ((variant.value?.priceMinor ?? 0) + pUnit.value) * qty.value + artFee.value)
const editingLine = computed(() => (typeof route.query.linea === 'string' ? cart.lines.find(l => `${l.variantId}::${l.designId}` === route.query.linea) : undefined))
const needsQuote = computed(() => !!rules.value && qty.value >= rules.value.quoteFrom)
const available = computed(() => (variant.value ? product.value?.availability[variant.value.id] ?? 0 : 0))
useSeoMeta({ title: () => `Personalizar ${product.value?.name ?? ''}`, robots: 'noindex' })

onMounted(async () => {
  try {
    const p = await services.storefront.product(slug)
    const cfg = await services.storefront.personalization(p.product.id)
    if (!cfg) { failed.value = 'Este producto no admite personalización.'; return }
    product.value = p.product; tpl.value = cfg.template; rules.value = cfg.rules
    zoneId.value = cfg.template.zones[0]?.id ?? ''
    variantId.value = typeof route.query.variante === 'string' && p.product.variants.some(v => v.id === route.query.variante) ? route.query.variante : p.product.variants.find(v => v.active)?.id ?? ''
    if (typeof route.query.diseno === 'string') {
      const d = await services.storefront.design(route.query.diseno).catch(() => null)
      if (d && d.productId === p.product.id) { elements.value = structuredClone(d.elements); variantId.value = d.variantId; qty.value = editingLine.value?.quantity ?? 1 }
    }
    const code = location.hash.startsWith('#d=') ? location.hash.slice(3) : ''
    if (code && typeof route.query.diseno !== 'string') {
      const shared = await decodeDesign(code)
      if (shared) { elements.value = shared.elements.filter(e => cfg.template.zones.some(z => z.id === e.zoneId)); if (p.product.variants.some(v => v.id === shared.variantId && v.active)) variantId.value = shared.variantId; share.fromLink = true }
      else toast.push('El enlace del diseño no es válido; empieza uno nuevo.', 'warning')
    }
    texture.value = document.createElement('canvas')
    await Promise.all(cfg.template.fonts.map(f => document.fonts.load(`600 40px "${f}"`).catch(() => null)))
    await repaint()
  } catch (e) { failed.value = 'No pudimos cargar el producto.'; report(e) }
})
async function repaint() { if (!tpl.value || !texture.value) return; await paintDesign(texture.value, tpl.value, elements.value, baseColor.value, zoneId.value); version.value++ }
watch([elements, baseColor, zoneId], repaint, { deep: true })

function add(type: ElementType, extra: Partial<DesignElement> = {}) {
  if (!zone.value) return
  const el: DesignElement = { id: `el${Date.now().toString(36)}`, type, zoneId: zone.value.id, x: 0.5, y: 0.5, scale: 0.8, rotation: 0, ...(type === 'text' ? { text: 'Tu texto', font: tpl.value!.fonts[0] } : type === 'initials' ? { text: 'ABC', font: 'Playfair Display' } : {}), color: '#1A1A1A', ...extra }
  elements.value.push(el); selectedId.value = el.id
}
async function onLogo(e: Event) {
  const input = e.target as HTMLInputElement, file = input.files?.[0]; input.value = ''
  if (!file) return
  const r = await prepareLogo(file); logoError.value = r.error ?? ''
  if (!r.dataUrl) return
  const logoFileId = await putFile(file, file.name).catch(() => undefined)
  add('logo', { logoDataUrl: r.dataUrl, logoFileId, logoName: file.name, logoW: r.width, logoH: r.height, scale: 0.7 })
}
function move(id: string, x: number, y: number) { const el = elements.value.find(e => e.id === id); if (el) Object.assign(el, { x, y }) }
function removeSelected() { elements.value = elements.value.filter(e => e.id !== selectedId.value); selectedId.value = undefined }

async function addToCart() {
  if (busy.value || !variant.value || errors.value.length || !accepted.value) return
  const own = editingLine.value?.variantId === variant.value.id ? editingLine.value.quantity : 0
  if (cart.quantityOf(variant.value.id) - own + qty.value > available.value) { toast.push(`Solo hay ${available.value} unidades disponibles.`, 'warning'); return }
  busy.value = true
  try {
    const preview = viewer.value?.snapshot()
    const d = await services.storefront.saveDesign({ productId: product.value!.id, variantId: variant.value.id, elements: JSON.parse(JSON.stringify(elements.value)) as DesignElement[], previewDataUrl: preview && preview.length < 200_000 ? preview : undefined })
    if (editingLine.value) cart.remove(`${editingLine.value.variantId}::${editingLine.value.designId}`)
    cart.add(d.variantId, qty.value, variant.value.priceMinor, d.id)
    toast.push('Diseño guardado y agregado al carrito', 'success')
    navigateTo('/carrito')
  } catch (e) { report(e) } finally { busy.value = false }
}
async function openShare() {
  if (share.busy || !variant.value || !elements.value.length) return
  share.busy = true
  try {
    const { code, droppedLogos } = await encodeDesign(variant.value.id, JSON.parse(JSON.stringify(elements.value)) as DesignElement[])
    share.url = `${location.origin}/personalizar/${slug}#d=${code}`; share.droppedLogos = droppedLogos; share.open = true
  } catch (e) { report(e) } finally { share.busy = false }
}
const shareText = computed(() => `Mira mi diseño de ${product.value?.name ?? 'producto'} personalizado: ${share.url}`)
const whatsappUrl = computed(() => `https://wa.me/?text=${encodeURIComponent(shareText.value)}`)
async function copyShare() { try { await navigator.clipboard.writeText(share.url); toast.push('Enlace copiado', 'success') } catch { toast.push('No pudimos copiar; mantén presionado el enlace para copiarlo.', 'warning') } }
async function nativeShare() { try { await navigator.share({ title: product.value?.name, text: shareText.value }) } catch { /* cancelled */ } }
const canNativeShare = computed(() => import.meta.client && typeof navigator.share === 'function')
async function sendQuote() {
  try { await services.storefront.requestB2BQuote({ company: b2b.company, contactName: b2b.contactName, email: b2b.email, productId: product.value!.id, quantity: qty.value, notes: b2b.notes }); b2b.sent = true; toast.push('Solicitud de cotización enviada (demo)', 'success') } catch (e) { report(e) }
}
</script>

<template>
  <div class="pb-4">
    <StateBlock v-if="failed" :title="failed" text="Vuelve al catálogo para elegir otro producto." action-label="Ver catálogo" action-to="/catalogo" />
    <div v-else-if="product && tpl" class="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" data-testid="personalizer">
      <section class="lg:sticky lg:top-28 lg:self-start" aria-label="Vista previa">
        <div class="relative h-[420px] overflow-hidden rounded-[24px] bg-gradient-to-b from-subtle to-surface sm:h-[560px]">
          <ClientOnly><ProductViewer3D v-if="!no3d" ref="viewer" :shape="tpl.shape" :model-url="tpl.modelUrl" :print-mesh="tpl.printMesh" :rotation-y="tpl.modelRotationY" :base-color="baseColor" :texture="texture" :version="version" @unsupported="no3d = true" @model-error="toast.push('No pudimos abrir el modelo 3D; mostramos una forma aproximada.', 'warning')" /></ClientOnly>
          <div v-if="no3d" class="grid h-full place-items-center p-6" data-testid="viewer-2d"><img v-if="version" :key="version" :src="texture?.toDataURL()" alt="Vista plana de tu diseño" class="max-h-full rounded-xl shadow"></div>
          <div class="glass absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full p-1 [--b-surface:rgba(255,255,255,.75)]" role="group" aria-label="Vistas">
            <button v-for="v in ([['front', 'Frente'], ['side', 'Lado'], ['back', 'Atrás']] as const)" :key="v[0]" type="button" class="rounded-full px-4 py-2 text-xs font-bold text-text hover:bg-white" :data-testid="`view-${v[0]}`" @click="viewer?.setView(v[0])">{{ v[1] }}</button>
          </div>
          <span class="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-bold text-text"><RotateCcw class="mr-1 inline size-3" aria-hidden="true" />Arrastra para girar</span>
        </div>
        <p class="mt-2 text-xs text-muted">Vista aproximada. El {{ TECHNIQUE_LABELS[tpl.technique].toLowerCase() }} final puede variar un poco de tamaño y posición.</p>
      </section>

      <section class="space-y-6" aria-label="Opciones de personalización">
        <InlineAlert v-if="share.fromLink" tone="info" testid="shared-design-banner">Abriste un diseño compartido. Puedes comprarlo así o cambiar lo que quieras.</InlineAlert>
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">{{ TECHNIQUE_LABELS[tpl.technique] }}</p>
          <h1 class="mt-1 text-4xl font-bold text-text sm:text-5xl">{{ product.name }}</h1>
          <p class="mt-2 text-sm text-muted">Producción: {{ tpl.leadTimeDays }} día(s) hábil(es) adicionales.</p>
        </div>
        <div v-for="o in product.options" :key="o.name">
          <p class="mb-2 text-sm font-semibold">{{ o.name }}</p>
          <div class="flex flex-wrap gap-2"><button v-for="v in o.values" :key="v" type="button" :class="['min-h-11 rounded-2xl border-2 px-4 text-sm font-semibold', variant?.optionValues[o.name] === v ? 'border-text' : 'border-line hover:border-text/40']" :data-testid="`studio-option-${v}`" @click="variantId = product.variants.find(x => x.active && Object.entries({ ...variant?.optionValues, [o.name]: v }).every(([k, val]) => x.optionValues[k] === val))?.id ?? variantId">{{ v }}</button></div>
        </div>
        <div>
          <p class="mb-2 text-sm font-semibold">Zona</p>
          <div class="flex flex-wrap gap-2" role="tablist"><button v-for="z in tpl.zones" :key="z.id" type="button" role="tab" :aria-selected="z.id === zoneId" :class="['rounded-full px-4 py-2 text-sm font-semibold', z.id === zoneId ? 'bg-brand-gradient text-on-primary' : 'border border-line hover:border-text/40']" :data-testid="`studio-zone-${z.id}`" @click="zoneId = z.id; viewer?.setView(z.id === 'back' ? 'back' : 'front')">{{ z.name }}<span v-if="elements.some(e => e.zoneId === z.id)" class="ml-1">•</span></button></div>
        </div>
        <div v-if="zone" class="space-y-4 rounded-[20px] border border-line p-4">
          <div class="flex flex-wrap gap-2">
            <AppButton v-if="zone.allowed.includes('text')" size="sm" variant="secondary" data-testid="add-text" @click="add('text')"><Type class="size-4" aria-hidden="true" />Texto</AppButton>
            <AppButton v-if="zone.allowed.includes('initials')" size="sm" variant="secondary" data-testid="add-initials" @click="add('initials')">Iniciales</AppButton>
            <label v-if="zone.allowed.includes('logo')" class="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-pill border border-text/15 px-3 text-sm font-semibold hover:bg-subtle" data-testid="add-logo"><Upload class="size-4" aria-hidden="true" />Logo<input type="file" accept="image/png,image/jpeg,image/svg+xml" class="sr-only" data-testid="logo-input" @change="onLogo"></label>
          </div>
          <InlineAlert v-if="logoError" tone="danger" testid="logo-error">{{ logoError }}</InlineAlert>
          <div v-if="zone.allowed.includes('icon')">
            <p class="mb-2 flex items-center gap-1 text-xs font-semibold text-muted"><Shapes class="size-3.5" aria-hidden="true" />Íconos</p>
            <div class="grid grid-cols-6 gap-2"><button v-for="i in ICONS" :key="i.id" type="button" class="grid aspect-square place-items-center rounded-xl border border-line hover:border-text/50" :title="i.name" :aria-label="`Agregar ícono ${i.name}`" :data-testid="`add-icon-${i.id}`" @click="add('icon', { iconId: i.id, scale: 0.6 })"><svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path :d="i.path" /></svg></button></div>
          </div>
          <ZonePad :zone="zone" :elements="zoneEls" :selected-id="selectedId" @move="move" @select="id => (selectedId = id)" />
          <div v-if="selected" class="space-y-3 rounded-2xl bg-subtle p-3" data-testid="element-editor">
            <div class="flex items-center justify-between"><p class="text-sm font-bold">{{ ELEMENT_LABELS[selected.type] }}</p><button type="button" class="inline-flex items-center gap-1 text-xs font-semibold text-danger" data-testid="element-remove" @click="removeSelected"><Trash2 class="size-3.5" aria-hidden="true" />Quitar</button></div>
            <template v-if="selected.type === 'text' || selected.type === 'initials'">
              <TextField v-model="selected.text" :label="`Texto (${(selected.text ?? '').length}/${selected.type === 'initials' ? 4 : zone.maxChars})`" :maxlength="selected.type === 'initials' ? 4 : zone.maxChars" testid="element-text" />
              <SelectField v-model="selected.font" label="Fuente" :options="tpl.fonts.map(f => ({ value: f, label: f }))" testid="element-font" />
            </template>
            <div v-if="tpl.technique !== 'laser' && selected.type !== 'logo'" class="flex flex-wrap gap-2" role="radiogroup" aria-label="Color"><button v-for="c in PALETTE" :key="c" type="button" role="radio" :aria-checked="selected.color === c" :aria-label="`Color ${c}`" :class="['size-7 rounded-full ring-offset-2', selected.color === c ? 'ring-2 ring-text' : 'ring-1 ring-black/15']" :style="{ background: c }" @click="selected.color = c" /></div>
            <p v-else-if="tpl.technique === 'laser'" class="text-xs text-muted">El láser deja ver el acero: el grabado siempre es plateado.</p>
            <label class="block text-xs font-semibold">Tamaño<input v-model.number="selected.scale" type="range" min="0.2" max="1" step="0.05" class="w-full accent-[var(--b-accent)]" data-testid="element-scale"></label>
            <label class="block text-xs font-semibold">Rotación ({{ selected.rotation }}°)<input v-model.number="selected.rotation" type="range" min="-45" max="45" step="1" class="w-full accent-[var(--b-accent)]" data-testid="element-rotation"></label>
          </div>
          <p v-else-if="!zoneEls.length" class="flex items-center gap-2 text-xs text-muted"><ImageIcon class="size-4" aria-hidden="true" />Agrega texto, iniciales, un ícono o tu logo a esta zona.</p>
        </div>

        <div class="space-y-3 rounded-[20px] border border-line p-4" data-testid="studio-price">
          <div class="flex items-center justify-between"><span class="text-sm font-semibold">Cantidad</span><QuantityStepper v-model="qty" :max="Math.min(500, Math.max(1, available))" testid="studio-qty" /></div>
          <dl class="space-y-1 text-sm">
            <div class="flex justify-between"><dt class="text-muted">Producto</dt><dd>{{ formatMoney(variant?.priceMinor ?? 0) }} c/u</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Personalización</dt><dd data-testid="studio-personalization-unit">{{ formatMoney(pUnit) }} c/u<span v-if="rules && volumeBps(qty, rules)" class="ml-1 text-success">(−{{ volumeBps(qty, rules) / 100 }}% volumen)</span></dd></div>
            <div v-if="artFee" class="flex justify-between"><dt class="text-muted">Revisión de arte del logo (una vez)</dt><dd>{{ formatMoney(artFee) }}</dd></div>
            <div class="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total estimado</dt><dd data-testid="studio-total">{{ formatMoney(total) }}</dd></div>
          </dl>
          <p v-if="rules && hasLogo" class="text-xs text-muted">Los logos pasan por revisión de arte antes de producir. Desde {{ rules.artReviewFreeFrom }} unidades la revisión es gratis.</p>
          <ul v-if="errors.length && elements.length" class="space-y-1 text-xs text-danger" role="alert" data-testid="studio-errors"><li v-for="e in errors" :key="e">{{ e }}</li></ul>
          <div class="rounded-2xl bg-subtle p-3" data-testid="studio-share">
            <button type="button" class="inline-flex items-center gap-2 text-sm font-semibold" :disabled="!elements.length || share.busy" data-testid="share-open" @click="openShare"><Share2 class="size-4" aria-hidden="true" />{{ share.busy ? 'Preparando enlace…' : 'Compartir este diseño' }}</button>
            <div v-if="share.open" class="mt-3 space-y-2" data-testid="share-panel">
              <p class="text-xs text-muted">Quien abra el enlace verá este diseño en 3D y podrá comprarlo tal cual, desde cualquier celular.</p>
              <div class="flex flex-wrap gap-2">
                <a :href="whatsappUrl" target="_blank" rel="noopener" class="inline-flex min-h-9 items-center gap-2 rounded-pill bg-[#25D366] px-4 text-sm font-bold text-white" data-testid="share-whatsapp"><MessageCircle class="size-4" aria-hidden="true" />Enviar por WhatsApp</a>
                <AppButton size="sm" variant="secondary" data-testid="share-copy" @click="copyShare"><Copy class="size-4" aria-hidden="true" />Copiar enlace</AppButton>
                <AppButton v-if="canNativeShare" size="sm" variant="ghost" data-testid="share-native" @click="nativeShare">Más opciones</AppButton>
              </div>
              <input :value="share.url" readonly aria-label="Enlace del diseño" class="w-full truncate rounded-xl border border-line bg-surface px-3 py-2 text-xs" data-testid="share-url" @focus="e => (e.target as HTMLInputElement).select()">
              <p v-if="share.droppedLogos" class="text-xs text-warning" data-testid="share-dropped-logos">Tu logo es muy pesado para el enlace: quien lo abra deberá subirlo de nuevo.</p>
            </div>
          </div>
          <CheckboxField v-model="accepted" label="Entiendo que el resultado puede variar levemente y que los productos personalizados no admiten devolución salvo defecto." testid="studio-accept" />
          <AppButton v-if="!needsQuote" block :disabled="busy || !!errors.length || !accepted || available <= 0" data-testid="studio-add-to-cart" @click="addToCart">{{ available <= 0 ? 'Agotado' : route.query.linea ? 'Guardar cambios del diseño' : 'Agregar al carrito' }}</AppButton>
          <p v-else class="text-sm font-semibold text-text">Para {{ rules?.quoteFrom }} unidades o más preparamos una cotización.</p>
          <button type="button" class="text-sm font-semibold underline underline-offset-4" :aria-expanded="b2b.open || needsQuote" data-testid="b2b-toggle" @click="b2b.open = !b2b.open">¿Pedido para empresa? Solicita una cotización por volumen</button>
          <form v-if="b2b.open || needsQuote" class="grid gap-3" data-testid="b2b-form" @submit.prevent="sendQuote">
            <p v-if="b2b.sent" class="rounded-xl bg-success/10 p-3 text-sm" role="status" data-testid="b2b-sent">Recibimos tu solicitud (demo). Un asesor te contactará con la cotización.</p>
            <template v-else>
              <TextField v-model="b2b.company" label="Empresa" testid="b2b-company" /><TextField v-model="b2b.contactName" label="Nombre" testid="b2b-name" /><TextField v-model="b2b.email" label="Correo" type="email" testid="b2b-email" />
              <TextField v-model="b2b.notes" label="Detalles (cantidad, fecha, colores)" multiline :rows="2" testid="b2b-notes" />
              <AppButton type="submit" variant="secondary" data-testid="b2b-submit">Solicitar cotización para {{ qty }} unidades</AppButton>
            </template>
          </form>
        </div>
      </section>
    </div>
    <div v-else class="grid h-80 place-items-center text-sm text-muted">Cargando estudio…</div>
  </div>
</template>
