// Demo-only binary store: keeps uploaded GLB models and original logos in this browser (IndexedDB).
const DB_NAME = 'cartref-files', STORE = 'files'
export const LOCAL_PREFIX = 'local:'
interface StoredFile { id: string; name: string; type: string; blob: Blob }

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb()
  return new Promise((resolve, reject) => { const r = fn(db.transaction(STORE, mode).objectStore(STORE)); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
}

export async function putFile(blob: Blob, name: string): Promise<string> {
  const id = `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
  await tx('readwrite', s => s.put({ id, name, type: blob.type, blob } satisfies StoredFile))
  return id
}

export const getFile = (id: string) => tx<StoredFile | undefined>('readonly', s => s.get(id)).catch(() => undefined)

/** Resolves "local:<id>" references to an object URL; other URLs pass through. */
export async function resolveFileUrl(ref: string): Promise<string | undefined> {
  if (!ref.startsWith(LOCAL_PREFIX)) return ref
  const f = await getFile(ref.slice(LOCAL_PREFIX.length))
  return f ? URL.createObjectURL(f.blob) : undefined
}

export async function downloadFile(id: string): Promise<boolean> {
  const f = await getFile(id)
  if (!f) return false
  const url = URL.createObjectURL(f.blob), a = document.createElement('a')
  a.href = url; a.download = f.name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  return true
}
