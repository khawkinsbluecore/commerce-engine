import { defineNuxtPlugin, refreshNuxtData, useCookie, useRuntimeConfig, useState } from '#imports'
import { ref } from 'vue'
import { createDemoClock, createIdGenerator } from '~/core/ports/runtime'
import { isDemoStoreId } from '~/core/config/store-config'
import { createMockServices } from '~/infrastructure/mock/mock-services'
import { createHttpServices } from '~/infrastructure/http/http-services'
import { browserStorage } from '~/infrastructure/storage/browser-storage'

/** Composition root: one service graph per app instance / SSR request. */
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  if (config.public.appMode !== 'demo') createHttpServices()
  const storeCookie = useCookie<string>('cartref_demo_store', { sameSite: 'lax', default: () => 'studio-demo-cafe' })
  const storeId = isDemoStoreId(storeCookie.value) ? storeCookie.value : 'studio-demo-cafe'
  const baseTime = useState('demo-base-time', () => Math.floor(Date.now() / 3_600_000) * 3_600_000 - 6 * 3_600_000).value
  const revision = ref(0)
  const services = createMockServices({
    storeId, clock: createDemoClock(), ids: createIdGenerator(), baseTime,
    storage: import.meta.client ? browserStorage('local') : undefined,
    onChange: () => { revision.value += 1 },
  })
  if (import.meta.client) globalThis.addEventListener('storage', (e: StorageEvent) => { if (e.key === services.demo.storageKey()) services.demo.reloadFromStorage() })
  if (import.meta.client && services.restoredFromStorage) nuxtApp.hook('app:suspense:resolve', () => { refreshNuxtData() })
  return { provide: { commerce: services, commerceRevision: revision } }
})
