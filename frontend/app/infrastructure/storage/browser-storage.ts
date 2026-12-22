import type { KeyValueStorage } from '~/core/ports/runtime'

/** Browser storage adapter; failures (private mode, quota) degrade to no persistence. */
export function browserStorage(kind: 'local' | 'session' = 'local'): KeyValueStorage {
  const s = () => (kind === 'local' ? window.localStorage : window.sessionStorage)
  return {
    read: key => { try { return s().getItem(key) } catch { return null } },
    write: (key, value) => { try { s().setItem(key, value) } catch { /* storage unavailable */ } },
    remove: key => { try { s().removeItem(key) } catch { /* storage unavailable */ } },
  }
}
