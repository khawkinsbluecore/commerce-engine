<script setup lang="ts">
import { definePageMeta, useCommerce, useResource, useSeoMeta } from '#imports'
import { formatDate } from '~/core/utils/format'
import { PRIVACY_STATUS_LABELS, PRIVACY_TYPE_LABELS } from '~/features/customers/domain/customer'
definePageMeta({ layout: 'account', middleware: ['customer-auth'] })
useSeoMeta({ title: 'Privacidad', robots: 'noindex' })
const { services } = useCommerce()
const me = useResource(() => services.account.me())
const reqs = useResource(() => services.account.privacyRequests())
</script>

<template>
  <div class="space-y-8">
    <h1 class="font-heading text-3xl font-semibold">Privacidad y derechos</h1>
    <p class="text-muted">Puedes solicitar acceso, rectificación, cancelación, oposición o portabilidad de tus datos. Las solicitudes pasan a revisión; los registros de compra con obligación de conservación no se eliminan automáticamente.</p>
    <div class="rounded-brand border border-line bg-surface p-5"><PrivacyRequestForm v-if="me.data.value" channel="cuenta" :default-email="me.data.value.email" @created="reqs.refresh" /></div>
    <section><h2 class="mb-3 font-semibold">Mis solicitudes</h2>
      <AsyncView :pending="reqs.pending.value" :error="reqs.error.value" :empty="!reqs.data.value?.length" empty-title="Sin solicitudes">
        <ul class="divide-y divide-line rounded-brand border border-line bg-surface text-sm" data-testid="account-privacy-requests"><li v-for="r in reqs.data.value" :key="r.id" class="flex flex-wrap justify-between gap-2 p-4"><span>{{ PRIVACY_TYPE_LABELS[r.type] }}</span><span class="text-muted">{{ formatDate(r.createdAt) }}</span><StatusBadge tone="info" :label="PRIVACY_STATUS_LABELS[r.status]" /></li></ul>
      </AsyncView>
    </section>
  </div>
</template>
