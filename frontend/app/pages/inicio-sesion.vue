<script setup lang="ts">
import { definePageMeta, navigateTo, ref, useAppError, useCommerce, useResource, useRoute, useSeoMeta } from '#imports'
import { safeInternalPath } from '~/core/utils/format'
import { useSessionStore } from '~/stores/session'
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Acceso demo', robots: 'noindex, nofollow' })
const route = useRoute()
const session = useSessionStore()
const { services } = useCommerce()
const { report } = useAppError()
const res = useResource(() => services.auth.personas())
const busy = ref('')
const wantsCustomer = route.query.tipo === 'comprador'
async function enter(kind: 'staff' | 'customer', id: string) {
  busy.value = id
  try {
    await session.login(kind, id)
    const fallback = kind === 'staff' ? '/admin' : '/cuenta'
    const target = safeInternalPath(route.query.returnTo, fallback)
    await navigateTo(kind === 'staff' && !target.startsWith('/admin') ? fallback : kind === 'customer' && target.startsWith('/admin') ? fallback : target)
  } catch (e) { report(e) } finally { busy.value = '' }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-heading text-3xl font-semibold">Acceso de demostración</h1>
      <p class="mt-2 text-muted">Elige una persona ficticia. No hay contraseñas: esto <strong>no</strong> es autenticación real. En producción el acceso usará un proveedor OIDC (Keycloak) con sesión segura.</p>
    </div>
    <InlineAlert v-if="session.expired" tone="warning" testid="session-expired-alert">Tu sesión demo expiró. Vuelve a elegir una persona para continuar.</InlineAlert>
    <AsyncView :pending="res.pending.value" :error="res.error.value" @retry="res.refresh">
      <section :class="['rounded-brand border border-line bg-surface p-5', wantsCustomer ? 'order-2' : '']" aria-labelledby="staff-title">
        <h2 id="staff-title" class="font-semibold">Equipo de la tienda (backoffice)</h2>
        <ul class="mt-3 grid gap-2 sm:grid-cols-2">
          <li v-for="p in res.data.value?.staff" :key="p.id"><button type="button" class="w-full rounded-brand border border-line p-3 text-left hover:border-primary disabled:opacity-50" :disabled="!!busy" :data-testid="`login-persona-${p.id}`" @click="enter('staff', p.id)"><span class="block font-medium">{{ p.name }}</span><span class="text-xs text-muted">{{ p.role }}</span></button></li>
        </ul>
      </section>
      <section v-if="res.data.value?.customers.length" class="mt-6 rounded-brand border border-line bg-surface p-5" aria-labelledby="cust-title">
        <h2 id="cust-title" class="font-semibold">Compradores con cuenta</h2>
        <ul class="mt-3 grid gap-2 sm:grid-cols-2">
          <li v-for="p in res.data.value.customers" :key="p.id"><button type="button" class="w-full rounded-brand border border-line p-3 text-left hover:border-primary" :disabled="!!busy" :data-testid="`login-customer-${p.id}`" @click="enter('customer', p.id)"><span class="font-medium">{{ p.name }}</span></button></li>
        </ul>
      </section>
      <p v-else class="mt-6 text-sm text-muted">Esta tienda usa el perfil Commerce: los compradores compran como invitados, sin cuenta.</p>
    </AsyncView>
  </div>
</template>
