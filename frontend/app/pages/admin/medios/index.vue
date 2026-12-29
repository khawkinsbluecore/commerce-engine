<script setup lang="ts">
import { computed, definePageMeta, onMounted, ref, useAppError, useCapabilities, useCommerce, useResource, useSeoMeta, useState, useToast } from '#imports'
import { formatBytes, MEDIA_FOLDERS, validateFile, type Asset } from '~/features/media/domain/media'
definePageMeta({ layout: 'admin', middleware: ['admin-auth'] })
useSeoMeta({ title: 'Medios' })
const { services } = useCommerce()
const { has } = useCapabilities()
const { report } = useAppError()
const toast = useToast()
const res = useResource(() => services.admin.media.list())
const search = ref('')
const folder = ref('')
const sel = ref<(Asset & { references: string[] }) | null>(null)
const uploadErr = ref('')
const objectUrls = useState<string[]>('media-object-urls', () => [])
onMounted(() => window.addEventListener('pagehide', () => objectUrls.value.forEach(u => URL.revokeObjectURL(u)), { once: true }))
const items = computed(() => (res.data.value ?? []).filter(a => a.status !== 'archived' && a.name.toLowerCase().includes(search.value.toLowerCase()) && (!folder.value || a.folder === folder.value)))
async function onFile(e: Event) {
  uploadErr.value = ''
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const err = validateFile(file); if (err) { uploadErr.value = err; return }
  const url = URL.createObjectURL(file); objectUrls.value.push(url)
  const dims = await new Promise<{ width?: number; height?: number } | null>(r => { const i = new Image(); i.onload = () => r({ width: i.naturalWidth, height: i.naturalHeight }); i.onerror = () => r(null); i.src = url })
  if (!dims) { URL.revokeObjectURL(url); uploadErr.value = 'No se pudo decodificar la imagen.'; return }
  try { await services.admin.media.createTemporary({ name: file.name, type: file.type, size: file.size, ...dims }, url, folder.value || 'general'); toast.push('Archivo temporal agregado: puedes usarlo en productos, marca o contenido hasta recargar la página.', 'success'); await res.refresh() } catch (x) { report(x) }
  ;(e.target as HTMLInputElement).value = ''
}
async function saveSel() { if (!sel.value) return; try { await services.admin.media.update(sel.value.id, sel.value); toast.push('Guardado', 'success'); await res.refresh() } catch (e) { report(e) } }
async function archive() { if (!sel.value) return; try { await services.admin.media.archive(sel.value.id); if (sel.value.src.startsWith('blob:')) URL.revokeObjectURL(sel.value.src); sel.value = null; await res.refresh(); toast.push('Archivado', 'success') } catch (e) { report(e) } }
const open = computed({ get: () => !!sel.value, set: v => { if (!v) sel.value = null } })
</script>

<template>
  <div>
    <PageHeader title="Medios" description="PNG, JPEG, WebP o AVIF hasta 5 MB. Sin subida real: los archivos nuevos son temporales." />
    <div class="mb-4 grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
      <TextField v-model="search" label="Buscar por nombre" type="search" testid="media-search" />
      <SelectField v-if="has('media.folders')" v-model="folder" label="Carpeta" placeholder="Todas" :options="MEDIA_FOLDERS.map(f => ({ value: f, label: f }))" testid="media-folder-filter" />
      <label class="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary">Seleccionar archivo<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" class="sr-only" data-testid="media-upload-input" @change="onFile"></label>
    </div>
    <InlineAlert v-if="uploadErr" tone="danger" class="mb-4" testid="media-upload-error">{{ uploadErr }}</InlineAlert>
    <AsyncView :pending="res.pending.value" :error="res.error.value" :empty="!items.length" @retry="res.refresh">
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6" data-testid="media-grid">
        <button v-for="a in items" :key="a.id" type="button" class="overflow-hidden rounded-[20px] border border-line bg-surface text-left hover:border-primary" :data-testid="`media-item-${a.id}`" @click="sel = { ...a }"><ResponsiveImage :src="a.src" :alt="a.altText" sizes="160px" /><span class="block truncate px-2 py-1 text-xs">{{ a.name }}</span><span v-if="a.status === 'temporary'" class="block px-2 pb-1 text-[10px] text-warning">Temporal</span></button>
      </div>
    </AsyncView>
    <AppDialog v-model:open="open" :title="sel?.name ?? ''" side="right" testid="asset-details">
      <div v-if="sel" class="space-y-3 text-sm">
        <ResponsiveImage :src="sel.src" :alt="sel.altText" />
        <p class="text-muted">{{ sel.mimeType }} · {{ sel.width }}×{{ sel.height }} · {{ formatBytes(sel.size) }}</p>
        <TextField v-model="sel.name" label="Nombre" />
        <TextField v-model="sel.altText" label="Texto alternativo" hint="Describe la imagen para lectores de pantalla." testid="asset-alt" />
        <SelectField v-model="sel.folder" label="Carpeta lógica" :options="MEDIA_FOLDERS.map(f => ({ value: f, label: f }))" />
        <p><strong>Usos:</strong> {{ sel.references.length ? sel.references.join(', ') : 'Sin referencias' }}</p>
      </div>
      <template #footer><AppButton variant="danger" data-testid="asset-archive" @click="archive">Archivar</AppButton><AppButton data-testid="asset-save" @click="saveSel">Guardar</AppButton></template>
    </AppDialog>
  </div>
</template>
