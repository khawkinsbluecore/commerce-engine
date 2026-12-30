<script setup lang="ts">
import { onMounted, ref, watch } from '#imports'
import { defineEmits, defineProps } from 'vue'
import type { DesignElement, PersonalizationTemplate } from '~/features/personalization/domain/personalization'
import { paintDesign } from '~/features/personalization/composables/designCanvas'
const props = defineProps<{ tpl: PersonalizationTemplate }>()
const emit = defineEmits<{ meshes: [names: string[]] }>()
const texture = ref<HTMLCanvasElement | null>(null)
const version = ref(0)
const failed = ref(false)
const sample = (): DesignElement[] => props.tpl.zones.map((z, i) => ({ id: `s${i}`, type: 'text', zoneId: z.id, x: 0.5, y: 0.5, scale: 0.9, rotation: 0, text: z.name.toUpperCase(), font: 'DM Sans', color: '#B8642F' }))
async function paint() { if (!texture.value) return; await paintDesign(texture.value, props.tpl, sample(), '#E8E4DD', props.tpl.zones[0]?.id); version.value++ }
onMounted(() => { texture.value = document.createElement('canvas'); paint() })
watch(() => props.tpl.zones, paint, { deep: true })
</script>

<template>
  <div class="space-y-2" :data-testid="`model-preview-${tpl.productId}`">
    <div class="h-72 overflow-hidden rounded-2xl bg-gradient-to-b from-subtle to-surface">
      <ClientOnly><ProductViewer3D v-if="version" :key="`${tpl.modelUrl}|${tpl.printMesh}|${tpl.modelRotationY}`" :shape="tpl.shape" :model-url="tpl.modelUrl" :print-mesh="tpl.printMesh" :rotation-y="tpl.modelRotationY" base-color="#E8E4DD" :texture="texture" :version="version" @model-error="failed = true" @meshes="n => emit('meshes', n)" /></ClientOnly>
    </div>
    <p v-if="failed" class="text-xs text-danger" role="alert">No pudimos abrir este modelo; se muestra la forma automática.</p>
    <p class="text-xs text-muted">Cada zona aparece con su nombre. Si no cae en su lugar, elige otra malla imprimible o ajusta la rotación.</p>
  </div>
</template>
