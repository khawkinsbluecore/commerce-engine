import { clearNuxtData, computed, ref, useNuxtApp } from '#imports'
import { defineStore } from 'pinia'
import type { DemoSession } from '~/infrastructure/mock/mock-services'
import { browserStorage } from '~/infrastructure/storage/browser-storage'

const key = (storeId: string) => `cartref:demo-session:${storeId}`

/** Demo session. Only {kind,userId,expiresAt} is kept in sessionStorage; permissions are re-derived from roles. */
export const useSessionStore = defineStore('session', () => {
  const { $commerce } = useNuxtApp()
  const session = ref<DemoSession | null>(null)
  const expired = ref(false)

  const isStaff = computed(() => session.value?.kind === 'staff')
  const isCustomer = computed(() => session.value?.kind === 'customer')

  async function login(kind: 'staff' | 'customer', userId: string) {
    const s = await $commerce.auth.login(kind, userId)
    session.value = s
    $commerce.setSession(s)
    expired.value = false
    browserStorage('session').write(key($commerce.storeId), JSON.stringify({ kind, userId, expiresAt: s.expiresAt }))
  }

  async function restore() {
    const raw = browserStorage('session').read(key($commerce.storeId))
    if (!raw) return
    try {
      const saved = JSON.parse(raw) as { kind: 'staff' | 'customer'; userId: string; expiresAt: string }
      if (new Date(saved.expiresAt) < $commerce.clock.now()) { expired.value = true; clear(); return }
      const s = await $commerce.auth.login(saved.kind, saved.userId)
      s.expiresAt = saved.expiresAt
      session.value = s
      $commerce.setSession(s)
    } catch { clear() }
  }

  function clear() {
    session.value = null
    $commerce.auth.logout()
    browserStorage('session').remove(key($commerce.storeId))
  }

  /** Logout clears private state and cached private data. */
  function logout() {
    clear()
    clearNuxtData()
  }

  function expireNow() {
    if (!session.value) return
    session.value = { ...session.value, expiresAt: new Date(0).toISOString() }
    $commerce.setSession(session.value)
    expired.value = true
  }

  const isValid = () => !!session.value && new Date(session.value.expiresAt) > $commerce.clock.now()

  return { session, expired, isStaff, isCustomer, login, restore, logout, expireNow, isValid }
})
