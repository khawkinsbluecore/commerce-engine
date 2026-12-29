<script setup lang="ts">
import { computed, navigateTo, onMounted, ref, useAppError, useAssets, useCommerce, useHead, useToast } from '#imports'
import { defineProps } from 'vue'
import { checkContrast, FONT_ALLOWLIST, googleFontsHref, LAYOUT_PRESETS, resolveCssVariables, type BrandTokens } from '~/features/branding/domain/brand'
defineProps<{ preview?: boolean }>()
const assets = useAssets()
const logoOptions = computed(() => [...assets.value.values()].filter(a => a.status === 'ready' || a.status === 'temporary').map(a => ({ value: a.id, label: a.name })))
const device = ref<'desktop' | 'mobile'>('desktop')
async function goPreview(to: string) { try { await services.admin.brand.saveDraft(t.value!); navigateTo(to) } catch (e) { report(e) } }
const { services } = useCommerce()
const { report } = useAppError()
const toast = useToast()
const t = ref<BrandTokens | null>(null)
const merchant = ref<Awaited<ReturnType<typeof services.admin.brand.get>>['merchant'] | null>(null)
const load = async () => { try { const r = await services.admin.brand.get(); t.value = r.draft; merchant.value = r.merchant } catch (e) { report(e) } }
onMounted(load)
const checks = computed(() => (t.value ? checkContrast(t.value.colors) : []))
const vars = computed(() => (t.value ? Object.entries(resolveCssVariables(t.value)).map(([k, v]) => `${k}:${v}`).join(';') : ''))
useHead(() => ({ link: t.value ? [{ rel: 'stylesheet', href: googleFontsHref(t.value), key: 'draft-fonts' }] : [] }))
const colorKeys: [keyof BrandTokens['colors'], string][] = [['bg', 'Fondo'], ['surface', 'Superficie'], ['text', 'Texto'], ['muted', 'Texto secundario'], ['border', 'Borde'], ['primary', 'Primario'], ['primaryHover', 'Primario hover'], ['onPrimary', 'Texto sobre primario'], ['accent', 'Acento'], ['focus', 'Foco'], ['danger', 'Error']]
async function save() { try { await services.admin.brand.saveDraft(t.value!); toast.push('Borrador de marca guardado', 'success') } catch (e) { report(e) } }
async function publish() { try { await services.admin.brand.saveDraft(t.value!); await services.admin.brand.publish(); toast.push('Marca publicada en la tienda (demo)', 'success') } catch (e) { report(e) } }
async function reset() { try { await services.admin.brand.resetDraft(); await load() } catch (e) { report(e) } }
async function saveMerchant() { try { await services.admin.brand.saveMerchant(merchant.value!); toast.push('Datos del comerciante guardados', 'success') } catch (e) { report(e) } }
</script>

