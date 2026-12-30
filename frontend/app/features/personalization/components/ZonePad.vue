<script setup lang="ts">
import { ref } from '#imports'
import { defineEmits, defineProps } from 'vue'
import { ICONS, type DesignElement, type Zone } from '~/features/personalization/domain/personalization'
defineProps<{ zone: Zone; elements: DesignElement[]; selectedId?: string }>()
const emit = defineEmits<{ move: [id: string, x: number, y: number]; select: [id: string] }>()
const pad = ref<HTMLDivElement | null>(null)
let dragging: string | null = null
const clamp = (v: number) => Math.min(0.95, Math.max(0.05, v))
function point(e: PointerEvent) { const r = pad.value!.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)] as const }
function down(id: string, e: PointerEvent) { dragging = id; emit('select', id); (e.target as HTMLElement).setPointerCapture(e.pointerId) }
function move(e: PointerEvent) { if (!dragging) return; const [x, y] = point(e); emit('move', dragging, x, y) }
function key(el: DesignElement, e: KeyboardEvent) {
  const d = e.shiftKey ? 0.05 : 0.01, m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
  const v = m[e.key]; if (!v) return
  e.preventDefault(); emit('move', el.id, clamp(el.x + v[0]), clamp(el.y + v[1]))
}
</script>

<template>
  <div>
    <div ref="pad" class="relative w-full touch-none overflow-hidden rounded-2xl border-2 border-dashed border-accent/60 bg-subtle" :style="{ aspectRatio: `${zone.widthMm} / ${zone.heightMm}` }" data-testid="zone-pad" @pointermove="move" @pointerup="dragging = null" @pointercancel="dragging = null">
      <span class="pointer-events-none absolute left-2 top-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">{{ zone.name }} · {{ zone.widthMm }}×{{ zone.heightMm }} mm</span>
      <button v-for="el in elements" :key="el.id" type="button" :class="['absolute -translate-x-1/2 -translate-y-1/2 cursor-move select-none rounded-lg px-2 py-1 text-xs font-bold shadow-sm transition-colors', el.id === selectedId ? 'bg-text text-surface ring-2 ring-accent' : 'bg-surface text-text']" :style="{ left: `${el.x * 100}%`, top: `${el.y * 100}%`, transform: `translate(-50%, -50%) rotate(${el.rotation}deg)` }" :aria-label="`Mover elemento ${el.text || el.iconId || 'logo'} (usa las flechas)`" :data-testid="`pad-element-${el.id}`" @pointerdown="down(el.id, $event)" @keydown="key(el, $event)" @focus="emit('select', el.id)">
        <svg v-if="el.type === 'icon'" viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path :d="ICONS.find(i => i.id === el.iconId)?.path" /></svg>
        <img v-else-if="el.type === 'logo'" :src="el.logoDataUrl" alt="" class="h-6 w-auto">
        <span v-else :style="{ fontFamily: el.font }">{{ el.text || '…' }}</span>
      </button>
    </div>
    <p class="mt-1 text-[11px] text-muted">Arrastra los elementos dentro del área punteada o usa las flechas del teclado.</p>
  </div>
</template>
