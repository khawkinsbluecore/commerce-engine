<script setup lang="ts">
import { nextTick, ref, useId, watch } from '#imports'
import { defineModel, defineProps } from 'vue'
import { X } from 'lucide-vue-next'
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ title: string; side?: 'center' | 'right'; testid?: string }>()
const panel = ref<HTMLElement | null>(null)
let previous: HTMLElement | null = null
const titleId = useId()

function focusables() { return panel.value ? [...panel.value.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')] : [] }
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { open.value = false; return }
  if (e.key !== 'Tab') return
  const f = focusables(); if (!f.length) return
  const first = f[0]!, last = f[f.length - 1]!
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}
watch(open, async (v) => {
  if (v) { previous = document.activeElement as HTMLElement; await nextTick(); (focusables()[0] ?? panel.value)?.focus() }
  else previous?.focus()
})
</script>

<template>
  <Teleport to="body">
    <Transition enter-from-class="opacity-0" leave-to-class="opacity-0" enter-active-class="transition-opacity duration-200" leave-active-class="transition-opacity duration-150">
      <div v-if="open" class="fixed inset-0 z-[70] flex bg-black/40 backdrop-blur-sm" :class="props.side === 'right' ? 'justify-end' : 'items-center justify-center p-4'" @click.self="open = false" @keydown="onKey">
        <div ref="panel" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1" :data-testid="testid"
          :class="['bg-surface text-text shadow-2xl outline-none', props.side === 'right' ? 'h-full w-full max-w-md overflow-y-auto' : 'max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-brand']">
          <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 :id="titleId" class="font-heading text-lg font-semibold">{{ title }}</h2>
            <button type="button" class="grid size-10 place-items-center rounded-full hover:bg-subtle" aria-label="Cerrar" @click="open = false"><X class="size-5" aria-hidden="true" /></button>
          </div>
          <div class="p-5"><slot /></div>
          <div v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4"><slot name="footer" /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
