<script setup lang="ts">
import { computed, ref, useAsyncData, useCommerce, useStoreContext, useToast } from '#imports'
import { ArrowRight } from 'lucide-vue-next'
const { config } = useStoreContext()
const { services } = useCommerce()
const toast = useToast()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const m = computed(() => config.value.publicMerchant)
const email = ref('')
function subscribe() {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) { toast.push('Escribe un correo válido.', 'warning'); return }
  email.value = ''
  toast.push('Suscripción simulada: en la demo no se guarda ni se envía ningún correo.', 'success')
}
const head = 'mb-4 text-xs font-bold uppercase tracking-[0.12em] text-text'
const item = 'text-sm text-muted transition-colors hover:text-text'
</script>

<template>
  <footer class="mx-3 mb-3 mt-5 rounded-[28px] bg-surface sm:mx-5" data-testid="store-footer">
    <div class="mx-auto grid max-w-[1300px] gap-10 px-6 py-14 sm:px-10 lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
      <div>
        <p class="text-3xl font-bold tracking-[-0.05em] text-text">{{ config.brand.logoText }}</p>
        <p class="mt-5 max-w-[15rem] text-lg font-bold leading-snug text-text">¡Regístrate para ofertas exclusivas!</p>
        <form class="mt-4 flex max-w-xs items-center rounded-2xl border border-line bg-surface pr-2 focus-within:border-text/50" data-testid="newsletter-form" @submit.prevent="subscribe">
          <label for="newsletter-email" class="sr-only">Correo electrónico</label>
          <input id="newsletter-email" v-model="email" type="email" autocomplete="email" placeholder="Correo electrónico" class="min-h-14 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none" data-testid="newsletter-email">
          <button type="submit" class="grid size-9 place-items-center rounded-full border border-line hover:bg-subtle" aria-label="Suscribirme" data-testid="newsletter-submit"><ArrowRight class="size-4" aria-hidden="true" /></button>
        </form>
      </div>
      <nav aria-label="Tienda"><p :class="head">Tienda</p><ul class="space-y-3">
        <li><NuxtLink to="/catalogo" :class="item">Catálogo</NuxtLink></li>
        <li v-for="c in nav?.categories" :key="c.id"><NuxtLink :to="`/categorias/${c.slug}`" :class="item">{{ c.name }}</NuxtLink></li>
        <li><NuxtLink to="/colecciones" :class="item">Colecciones</NuxtLink></li>
      </ul></nav>
      <nav aria-label="La marca"><p :class="head">La marca</p><ul class="space-y-3">
        <li v-for="p in nav?.pages.filter(x => x.kind === 'info')" :key="p.slug"><NuxtLink :to="`/paginas/${p.slug}`" :class="item">{{ p.title }}</NuxtLink></li>
      </ul></nav>
      <nav aria-label="Legal"><p :class="head">Legal</p><ul class="space-y-3">
        <li v-for="p in nav?.pages.filter(x => x.kind === 'legal')" :key="p.slug"><NuxtLink :to="`/legal/${p.slug}`" :class="item" :data-testid="`footer-legal-${p.slug}`">{{ p.title }}</NuxtLink></li>
      </ul></nav>
      <nav aria-label="Soporte"><p :class="head">Soporte</p><ul class="space-y-3">
        <li><NuxtLink to="/contacto" :class="item">Contacto y derechos</NuxtLink></li>
        <li><NuxtLink to="/carrito" :class="item">Mi carrito</NuxtLink></li>
        <li v-if="m.whatsapp"><span :class="item">WhatsApp {{ m.whatsapp }} (demo)</span></li>
      </ul></nav>
    </div>
    <div class="mx-auto flex max-w-[1300px] flex-col gap-3 border-t border-line px-6 py-6 text-xs text-muted sm:px-10 md:flex-row md:items-start md:justify-between">
      <address class="not-italic leading-relaxed" data-testid="merchant-info">{{ m.legalName }} · {{ m.address }} · {{ m.email }} · {{ m.phone }}<br>Aviso de Operación: {{ m.operationNoticeStatus === 'registrado_demo' ? 'registrado (dato demo)' : m.operationNoticeStatus === 'en_revision' ? 'en revisión' : 'pendiente' }}</address>
      <p class="md:max-w-sm md:text-right">© 2026 {{ config.name }} · Tienda de demostración con Cartref Commerce Engine · Precios en USD · Las confirmaciones no son facturas fiscales.</p>
    </div>
  </footer>
</template>
