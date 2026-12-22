export const STORE_TIME_ZONE = 'America/Panama'

const dateTimeFmt = new Intl.DateTimeFormat('es-PA', { dateStyle: 'medium', timeStyle: 'short', timeZone: STORE_TIME_ZONE })
const dateFmt = new Intl.DateTimeFormat('es-PA', { dateStyle: 'medium', timeZone: STORE_TIME_ZONE })
const dayKeyFmt = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: STORE_TIME_ZONE })

export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso))
export const formatDate = (iso: string) => dateFmt.format(new Date(iso))
/** YYYY-MM-DD in store time zone */
export const dayKey = (iso: string) => dayKeyFmt.format(new Date(iso))

export function slugify(text: string): string {
  return text
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export const isValidSlug = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80

export function maskEmail(email: string): string {
  const [user = '', domain = ''] = email.split('@')
  if (!domain) return '***'
  return `${user.slice(0, 1)}***@${domain}`
}

export function maskPhone(phone?: string): string {
  if (!phone) return '—'
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 4 ? `***-${digits.slice(-4)}` : '***'
}

/** Only internal absolute paths are allowed as redirect targets. */
export function safeInternalPath(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\') || /[\r\n]/.test(value)) return fallback
  return value
}

export function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('blob:') || url.startsWith('/demo/')) return true
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && ['images.unsplash.com', 'images.pexels.com'].includes(u.hostname)
  } catch {
    return false
  }
}
