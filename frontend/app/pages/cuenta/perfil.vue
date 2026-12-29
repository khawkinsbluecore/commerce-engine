<script setup lang="ts">
import { definePageMeta, onMounted, ref, useAppError, useCommerce, useSeoMeta, useToast } from '#imports'
import { PANAMA_AREAS } from '~/features/shipping/domain/shipping'
import type { Customer } from '~/features/customers/domain/customer'
definePageMeta({ layout: 'account', middleware: ['customer-auth'] })
useSeoMeta({ title: 'Perfil', robots: 'noindex' })
const { services } = useCommerce()
const { report } = useAppError()
const toast = useToast()
const form = ref<Customer | null>(null)
const busy = ref(false)
onMounted(async () => { try { form.value = await services.account.me() } catch (e) { report(e) } })
function addAddress() { form.value?.addresses.push({ id: `adr_${Date.now()}`, label: 'Nueva', province: 'Panamá', district: 'Panamá', corregimiento: '', line1: '', reference: '' }) }
async function save() {
  if (!form.value || busy.value) return
  busy.value = true
  try { await services.account.update({ name: form.value.name, phone: form.value.phone, addresses: form.value.addresses, preferences: form.value.preferences }); toast.push('Perfil actualizado (demo)', 'success') } catch (e) { report(e) } finally { busy.value = false }
}
</script>

<template>
  <form v-if="form" class="space-y-6" data-testid="profile-form" @submit.prevent="save">
    <h1 class="font-heading text-3xl font-semibold">Perfil y direcciones</h1>
    <div class="grid gap-4 sm:grid-cols-2"><TextField v-model="form.name" label="Nombre" testid="profile-name" /><TextField :model-value="form.phone ?? ''" label="Teléfono" type="tel" @update:model-value="v => (form!.phone = v)" /></div>
    <p class="text-sm text-muted">Correo: {{ form.email }} (no editable en la demo)</p>
    <section class="space-y-3"><h2 class="font-semibold">Direcciones guardadas (ficticias)</h2>
      <div v-for="(a, i) in form.addresses" :key="a.id" class="grid gap-3 rounded-brand border border-line bg-surface p-4 sm:grid-cols-2" :data-testid="`address-${i}`">
        <TextField v-model="a.label" label="Etiqueta" />
        <SelectField v-model="a.province" label="Provincia" :options="Object.keys(PANAMA_AREAS).map(p => ({ value: p, label: p }))" />
        <SelectField v-model="a.district" label="Distrito" :options="(PANAMA_AREAS[a.province] ?? []).map(d => ({ value: d, label: d }))" />
        <TextField v-model="a.corregimiento" label="Corregimiento" />
        <TextField v-model="a.line1" label="Dirección" /><TextField v-model="a.reference" label="Referencia" />
        <AppButton variant="ghost" size="sm" :data-testid="`address-remove-${i}`" @click="form.addresses.splice(i, 1)">Eliminar dirección</AppButton>
      </div>
      <AppButton variant="secondary" size="sm" data-testid="address-add" @click="addAddress">Agregar dirección</AppButton>
    </section>
    <CheckboxField v-model="form.preferences.marketingEmail" label="Recibir promociones por correo" description="Los avisos de tus pedidos se envían siempre: son transaccionales." testid="profile-marketing" />
    <AppButton type="submit" :loading="busy" data-testid="profile-save">Guardar cambios</AppButton>
  </form>
</template>
