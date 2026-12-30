import type { DesignElement, ElementType } from '~/features/personalization/domain/personalization'

export interface SharedDesign { variantId: string; elements: DesignElement[]; droppedLogos: boolean }
const TYPES: ElementType[] = ['text', 'initials', 'icon', 'logo']
const MAX_CODE = 24_000

const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))

async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer())
}

async function shrinkLogo(src: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })
  const s = Math.min(1, 160 / Math.max(img.width, img.height)), c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s))
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}

async function encode(variantId: string, elements: DesignElement[]) {
  const json = JSON.stringify({ v: variantId, e: elements })
  return toB64(await pipe(new TextEncoder().encode(json), new CompressionStream('deflate-raw')))
}

/** Packs the whole design into a URL-safe code so it opens on any device without a server. */
export async function encodeDesign(variantId: string, elements: DesignElement[]): Promise<{ code: string; droppedLogos: boolean }> {
  const slim = await Promise.all(elements.map(async ({ logoFileId: _f, logoName: _n, ...e }) => (e.type === 'logo' && e.logoDataUrl ? { ...e, logoDataUrl: await shrinkLogo(e.logoDataUrl) } : e)))
  const code = await encode(variantId, slim)
  if (code.length <= MAX_CODE) return { code, droppedLogos: false }
  return { code: await encode(variantId, slim.filter(e => e.type !== 'logo')), droppedLogos: true }
}

const num = (v: unknown, min: number, max: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d)
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : undefined)

export async function decodeDesign(code: string): Promise<SharedDesign | null> {
  try {
    const raw = JSON.parse(new TextDecoder().decode(await pipe(fromB64(code), new DecompressionStream('deflate-raw')))) as { v?: unknown; e?: unknown }
    if (typeof raw.v !== 'string' || !Array.isArray(raw.e)) return null
    const elements = (raw.e as Record<string, unknown>[]).filter(e => TYPES.includes(e.type as ElementType) && typeof e.zoneId === 'string').slice(0, 20).map((e, i) => ({
      id: `sh${i}${Date.now().toString(36)}`, type: e.type as ElementType, zoneId: String(e.zoneId),
      x: num(e.x, 0, 1, 0.5), y: num(e.y, 0, 1, 0.5), scale: num(e.scale, 0.15, 1, 0.8), rotation: num(e.rotation, -45, 45, 0),
      text: str(e.text, 40), font: str(e.font, 40), color: typeof e.color === 'string' && /^#[0-9a-f]{6}$/i.test(e.color) ? e.color : undefined,
      iconId: str(e.iconId, 30), logoDataUrl: typeof e.logoDataUrl === 'string' && e.logoDataUrl.startsWith('data:image/png') ? e.logoDataUrl : undefined,
      logoW: num(e.logoW, 1, 20000, 1), logoH: num(e.logoH, 1, 20000, 1),
    }) satisfies DesignElement)
    return { variantId: raw.v, elements, droppedLogos: false }
  } catch { return null }
}
