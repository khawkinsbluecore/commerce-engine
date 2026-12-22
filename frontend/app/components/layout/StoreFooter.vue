<script setup lang="ts">
const { config } = useStoreContext()
const { services } = useCommerce()
const { data: nav } = await useAsyncData(`${services.storeId}:nav`, () => services.storefront.navigation())
const m = computed(() => config.value.publicMerchant)
</script>

<template>
  <footer class="mt-24 border-t border-line bg-subtle text-sm text-muted" data-testid="store-footer">
    <div class="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
      <div class="md:col-span-2">
        <p class="font-heading text-lg font-semibold text-text">{{ config.name }}</p>
        <p class="mt-2 max-w-sm">{{ config.tagline }}</p>
        <address class="mt-4 not-italic leading-relaxed" data-testid="merchant-info">
          {{ m.legalName }}<br>{{ m.address }}<br>{{ m.email }} · {{ m.phone }}<br>
          <span class="text-xs">Aviso de Operación: {{ m.operationNoticeStatus === 'registrado_demo' ? 'registrado (dato demo)' : m.operationNoticeStatus === 'en_revision' ? 'en revisión' : 'pendiente' }}</span>
        </address>
      </div>
      <nav aria-label="Información">
        <p class="mb-3 font-semibold text-text">Información</p>
        <ul class="space-y-2">
          <li v-for="p in nav?.pages.filter(x => x.kind === 'info')" :key="p.slug"><NuxtLink :to="`/paginas/${p.slug}`" class="hover:text-text">{{ p.title }}</NuxtLink></li>
          <li><NuxtLink to="/contacto" class="hover:text-text">Contacto y derechos</NuxtLink></li>
        </ul>
      </nav>
      <nav aria-label="Legal">
        <p class="mb-3 font-semibold text-text">Legal</p>
        <ul class="space-y-2">
          <li v-for="p in nav?.pages.filter(x => x.kind === 'legal')" :key="p.slug"><NuxtLink :to="`/legal/${p.slug}`" class="hover:text-text" :data-testid="`footer-legal-${p.slug}`">{{ p.title }}</NuxtLink></li>
        </ul>
      </nav>
    </div>
    <p class="border-t border-line px-4 py-4 text-center text-xs">Tienda de demostración con Cartref Commerce Engine · Precios en USD · Las confirmaciones no son facturas fiscales.</p>
  </footer>
</template>
