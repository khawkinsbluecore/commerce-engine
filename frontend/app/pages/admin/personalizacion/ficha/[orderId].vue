<script setup lang="ts">
import { computed, definePageMeta, ref, useCommerce, useHead, useResource, useRoute, useSeoMeta, useToast, watch } from '#imports'
import { Download, Printer } from 'lucide-vue-next'
import { formatDate } from '~/core/utils/format'
import { ELEMENT_LABELS, ICONS, LASER_COLOR, PRODUCTION_LABELS, TECHNIQUE_LABELS, type DesignElement, type PersonalizationTemplate, type Zone } from '~/features/personalization/domain/personalization'
import { elementSpec, renderZone, type ElementSpec } from '~/features/personalization/composables/designCanvas'
import { downloadFile } from '~/features/personalization/composables/localFiles'
definePageMeta({ layout: false, middleware: ['admin-auth'] })
useSeoMeta({ title: 'Ficha de taller', robots: 'noindex' })
useHead({ link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Caveat:wght@600&family=Playfair+Display:wght@600&family=Space+Mono:wght@700&display=swap' }] })
const orderId = String(useRoute().params.orderId)
const { services } = useCommerce()
const toast = useToast()
const cfg = useResource(() => services.admin.personalization.get())
const jobsRes = useResource(() => services.admin.personalization.jobs())
const jobs = computed(() => (jobsRes.data.value ?? []).filter(j => j.orderId === orderId))
interface ZoneSheet { zone: Zone; image: string; rows: { e: DesignElement; spec: ElementSpec }[] }
const sheets = ref<Record<string, ZoneSheet[]>>({})
const tplFor = (productId: string) => cfg.data.value?.templates.find(t => t.productId === productId)

watch([jobs, () => cfg.data.value], async () => {
  if (!cfg.data.value) return
  await Promise.all(['DM Sans', 'Playfair Display', 'Caveat', 'Bebas Neue', 'Space Mono'].map(f => document.fonts.load(`600 40px "${f}"`).catch(() => null)))
  for (const j of jobs.value) {
    const tpl = j.design && tplFor(j.design.productId)
    if (!tpl || !j.design) continue
    const els = j.design.elements
    sheets.value[j.id] = await Promise.all(tpl.zones.filter(z => els.some(e => e.zoneId === z.id)).map(async z => ({ zone: z, image: await renderZone(tpl as PersonalizationTemplate, els, z), rows: els.filter(e => e.zoneId === z.id).map(e => ({ e, spec: elementSpec(e, z) })) })))
  }
}, { immediate: true })

const content = (e: DesignElement) => (e.type === 'icon' ? ICONS.find(i => i.id === e.iconId)?.name ?? e.iconId : e.type === 'logo' ? e.logoName ?? 'Logo del cliente' : `"${e.text}"`)
const colorOf = (e: DesignElement, tpl?: PersonalizationTemplate) => (tpl?.technique === 'laser' ? `Grabado (sin tinta) ${LASER_COLOR}` : e.type === 'logo' ? 'Colores del archivo' : e.color ?? '#1A1A1A')
const printSheet = () => globalThis.print()
async function getLogo(e: DesignElement) {
  if (e.logoFileId && await downloadFile(e.logoFileId)) return
  if (!e.logoDataUrl) return
  const a = document.createElement('a'); a.href = e.logoDataUrl; a.download = `${e.logoName?.replace(/\.\w+$/, '') ?? 'logo'}-vista-previa.png`; a.click()
  toast.push('El original no está en este navegador; se descargó la vista previa. Pide el archivo al cliente.', 'warning')
}
</script>

<template>
  <main class="mx-auto max-w-5xl bg-white p-6 text-[#1A1A1A] print:max-w-none print:p-0" data-testid="workshop-sheet">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <NuxtLink to="/admin/personalizacion" class="text-sm font-semibold underline underline-offset-4" data-testid="sheet-back">← Volver a personalización</NuxtLink>
      <AppButton data-testid="sheet-print" @click="printSheet"><Printer class="size-4" aria-hidden="true" />Descargar PDF / Imprimir</AppButton>
    </div>
    <p v-if="jobsRes.pending.value || cfg.pending.value" class="text-sm">Cargando ficha…</p>
    <StateBlock v-else-if="!jobs.length" title="Este pedido no tiene trabajos de personalización" text="La ficha se genera cuando el pedido personalizado está pagado." />
    <template v-else>
      <header class="mb-6 border-b-2 border-black pb-3">
        <p class="text-xs font-bold uppercase tracking-[0.2em]">Ficha de taller</p>
        <h1 class="text-3xl font-bold" data-testid="sheet-order">Pedido {{ jobs[0]?.orderNumber }}</h1>
        <p class="text-xs">Medidas en milímetros. La posición indica el centro de cada elemento desde la esquina superior izquierda de la zona. Rotación en grados, positiva en sentido horario.</p>
      </header>
      <section v-for="j in jobs" :key="j.id" class="mb-8 break-inside-avoid border border-black/20 p-4" :data-testid="`sheet-job-${j.id}`">
        <div class="flex flex-wrap justify-between gap-2">
          <div><h2 class="text-lg font-bold">{{ j.quantity }} × {{ j.productName }} · {{ j.variantLabel }}</h2><p class="text-xs">Técnica: <strong>{{ TECHNIQUE_LABELS[tplFor(j.design?.productId ?? '')?.technique ?? 'print'] }}</strong> · Estado: {{ PRODUCTION_LABELS[j.status] }} · Entrega: {{ formatDate(j.dueDate) }}</p></div>
          <img v-if="j.design?.previewDataUrl" :src="j.design.previewDataUrl" alt="Vista 3D del diseño" class="h-24 rounded border border-black/10">
        </div>
        <div v-for="s in sheets[j.id] ?? []" :key="s.zone.id" class="mt-4 grid gap-4 md:grid-cols-[260px_minmax(0,1fr)]">
          <figure><img :src="s.image" :alt="`Arte de la zona ${s.zone.name}`" class="w-full border border-black/30" :data-testid="`sheet-zone-img-${j.id}-${s.zone.id}`"><figcaption class="mt-1 text-xs font-semibold">Zona {{ s.zone.name }}: {{ s.zone.widthMm }} × {{ s.zone.heightMm }} mm</figcaption></figure>
          <table class="w-full text-left text-xs" :data-testid="`sheet-table-${j.id}-${s.zone.id}`">
            <thead><tr class="border-b border-black"><th class="py-1">Elemento</th><th>Contenido / fuente</th><th>Color</th><th>Centro X, Y</th><th>Ancho × alto</th><th>Rotación</th></tr></thead>
            <tbody>
              <tr v-for="r in s.rows" :key="r.e.id" class="border-b border-black/10 align-top" :data-testid="`sheet-row-${r.e.id}`">
                <td class="py-1 font-semibold">{{ ELEMENT_LABELS[r.e.type] }}</td>
                <td>{{ content(r.e) }}<span v-if="r.e.font" class="block">{{ r.e.font }} · {{ r.spec.fontPt }} pt</span><button v-if="r.e.type === 'logo'" type="button" class="mt-1 inline-flex items-center gap-1 font-semibold underline print:hidden" :data-testid="`sheet-logo-${r.e.id}`" @click="getLogo(r.e)"><Download class="size-3" aria-hidden="true" />Logo original</button><span v-if="r.e.type === 'logo'" class="block">{{ r.e.logoW }} × {{ r.e.logoH }} px</span></td>
                <td><span v-if="!colorOf(r.e, tplFor(j.design?.productId ?? '')).startsWith('Grabado') && r.e.type !== 'logo'" class="mr-1 inline-block size-3 border border-black/30 align-middle" :style="{ background: r.e.color }" />{{ colorOf(r.e, tplFor(j.design?.productId ?? '')) }}</td>
                <td>{{ r.spec.xMm }}, {{ r.spec.yMm }} mm</td>
                <td>{{ r.spec.wMm }} × {{ r.spec.hMm }} mm</td>
                <td>{{ r.e.rotation }}°</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="mt-3 text-xs">Firma de control de calidad: ____________________</p>
      </section>
    </template>
  </main>
</template>
