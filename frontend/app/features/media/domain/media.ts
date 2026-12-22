export type AssetStatus = 'ready' | 'temporary' | 'failed' | 'archived'
export interface Asset {
  id: string
  name: string
  mimeType: string
  width?: number
  height?: number
  size: number
  src: string
  altText: string
  folder: string
  status: AssetStatus
  createdAt: string
}

export const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'] as const
export const ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'webp', 'avif']
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
export const MEDIA_FOLDERS = ['productos', 'banners', 'marca', 'general']

export function validateFile(file: { name: string; type: string; size: number }): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_EXT.includes(ext) || !(ALLOWED_MIME as readonly string[]).includes(file.type)) return 'Formato no permitido. Usa PNG, JPEG, WebP o AVIF.'
  if (file.size > MAX_UPLOAD_BYTES) return 'El archivo supera el límite de 5 MB de la demo.'
  if (file.size === 0) return 'El archivo está vacío.'
  return null
}

export const formatBytes = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)
