<script setup lang="ts">
import { reactive, ref, useAppError, useCommerce } from '#imports'
import { defineEmits, defineProps } from 'vue'
import { PRIVACY_TYPE_LABELS, type PrivacyRequestType } from '~/features/customers/domain/customer'
const props = defineProps<{ channel: 'cuenta' | 'formulario_publico'; defaultEmail?: string }>()
const emit = defineEmits<{ created: [] }>()
const { services } = useCommerce()
const { report } = useAppError()
const form = reactive({ type: 'access' as PrivacyRequestType, email: props.defaultEmail ?? '', details: '' })
const errors = ref<Record<string, string>>({})
const sent = ref<{ id: string; reviewBy: string } | null>(null)
const busy = ref(false)
async function submit() {
  if (busy.value) return
  busy.value = true; errors.value = {}
  try { sent.value = await services.storefront.createPrivacyRequest({ ...form }, props.channel); emit('created') } catch (e) { errors.value = report(e) } finally { busy.value = false }
}
</script>

<template>
  <InlineAlert v-if="sent" tone="success" title="Solicitud registrada (demo)" testid="privacy-request-success">Referencia {{ sent.id.slice(-8) }}. Fecha estimada de revisión: {{ new Date(sent.reviewBy).toLocaleDateString('es-PA') }}. Tu historial de pedidos no se elimina automáticamente.</InlineAlert>
  <form v-else class="space-y-4" novalidate data-testid="privacy-request-form" @submit.prevent="submit">
    <SelectField v-model="form.type" label="Tipo de solicitud" :options="Object.entries(PRIVACY_TYPE_LABELS).map(([value, label]) => ({ value, label }))" testid="privacy-type" />
    <TextField v-model="form.email" label="Correo de contacto" type="email" required :error="errors.email" testid="privacy-email" />
    <TextField v-model="form.details" label="Detalle" multiline required :maxlength="1000" :error="errors.details" hint="No incluyas datos sensibles." testid="privacy-details" />
    <AppButton type="submit" :loading="busy" data-testid="privacy-submit">Enviar solicitud</AppButton>
  </form>
</template>
