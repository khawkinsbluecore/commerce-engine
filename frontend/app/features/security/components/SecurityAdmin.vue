<script setup lang="ts">
import { reactive, ref, useAppError, useCapabilities, useCommerce, useResource, useToast } from '#imports'
import { defineProps } from 'vue'
import { formatDateTime } from '~/core/utils/format'
import { CAPABILITY_LABELS, CAPABILITIES } from '~/core/config/capabilities'
import { PERMISSIONS, PERMISSION_LABELS, type Role, type StaffUser } from '~/features/security/domain/security'
import { PRIVACY_STATUS_LABELS, PRIVACY_TYPE_LABELS, type PrivacyRequestStatus } from '~/features/customers/domain/customer'
const props = defineProps<{ view: 'overview' | 'users' | 'roles' | 'activity' | 'privacy' }>()
const { services } = useCommerce()
const { has } = useCapabilities()
const { report } = useAppError()
const toast = useToast()
const af = reactive({ search: '', actor: '', result: '', entity: '' })
const ENTITIES = ['product', 'order', 'inventory', 'promotion', 'category', 'collection', 'page', 'brand', 'seo', 'user', 'role', 'privacy', 'session', 'template', 'shipping'].map(v => ({ value: v, label: v }))
const loaders = {
  overview: () => services.admin.security.overview(), users: () => services.admin.security.users(), roles: () => services.admin.security.roles(),
  activity: () => services.admin.security.audit({ pageSize: 50, search: af.search || undefined, filters: { actor: af.actor || undefined, result: af.result || undefined, entity: af.entity || undefined } }), privacy: () => services.admin.security.privacyRequests(),
}
const res = useResource<any>(loaders[props.view], props.view === 'activity' ? [() => ({ ...af })] : [])
const tabs = [['/admin/seguridad', 'Resumen'], ['/admin/seguridad/usuarios', 'Usuarios'], ['/admin/seguridad/roles', 'Roles'], ['/admin/seguridad/actividad', 'Actividad'], ['/admin/seguridad/privacidad', 'Privacidad']]
async function saveUser(u: StaffUser) { try { await services.admin.security.saveUser(u); toast.push('Usuario actualizado', 'success') } catch (e) { report(e); res.refresh() } }
const inv = reactive({ name: '', email: '', roleId: 'role_analyst' })
const inviting = ref(false)
async function invite() {
  if (inviting.value) return
  if (!inv.email.toLowerCase().endsWith('@example.test')) { toast.push('Usa un correo ficticio que termine en @example.test', 'warning'); return }
  inviting.value = true
  try { await services.admin.security.saveUser({ id: `usr_${Date.now().toString(36)}`, name: inv.name.trim(), email: inv.email.trim().toLowerCase(), roleId: inv.roleId, status: 'invited' }); toast.push('Invitación simulada registrada (no se envió correo)', 'success'); Object.assign(inv, { name: '', email: '' }) } catch (e) { report(e) } finally { inviting.value = false }
}
async function togglePerm(r: Role, p: (typeof PERMISSIONS)[number]) { try { await services.admin.security.saveRole({ ...r, permissions: r.permissions.includes(p) ? r.permissions.filter(x => x !== p) : [...r.permissions, p] }) } catch (e) { report(e) } }
const decision = reactive<Record<string, { status: PrivacyRequestStatus; note: string }>>({})
async function decide(id: string) { const d = decision[id]; if (!d) return; try { await services.admin.security.updatePrivacyRequest(id, d.status, d.note); toast.push('Solicitud actualizada', 'success') } catch (e) { report(e) } }
</script>

