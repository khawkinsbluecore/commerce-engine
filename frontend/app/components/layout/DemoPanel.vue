<script setup lang="ts">
import { computed, reactive, ref, refreshNuxtData, useCommerce, useToast, watch } from '#imports'
import { defineModel } from 'vue'
import { useSessionStore } from '~/stores/session'
import { useCartStore } from '~/stores/cart'
const open = defineModel<boolean>('open', { default: false })
const { services } = useCommerce()
const session = useSessionStore()
const cart = useCartStore()
const toast = useToast()
const s = reactive({ ...services.demo.scenario })
const confirmReset = ref(false)
watch(s, v => { Object.assign(services.demo.scenario, v); refreshNuxtData() })
function advance() { services.demo.advanceClock(20); toast.push('Reloj demo adelantado 20 minutos: reservas y cotizaciones vencidas se procesan.', 'info') }
const firstLine = computed(() => cart.lines[0]?.variantId)
function exhaust() { if (!firstLine.value) return; services.demo.exhaustVariant(firstLine.value); toast.push('El primer artículo del carrito quedó sin stock.', 'info') }
function bump() { if (!firstLine.value) return; services.demo.bumpPrice(firstLine.value); toast.push('El precio del primer artículo del carrito subió 10 %.', 'info') }
function reset() { services.demo.reset(); cart.clear(); session.logout(); window.location.assign('/') }
</script>

<template>
  <AppDialog v-model:open="open" title="Escenarios de demostración" side="right" testid="demo-panel">
    <div class="space-y-5 font-admin text-sm">
      <InlineAlert tone="warning">Herramienta exclusiva del entorno demo. No existe en producción.</InlineAlert>
      <fieldset class="space-y-3">
        <legend class="mb-2 font-semibold">Fallas simuladas</legend>
        <CheckboxField v-model="s.networkError" label="Error de red en todas las lecturas/escrituras" testid="scenario-network-error" />
        <CheckboxField v-model="s.paymentUnavailable" label="Canal Yappy no disponible" testid="scenario-payment-unavailable" />
        <CheckboxField v-model="s.notificationFailure" label="Fallo del proveedor de notificaciones" testid="scenario-notification-failure" />
        <CheckboxField v-model="s.emptyCatalog" label="Catálogo vacío (dataset sin productos)" testid="scenario-empty-catalog" />
      </fieldset>
      <SelectField :model-value="String(s.latencyMs)" label="Latencia artificial" :options="[{ value: '0', label: 'Sin latencia' }, { value: '250', label: '250 ms' }, { value: '1500', label: '1,5 s (lenta)' }]" testid="scenario-latency" @update:model-value="v => (s.latencyMs = Number(v))" />
      <div class="space-y-2">
        <p class="font-semibold">Carrito</p>
        <p v-if="!firstLine" class="text-xs text-slate-600">Agrega un producto al carrito para usar estos escenarios.</p>
        <AppButton variant="secondary" block :disabled="!firstLine" data-testid="scenario-stock-out" @click="exhaust">Agotar stock del primer artículo</AppButton>
        <AppButton variant="secondary" block :disabled="!firstLine" data-testid="scenario-price-change" @click="bump">Subir precio del primer artículo (+10 %)</AppButton>
      </div>
      <div class="space-y-2">
        <p class="font-semibold">Tiempo y sesión</p>
        <p class="text-xs text-slate-600">Desfase del reloj: {{ (services.clock as any).offsetMinutes?.() ?? 0 }} min</p>
        <AppButton variant="secondary" block data-testid="scenario-advance-clock" @click="advance">Adelantar reloj 20 min (vencer reservas)</AppButton>
        <AppButton variant="secondary" block :disabled="!session.session" data-testid="scenario-expire-session" @click="session.expireNow()">Expirar sesión demo</AppButton>
      </div>
      <div class="space-y-2 border-t border-line pt-4">
        <p class="text-xs text-slate-600">Los cambios administrativos se guardan en este navegador como dataset sintético. Restablecer recupera los datos iniciales de esta tienda.</p>
        <AppButton v-if="!confirmReset" variant="danger" block data-testid="scenario-reset-demo" @click="confirmReset = true">Restablecer demo</AppButton>
        <div v-else class="flex gap-2"><AppButton variant="danger" data-testid="scenario-reset-confirm" @click="reset">Sí, restablecer</AppButton><AppButton variant="secondary" @click="confirmReset = false">Cancelar</AppButton></div>
      </div>
    </div>
  </AppDialog>
</template>
