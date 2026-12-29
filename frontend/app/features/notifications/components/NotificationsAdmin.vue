<script setup lang="ts">
import { computed, ref, useAppError, useCommerce, usePermissions, useResource, useStoreContext, useToast, watch } from '#imports'
import { defineProps } from 'vue'
import { formatDateTime } from '~/core/utils/format'
import { NOTIFICATION_STATUS_LABELS, NOTIFICATION_TYPE_LABELS, TEMPLATE_VARIABLES, renderTemplate, validateTemplate, type NotificationTemplate } from '~/features/notifications/domain/notification'
const props = defineProps<{ view: 'logs' | 'templates' | 'edit'; templateId?: string }>()
const { services } = useCommerce()
const { can } = usePermissions()
const { report } = useAppError()
const toast = useToast()
const { config } = useStoreContext()
const status = ref('')
const logs = useResource(() => (props.view === 'logs' ? services.admin.notifications.logs({ filters: { status: status.value || undefined }, pageSize: 50 }) : Promise.resolve(null)), [status])
const templates = useResource(() => services.admin.notifications.templates())
const tpl = ref<NotificationTemplate | null>(null)
watch(() => templates.data.value, v => { if (props.templateId && v && !tpl.value) tpl.value = structuredClone(v.find(t => t.id === props.templateId) ?? null) }, { immediate: true })
const sample = computed(() => ({ orderNumber: 'SDC-1099', status: 'Pagado', storeName: config.value.name, totalFormatted: '$31.00' }))
const tplError = computed(() => (tpl.value ? validateTemplate(tpl.value.subject) ?? validateTemplate(tpl.value.body) : null))
const saving = ref(false)
const sending = ref(false)
async function save() { saving.value = true; try { await services.admin.notifications.saveTemplate(tpl.value!); toast.push('Plantilla guardada', 'success') } catch (e) { report(e) } finally { saving.value = false } }
async function simulate() {
  sending.value = true
  try { await services.admin.notifications.saveTemplate(tpl.value!); const log = await services.admin.notifications.simulateSend(tpl.value!.id); toast.push(log?.status === 'simulated_failed' ? 'Envío simulado falló (escenario activo). El pedido no cambia.' : `Envío simulado registrado con el pedido ${log?.orderNumber}. No se envió correo real.`, log?.status === 'simulated_failed' ? 'warning' : 'success') } catch (e) { report(e) } finally { sending.value = false }
}
const openLog = ref<string | null>(null)
</script>

<template>
  <div class="space-y-5">
    <PageHeader title="Notificaciones" description="Registro simulado: no se envían correos ni WhatsApp reales. Destinatarios enmascarados." />
    <nav class="flex gap-2"><NuxtLink to="/admin/notificaciones" class="rounded-md border border-line px-3 py-2 text-sm" exact-active-class="!bg-primary !text-on-primary">Registro</NuxtLink><NuxtLink to="/admin/notificaciones/plantillas" class="rounded-md border border-line px-3 py-2 text-sm" exact-active-class="!bg-primary !text-on-primary">Plantillas</NuxtLink></nav>
    <template v-if="view === 'logs'">
      <SelectField v-model="status" label="Estado" placeholder="Todos" class="max-w-xs" :options="Object.entries(NOTIFICATION_STATUS_LABELS).map(([value, label]) => ({ value, label }))" />
      <AsyncView :pending="logs.pending.value" :error="logs.error.value" @retry="logs.refresh">
        <DataTable caption="Registro de notificaciones" :columns="[{ key: 'd', label: 'Fecha' }, { key: 't', label: 'Tipo' }, { key: 'o', label: 'Pedido' }, { key: 'r', label: 'Destinatario' }, { key: 's', label: 'Estado' }]" :rows="logs.data.value?.items ?? []" :row-key="r => r.id" testid="notification-logs">
          <template #cell-d="{ row }">{{ formatDateTime(row.createdAt) }}</template>
          <template #cell-t="{ row }">{{ NOTIFICATION_TYPE_LABELS[row.type] }}<span class="block text-xs text-muted">{{ row.subject }}</span><button v-if="row.body" type="button" class="text-xs text-primary underline" :data-testid="`notification-body-toggle-${row.id}`" @click="openLog = openLog === row.id ? null : row.id">{{ openLog === row.id ? 'Ocultar contenido' : 'Ver contenido' }}</button><span v-if="openLog === row.id" class="mt-1 block whitespace-pre-line rounded bg-subtle p-2 text-xs" :data-testid="`notification-body-${row.id}`">{{ row.body }}</span></template>
          <template #cell-o="{ row }"><span class="font-mono">{{ row.orderNumber }}</span></template>
          <template #cell-r="{ row }"><span class="font-mono text-xs">{{ row.recipientMasked }}</span></template>
          <template #cell-s="{ row }"><StatusBadge :tone="row.status === 'simulated_sent' ? 'success' : row.status === 'simulated_failed' ? 'danger' : 'info'" :label="NOTIFICATION_STATUS_LABELS[row.status]" /><span v-if="row.failureReason" class="block text-xs text-danger">{{ row.failureReason }}</span></template>
        </DataTable>
      </AsyncView>
    </template>
    <ul v-else-if="view === 'templates'" class="divide-y divide-line rounded-[20px] border border-line bg-surface" data-testid="templates-list">
      <li v-for="t in templates.data.value" :key="t.id" class="flex items-center justify-between p-4 text-sm"><span><span class="font-medium">{{ NOTIFICATION_TYPE_LABELS[t.type] }}</span><span class="block text-muted">{{ t.subject }}</span></span><span class="flex items-center gap-2"><StatusBadge :tone="t.enabled ? 'success' : 'neutral'" :label="t.enabled ? 'Activa' : 'Inactiva'" /><AppButton size="sm" variant="secondary" :to="`/admin/notificaciones/${t.id}`" :data-testid="`template-edit-${t.type}`">Editar</AppButton></span></li>
    </ul>
    <div v-else-if="tpl" class="grid gap-6 lg:grid-cols-2" data-testid="template-editor">
      <div class="space-y-3 rounded-[20px] border border-line bg-surface p-5">
        <TextField v-model="tpl.subject" label="Asunto" testid="template-subject" />
        <TextField v-model="tpl.body" label="Contenido (texto plano)" multiline :rows="6" testid="template-body" />
        <p class="text-xs text-muted">Variables permitidas: <code v-for="v in TEMPLATE_VARIABLES" :key="v" class="mr-1">{{ `\{\{${v}\}\}` }}</code></p>
        <CheckboxField v-model="tpl.enabled" label="Plantilla habilitada" />
        <InlineAlert v-if="tplError" tone="danger" testid="template-error">{{ tplError }}</InlineAlert>
        <div class="flex flex-wrap gap-2"><AppButton :disabled="!!tplError || !can('notifications.write') || saving" data-testid="template-save" @click="save">Guardar</AppButton><AppButton variant="secondary" :disabled="!!tplError || !can('notifications.write') || sending" data-testid="template-simulate-send" @click="simulate">Guardar y simular envío</AppButton></div>
      </div>
      <div class="rounded-[20px] border border-line bg-surface p-5 text-sm" data-testid="template-preview"><p class="text-xs font-semibold uppercase text-muted">Vista previa (datos sintéticos)</p><p class="mt-3 font-semibold">{{ renderTemplate(tpl.subject, sample) }}</p><p class="mt-2 whitespace-pre-line">{{ renderTemplate(tpl.body, sample) }}</p></div>
    </div>
  </div>
</template>
