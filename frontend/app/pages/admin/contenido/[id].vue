<script setup lang="ts">
import { computed, definePageMeta, onMounted, ref, useAppError, useAssets, useCapabilities, useCommerce, useRoute, useSeoMeta, useToast, useUnsavedGuard } from '#imports'
import { newSection, SECTION_LABELS, type Page, type SectionType } from '~/features/storefront/domain/content'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Editor de página' })
const id = String(useRoute().params.id)
const { services } = useCommerce()
const { has } = useCapabilities()
const { report } = useAppError()
const toast = useToast()
const page = ref<Page | null>(null)
const previewOpen = ref(false)
const newType = ref<SectionType>('richText')
const assets = computed(() => [...useAssets().value.values()])
const guard = useUnsavedGuard(() => page.value?.draft)
onMounted(async () => { try { page.value = await services.admin.pages.get(id); guard.arm() } catch (e) { report(e) } })
const canLayout = computed(() => has('branding.sectionLayouts'))
function move(i: number, d: number) { const s = page.value!.draft.sections; const [x] = s.splice(i, 1); s.splice(i + d, 0, x!) }
async function saveDraft() { try { page.value = await services.admin.pages.saveDraft(id, page.value!.draft); guard.arm(); toast.push('Borrador guardado', 'success') } catch (e) { report(e) } }
async function publish() { try { await services.admin.pages.saveDraft(id, page.value!.draft); page.value = await services.admin.pages.publish(id); guard.arm(); toast.push('Página publicada (demo)', 'success') } catch (e) { report(e) } }
const lines = (arr: string[]) => arr.join('\n')
</script>

<template>
  <div v-if="page" class="space-y-5" data-testid="page-editor">
    <PageHeader :title="page.draft.title" :description="page.hasUnpublishedChanges ? 'Hay cambios sin publicar.' : 'Sin cambios pendientes.'">
      <AppButton variant="secondary" to="/admin/contenido">Volver</AppButton><AppButton variant="secondary" data-testid="page-preview" @click="previewOpen = true">Vista previa</AppButton><AppButton variant="secondary" data-testid="page-save-draft" @click="saveDraft">Guardar borrador</AppButton><AppButton data-testid="page-publish" @click="publish">Publicar</AppButton>
    </PageHeader>
    <TextField v-model="page.draft.title" label="Título" />
    <InlineAlert v-if="!canLayout" tone="info">Perfil Commerce: plantilla base. Reordenar o agregar secciones requiere el perfil E-commerce.</InlineAlert>
    <div v-for="(s, i) in page.draft.sections" :key="s.id" class="space-y-3 rounded-[20px] border border-line bg-surface p-4" :data-testid="`section-${i}`">
      <div class="flex flex-wrap items-center gap-2"><p class="font-semibold">{{ SECTION_LABELS[s.type] }}</p><CheckboxField v-model="s.visible" label="Visible" class="ml-auto" :testid="`section-visible-${i}`" />
        <template v-if="canLayout"><AppButton size="sm" variant="ghost" :disabled="i === 0" :data-testid="`section-up-${i}`" @click="move(i, -1)">Subir</AppButton><AppButton size="sm" variant="ghost" :disabled="i === page.draft.sections.length - 1" @click="move(i, 1)">Bajar</AppButton><AppButton size="sm" variant="ghost" @click="page.draft.sections.splice(i, 1)">Quitar</AppButton></template></div>
      <template v-if="s.type === 'hero'"><div class="grid gap-3 sm:grid-cols-2"><TextField v-model="s.eyebrow" label="Antetítulo" /><TextField v-model="s.heading" label="Título" :testid="`hero-heading-${i}`" /><TextField v-model="s.subheading" label="Subtítulo" multiline :rows="2" /><TextField v-model="s.ctaLabel" label="Texto del botón" /><TextField v-model="s.ctaHref" label="Enlace interno (/...)" /><SelectField :model-value="s.assetId ?? ''" label="Imagen" :options="assets.map(a => ({ value: a.id, label: a.name }))" @update:model-value="v => (s.assetId = v || undefined)" /></div></template>
      <TextField v-else-if="s.type !== 'valueProps' && s.type !== 'faq' && 'heading' in s" v-model="s.heading" label="Título de sección" />
      <TextField v-if="s.type === 'richText'" :model-value="lines(s.paragraphs)" label="Párrafos (uno por línea)" multiline @update:model-value="v => (s.paragraphs = v.split('\n').filter(Boolean))" />
      <TextField v-if="s.type === 'productGrid'" :model-value="String(s.limit)" label="Cantidad de productos" inputmode="numeric" @update:model-value="v => (s.limit = Math.min(12, Math.max(1, Number(v) || 4)))" />
      <div v-if="s.type === 'valueProps'" class="grid gap-2 sm:grid-cols-3"><div v-for="(it, j) in s.items" :key="j" class="space-y-2"><TextField v-model="it.title" label="Título" /><TextField v-model="it.text" label="Texto" /></div></div>
      <div v-if="s.type === 'faq'" class="space-y-2"><div v-for="(it, j) in s.items" :key="j" class="grid gap-2 sm:grid-cols-2"><TextField v-model="it.q" label="Pregunta" /><TextField v-model="it.a" label="Respuesta" /></div><AppButton size="sm" variant="secondary" @click="s.items.push({ q: '', a: '' })">Agregar pregunta</AppButton></div>
    </div>
    <div v-if="canLayout" class="flex items-end gap-2"><SelectField v-model="newType" label="Agregar sección" :options="Object.entries(SECTION_LABELS).map(([value, label]) => ({ value, label }))" /><AppButton variant="secondary" data-testid="section-add" @click="page.draft.sections.push(newSection(newType, `s_${Date.now().toString(36)}`))">Agregar</AppButton></div>
    <AppDialog v-model:open="previewOpen" title="Vista previa del borrador" side="right"><div class="bg-bg"><SectionRenderer :key="JSON.stringify(page.draft.sections).length" :sections="page.draft.sections" preview /></div></AppDialog>
  </div>
</template>
