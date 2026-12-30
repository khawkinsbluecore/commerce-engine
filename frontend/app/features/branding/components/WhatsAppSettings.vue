<script setup lang="ts">
import { onMounted, reactive, ref, useAppError, useCommerce, usePermissions, useToast } from '#imports'
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const form = reactive({ enabled: false, number: '', greeting: '' })
const saving = ref(false)
const error = ref('')
onMounted(async () => {
  try { const { merchant } = await services.admin.brand.get(); Object.assign(form, { enabled: merchant.whatsappEnabled ?? !!merchant.whatsapp, number: merchant.whatsapp ?? '', greeting: merchant.whatsappGreeting ?? '' }) } catch (e) { report(e) }
})
async function save() {
  if (saving.value) return
  saving.value = true; error.value = ''
  try { await services.admin.brand.saveWhatsapp({ ...form }); toast.push('Botón de WhatsApp actualizado en la tienda', 'success') } catch (e) { report(e); error.value = (e as Error).message } finally { saving.value = false }
}
</script>

<template>
  <section class="mt-8 rounded-[20px] border border-line bg-surface p-5" aria-labelledby="wa-title" data-testid="whatsapp-settings">
    <h2 id="wa-title" class="text-xl font-bold text-text">Botón de WhatsApp</h2>
    <p class="mt-1 text-sm text-muted">Aparece flotando en la tienda. Usa un número de prueba: en la demo no se envían mensajes desde aquí.</p>
    <form class="mt-4 grid gap-4 sm:grid-cols-2" @submit.prevent="save">
      <CheckboxField v-model="form.enabled" label="Mostrar el botón en la tienda" class="sm:col-span-2" testid="whatsapp-enabled" />
      <TextField v-model="form.number" label="Número (Panamá, con 507)" placeholder="+507 6000-0001" inputmode="tel" testid="whatsapp-number" />
      <TextField v-model="form.greeting" label="Saludo que se escribe al abrir el chat" placeholder="Hola, tengo una consulta." :maxlength="200" testid="whatsapp-greeting" />
      <InlineAlert v-if="error" tone="danger" class="sm:col-span-2" testid="whatsapp-error">{{ error }}</InlineAlert>
      <div class="sm:col-span-2"><AppButton type="submit" :disabled="saving || !can('brand.write')" data-testid="whatsapp-save">Guardar WhatsApp</AppButton></div>
    </form>
  </section>
</template>
