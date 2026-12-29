import { AppError } from '~/core/errors/app-error'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch, type WatchSource } from 'vue'
import { createError, navigateTo, onBeforeRouteLeave, useAsyncData, useCookie, useHead, useNuxtApp, useRoute } from '#imports'
import { hasCapability, PROFILE_PRESETS, type Capability } from '~/core/config/capabilities'
import { DEMO_STORE_IDS, type DemoStoreId } from '~/core/config/store-config'
import { googleFontsHref, resolveCssVariables } from '~/features/branding/domain/brand'
import { can, type Permission } from '~/features/security/domain/security'
import { useSessionStore } from '~/stores/session'

export function useCommerce() {
  const { $commerce, $commerceRevision } = useNuxtApp()
  return { services: $commerce, revision: $commerceRevision }
}

export function useStoreContext() {
  const { services, revision } = useCommerce()
  const config = computed(() => { void revision.value; return services.storefront.config() })
  const capabilities = computed(() => { void revision.value; return services.storefront.capabilities().resolved })
  const profileLabel = computed(() => PROFILE_PRESETS[config.value.profile].label)
  function switchStore(id: DemoStoreId) {
    if (!(DEMO_STORE_IDS as readonly string[]).includes(id)) return
    useCookie('cartref_demo_store', { sameSite: 'lax' }).value = id
    window.location.assign('/')
  }
  return { config, capabilities, profileLabel, switchStore, storeId: services.storeId }
}

export function useCapabilities() {
  const { capabilities } = useStoreContext()
  return { has: (cap: Capability | string) => hasCapability(capabilities.value, cap), capabilities }
}

export function usePermissions() {
  const session = useSessionStore()
  return { can: (p: Permission) => can(session.session?.permissions, p) }
}

/** Applies published brand tokens to the document (storefront only). */
export function useBrandHead() {
  const { config } = useStoreContext()
  useHead(() => {
    const vars = resolveCssVariables(config.value.brand)
    return {
      htmlAttrs: { style: Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';') },
      link: [{ rel: 'stylesheet', href: googleFontsHref(config.value.brand), key: 'brand-fonts' }],
    }
  })
}

/** Client-side resource with loading/error, refetched on data revision or source changes. */
export function useResource<T>(fn: () => Promise<T>, sources: WatchSource[] = []) {
  const { revision } = useCommerce()
  const session = useSessionStore()
  const data = shallowRef<T | null>(null)
  const error = ref<unknown>(null)
  const pending = ref(true)
  let ticket = 0
  async function refresh() {
    const current = ++ticket
    pending.value = true
    try {
      const result = await fn()
      if (current === ticket) { data.value = result; error.value = null }
    } catch (e) {
      if (current === ticket) error.value = e
      if (e instanceof AppError && e.code === 'UNAUTHENTICATED' && session.session) session.expired = true
    } finally {
      if (current === ticket) pending.value = false
    }
  }
  watch([revision, ...sources], refresh, { immediate: true })
  return { data, error, pending, refresh }
}

export function useAssets() {
  const { services, revision } = useCommerce()
  const { data } = useAsyncData(`${services.storeId}:assets`, () => services.storefront.assets(), { watch: [revision], default: () => [] })
  return computed(() => new Map((data.value ?? []).map(a => [a.id, a])))
}

/** Sends the user to login (with a validated internal returnTo) as soon as the demo session expires on a private screen. */
export function useSessionGuard() {
  const session = useSessionStore()
  const route = useRoute()
  const leave = () => navigateTo({ path: '/inicio-sesion', query: { returnTo: route.fullPath } })
  watch(() => session.expired, (v) => { if (v) leave() })
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => { timer = setInterval(() => { if (session.session && !session.isValid()) { session.expired = true } }, 15_000) })
  onBeforeUnmount(() => clearInterval(timer))
}

/** Maps a public lookup: NOT_FOUND becomes null (404), any other failure stays an error (503). */
export const orNull = <T>(p: Promise<T>) => p.catch((e) => { if (e instanceof AppError && e.code === 'NOT_FOUND') return null; throw e })
export const lookupError = (error: unknown, label: string) => createError({ statusCode: error ? 503 : 404, statusMessage: error ? 'No pudimos cargar el contenido. Intenta de nuevo en unos segundos.' : `${label} no encontrado`, fatal: true })

/** Asks before leaving an editor with unsaved changes. Call arm() once the form is loaded and markSaved() after saving. */
export function useUnsavedGuard(source: WatchSource) {
  const dirty = ref(false)
  let armed = false
  watch(source, () => { if (armed) dirty.value = true }, { deep: true })
  onBeforeRouteLeave(() => !dirty.value || window.confirm('Tienes cambios sin guardar. ¿Salir de todas formas?'))
  return { dirty, arm: () => nextTick(() => { armed = true; dirty.value = false }), markSaved: () => { dirty.value = false } }
}