<template>
  <div v-if="t" class="space-y-6" data-testid="brand-editor">
    <PageHeader title="Marca" description="Tokens validados (HEX, fuentes de lista aprobada, radios acotados). La tienda no cambia hasta publicar.">
      <AppButton variant="secondary" data-testid="brand-toggle-preview" @click="goPreview(preview ? '/admin/marca' : '/admin/marca/preview')">{{ preview ? 'Editar tokens' : 'Vista previa' }}</AppButton>
      <AppButton variant="secondary" data-testid="brand-reset" @click="reset">Descartar borrador</AppButton><AppButton variant="secondary" data-testid="brand-save" @click="save">Guardar borrador</AppButton><AppButton :disabled="checks.some(c => !c.ok)" data-testid="brand-publish" @click="publish">Publicar</AppButton>
    </PageHeader>
    <InlineAlert v-if="checks.some(c => !c.ok)" tone="danger" title="Contraste insuficiente: publicación bloqueada" testid="contrast-warning"><span v-for="c in checks.filter(x => !x.ok)" :key="c.label" class="block">{{ c.label }}: {{ c.ratio }}:1 (mín. {{ c.min }}:1)</span></InlineAlert>
    <div v-if="!preview" class="grid gap-6 lg:grid-cols-2">
      <section class="space-y-3 rounded-[20px] border border-line bg-surface p-5"><h2 class="font-semibold">Identidad y tipografía</h2>
        <TextField v-model="t.logoText" label="Nombre de la marca (texto alternativo del logo)" testid="brand-logo-text" />
        <SelectField :model-value="t.logoAssetId ?? ''" label="Logo (imagen de Medios)" placeholder="Sin imagen: usar texto" :options="logoOptions" testid="brand-logo-asset" @update:model-value="v => (t!.logoAssetId = v || undefined)" />
        <p class="text-xs text-muted">Sube el archivo en <NuxtLink to="/admin/medios" class="underline">Medios</NuxtLink> y elígelo aquí. Los archivos temporales se pierden al recargar.</p>
        <SelectField v-model="t.headingFont" label="Fuente de títulos" :options="FONT_ALLOWLIST.map(f => ({ value: f, label: f }))" testid="brand-heading-font" />
        <SelectField v-model="t.bodyFont" label="Fuente de texto" :options="FONT_ALLOWLIST.map(f => ({ value: f, label: f }))" />
        <SelectField v-model="t.layoutPreset" label="Preset" :options="Object.entries(LAYOUT_PRESETS).map(([value, label]) => ({ value, label }))" testid="brand-preset" />
        <SelectField v-model="t.buttonStyle" label="Botones" :options="[{ value: 'pill', label: 'Píldora' }, { value: 'solid', label: 'Redondeado' }, { value: 'sharp', label: 'Recto' }]" />
        <TextField :model-value="String(t.radius)" label="Radio (0–16 px)" inputmode="numeric" @update:model-value="v => (t!.radius = Math.min(16, Math.max(0, Math.floor(Number(v) || 0))))" />
      </section>
      <section class="rounded-[20px] border border-line bg-surface p-5"><h2 class="mb-3 font-semibold">Colores</h2>
        <div class="grid grid-cols-2 gap-3"><label v-for="[k, l] in colorKeys" :key="k" class="flex items-center gap-2 text-sm"><input v-model="t.colors[k]" type="color" class="h-9 w-12 rounded border border-line" :aria-label="l" :data-testid="`brand-color-${k}`"><span>{{ l }}<span class="block font-mono text-xs text-muted">{{ t.colors[k] }}</span></span></label></div>
        <ul class="mt-4 space-y-1 text-xs"><li v-for="c in checks" :key="c.label"><StatusBadge :tone="c.ok ? 'success' : 'danger'" :label="`${c.label}: ${c.ratio}:1`" /></li></ul>
      </section>
      <section v-if="merchant" class="space-y-3 rounded-[20px] border border-line bg-surface p-5 lg:col-span-2"><h2 class="font-semibold">Información pública del comerciante</h2>
        <div class="grid gap-3 sm:grid-cols-2"><TextField v-model="merchant.legalName" label="Razón social" /><TextField v-model="merchant.address" label="Domicilio" /><TextField v-model="merchant.email" label="Correo" /><TextField v-model="merchant.phone" label="Teléfono" /><TextField v-model="merchant.privacyContact" label="Contacto de privacidad" /><SelectField v-model="merchant.operationNoticeStatus" label="Aviso de Operación" :options="[{ value: 'pendiente', label: 'Pendiente' }, { value: 'en_revision', label: 'En revisión' }, { value: 'registrado_demo', label: 'Registrado (dato demo)' }]" /></div>
        <AppButton variant="secondary" @click="saveMerchant">Guardar datos</AppButton></section>
    </div>
    <div v-if="preview" class="flex gap-2" role="group" aria-label="Tamaño de vista previa"><AppButton size="sm" :variant="device === 'desktop' ? 'primary' : 'secondary'" data-testid="brand-preview-desktop" @click="device = 'desktop'">Escritorio</AppButton><AppButton size="sm" :variant="device === 'mobile' ? 'primary' : 'secondary'" data-testid="brand-preview-mobile" @click="device = 'mobile'">Móvil</AppButton></div>
    <div v-if="preview" :class="['mx-auto overflow-hidden rounded-lg border border-line transition-[max-width] duration-300', device === 'mobile' ? 'max-w-[390px]' : 'max-w-none']" :style="vars" data-testid="brand-preview">
      <div class="bg-bg p-6 font-body text-text">
        <div class="flex items-center justify-between border-b border-line pb-4"><img v-if="t.logoAssetId && assets.get(t.logoAssetId)" :src="assets.get(t.logoAssetId)!.src" :alt="t.logoText" class="h-10 w-auto max-w-[180px] object-contain" data-testid="brand-preview-logo"><span v-else class="font-heading text-2xl font-semibold">{{ t.logoText }}</span><span class="text-sm text-muted">Catálogo · Colecciones · Carrito</span></div>
        <div :class="['grid gap-6 py-8', device === 'mobile' ? '' : 'md:grid-cols-2']"><div><h3 class="font-heading text-4xl">Título de portada</h3><p class="mt-2 text-muted">Texto de apoyo con el color secundario.</p><AppButton class="mt-4">Botón primario</AppButton> <AppButton variant="secondary" class="mt-4">Secundario</AppButton></div>
          <div class="rounded-brand border border-line bg-surface p-4"><div class="aspect-video rounded-brand bg-subtle" /><p class="mt-3 font-semibold">Tarjeta de producto</p><p class="text-sm">$24.00</p><p class="text-xs text-danger">Agotado</p></div></div>
        <div class="rounded-brand border border-line bg-surface p-4"><p class="font-semibold">Checkout</p><TextField model-value="" label="Correo electrónico" /></div>
      </div>
    </div>
  </div>
</template>