<template>
  <div class="space-y-5">
    <PageHeader title="Seguridad y privacidad" description="Controles de interfaz para la demo. La autorización real se aplicará en el backend (OIDC/Keycloak + API)." />
    <nav class="flex flex-wrap gap-2"><NuxtLink v-for="[to, l] in tabs" :key="to" :to="to" class="rounded-md border border-line px-3 py-2 text-sm" exact-active-class="!bg-primary !text-on-primary">{{ l }}</NuxtLink></nav>
    <AsyncView :pending="res.pending.value && !res.data.value" :error="res.error.value" @retry="res.refresh">
      <div v-if="view === 'overview' && res.data.value" class="grid gap-4 md:grid-cols-2" data-testid="security-overview">
        <InlineAlert tone="warning" title="Sesión demo" class="md:col-span-2">Selector de personas ficticias, sin contraseñas. Expira a los 30 minutos. No usar como ejemplo de autenticación segura.</InlineAlert>
        <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Capacidades del perfil {{ res.data.value.profile }}</h2><ul><li v-for="c in CAPABILITIES" :key="c" class="flex justify-between py-0.5"><span>{{ CAPABILITY_LABELS[c] }}</span><StatusBadge :tone="res.data.value.capabilities.resolved[c] ? 'success' : 'neutral'" :label="res.data.value.capabilities.resolved[c] ? 'Sí' : 'No'" /></li></ul></section>
        <section class="rounded-[20px] border border-line bg-surface p-5 text-sm"><h2 class="mb-2 font-semibold">Políticas versionadas</h2><p>Términos {{ res.data.value.policyVersions.terms }} · Privacidad {{ res.data.value.policyVersions.privacy }} · Devoluciones {{ res.data.value.policyVersions.returns }}</p><p class="mt-2">Responsable: {{ res.data.value.merchant.legalName }} · {{ res.data.value.merchant.privacyContact }}</p><p class="mt-2">{{ res.data.value.users.length }} usuarios · {{ res.data.value.roles.length }} roles</p></section>
      </div>
      <div v-else-if="view === 'users' && res.data.value" class="space-y-3" data-testid="users-table">
        <div v-for="u in res.data.value.users" :key="u.id" class="grid items-end gap-3 rounded-[20px] border border-line bg-surface p-4 sm:grid-cols-4"><p class="text-sm"><span class="font-medium">{{ u.name }}</span><span class="block font-mono text-xs text-muted">{{ u.email }}</span></p>
          <SelectField v-model="u.roleId" label="Rol" :options="res.data.value.roles.map((r: Role) => ({ value: r.id, label: r.name }))" :testid="`user-role-${u.id}`" />
          <SelectField v-model="u.status" label="Estado" :options="[{ value: 'active', label: 'Activo' }, { value: 'invited', label: 'Invitado' }, { value: 'disabled', label: 'Deshabilitado' }]" />
          <AppButton variant="secondary" :data-testid="`user-save-${u.id}`" @click="saveUser(u)">Guardar</AppButton></div>
        <form class="grid items-end gap-3 rounded-lg border border-dashed border-line bg-surface p-4 sm:grid-cols-4" data-testid="user-invite-form" @submit.prevent="invite">
          <TextField v-model="inv.name" label="Nombre ficticio" testid="invite-name" /><TextField v-model="inv.email" label="Correo ficticio (@example.test)" type="email" testid="invite-email" />
          <SelectField v-model="inv.roleId" label="Rol" :options="res.data.value.roles.filter((r: Role) => r.id !== 'role_owner').map((r: Role) => ({ value: r.id, label: r.name }))" testid="invite-role" />
          <AppButton type="submit" :disabled="inviting || !inv.name.trim()" data-testid="user-invite">Invitar (simulado)</AppButton>
        </form>
      </div>
      <div v-else-if="view === 'roles' && res.data.value" data-testid="permission-matrix">
        <InlineAlert v-if="!has('security.granularRoles')" tone="info" class="mb-3">Perfil Commerce: roles predefinidos de solo lectura. La edición granular requiere E-commerce.</InlineAlert>
        <div class="overflow-x-auto rounded-[20px] border border-line bg-surface" role="region" aria-label="Matriz de permisos" tabindex="0"><table class="w-full min-w-[720px] text-xs"><thead><tr><th scope="col" class="p-2 text-left">Permiso</th><th v-for="r in res.data.value" :key="r.id" scope="col" class="p-2">{{ r.name }}</th></tr></thead>
          <tbody><tr v-for="p in PERMISSIONS" :key="p" class="border-t border-line"><th scope="row" class="p-2 text-left font-normal">{{ PERMISSION_LABELS[p] }}</th><td v-for="r in res.data.value" :key="r.id" class="p-2 text-center"><input type="checkbox" class="size-4" :checked="r.permissions.includes(p)" :disabled="!has('security.granularRoles') || r.id === 'role_owner'" :aria-label="`${r.name}: ${PERMISSION_LABELS[p]}`" @change="togglePerm(r, p)"></td></tr></tbody></table></div>
      </div>
      <div v-if="view === 'activity'" class="grid gap-3 sm:grid-cols-4" data-testid="audit-filters">
        <TextField v-model="af.search" label="Buscar acción o referencia" testid="audit-search" />
        <SelectField v-model="af.actor" label="Actor" placeholder="Todos" :options="res.data.value?.actors ?? []" testid="audit-actor" />
        <SelectField v-model="af.entity" label="Entidad" placeholder="Todas" :options="ENTITIES" testid="audit-entity" />
        <SelectField v-model="af.result" label="Resultado" placeholder="Todos" :options="[{ value: 'ok', label: 'OK' }, { value: 'denied', label: 'Denegado' }, { value: 'error', label: 'Error' }]" testid="audit-result" />
      </div>
      <DataTable v-if="view === 'activity'" caption="Actividad" :columns="[{ key: 'd', label: 'Fecha' }, { key: 'a', label: 'Actor' }, { key: 'action', label: 'Acción' }, { key: 's', label: 'Referencia' }, { key: 'r', label: 'Resultado' }]" :rows="res.data.value?.items ?? []" :row-key="(r: any) => r.id" empty-text="Sin eventos aún" testid="audit-table">
        <template #cell-d="{ row }">{{ formatDateTime((row as any).createdAt) }}</template><template #cell-a="{ row }">{{ (row as any).actorName }}</template>
        <template #cell-s="{ row }"><span class="font-mono text-xs">{{ (row as any).subjectRef }}</span></template>
        <template #cell-r="{ row }"><StatusBadge :tone="(row as any).result === 'ok' ? 'success' : 'danger'" :label="(row as any).result === 'ok' ? 'OK' : 'Denegado'" /></template>
      </DataTable>
      <div v-else-if="view === 'privacy'" class="space-y-3" data-testid="privacy-requests">
        <StateBlock v-if="!res.data.value?.length" title="Sin solicitudes de derechos" />
        <div v-for="r in res.data.value" :key="r.id" class="rounded-[20px] border border-line bg-surface p-4 text-sm">
          <p class="font-medium">{{ PRIVACY_TYPE_LABELS[r.type as keyof typeof PRIVACY_TYPE_LABELS] }} · {{ r.requesterMasked }} · {{ r.channel === 'cuenta' ? 'Cuenta' : 'Formulario público' }} <StatusBadge tone="info" :label="PRIVACY_STATUS_LABELS[r.status as PrivacyRequestStatus]" /></p>
          <p class="text-muted">{{ r.details }} · Revisar antes de {{ formatDateTime(r.reviewBy) }}</p>
          <div class="mt-2 grid items-end gap-2 sm:grid-cols-[180px_1fr_auto]" @focusin="decision[r.id] ??= { status: 'in_review', note: '' }">
            <SelectField :model-value="decision[r.id]?.status ?? 'in_review'" label="Decisión" :options="Object.entries(PRIVACY_STATUS_LABELS).map(([value, label]) => ({ value, label }))" @update:model-value="v => (decision[r.id] = { note: decision[r.id]?.note ?? '', status: v as PrivacyRequestStatus })" />
            <TextField :model-value="decision[r.id]?.note ?? ''" label="Nota (retención justificada, etc.)" @update:model-value="v => (decision[r.id] = { status: decision[r.id]?.status ?? 'in_review', note: v })" />
            <AppButton variant="secondary" :data-testid="`privacy-decide-${r.id}`" @click="decide(r.id)">Registrar</AppButton>
          </div>
        </div>
      </div>
    </AsyncView>
  </div>
</template>
