import { ICONS, LASER_COLOR, type DesignElement, type ModelShape, type PersonalizationTemplate, type Zone } from '~/features/personalization/domain/personalization'

export const TEXTURE_SIZE: Record<ModelShape, [number, number]> = { mug: [2048, 1024], tumbler: [2048, 1024], bag: [1024, 1024] }
const images = new Map<string, HTMLImageElement>()

function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = images.get(src)
  if (hit?.complete) return Promise.resolve(hit)
  return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => { images.set(src, img); resolve(img) }; img.onerror = reject; img.src = src })
}

export function zoneRect(z: Zone, w: number, h: number) { return { x: z.u0 * w, y: z.v0 * h, w: (z.u1 - z.u0) * w, h: (z.v1 - z.v0) * h } }

function drawElement(c: CanvasRenderingContext2D, e: DesignElement, r: { x: number; y: number; w: number; h: number }, color: string, img?: HTMLImageElement) {
  c.save()
  c.translate(r.x + e.x * r.w, r.y + e.y * r.h)
  c.rotate((e.rotation * Math.PI) / 180)
  c.fillStyle = color
  if (e.type === 'text' || e.type === 'initials') {
    const size = r.h * (e.type === 'initials' ? 0.55 : 0.32) * e.scale
    c.font = `${e.font === 'Bebas Neue' || e.type === 'initials' ? 700 : 600} ${size}px "${e.font ?? 'DM Sans'}", sans-serif`
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText(e.text ?? '', 0, 0, r.w * 0.96)
  } else if (e.type === 'icon') {
    const icon = ICONS.find(i => i.id === e.iconId)
    const size = r.h * 0.7 * e.scale
    if (icon) { c.scale(size / 24, size / 24); c.translate(-12, -12); c.fill(new Path2D(icon.path)) }
  } else if (e.type === 'logo' && img) {
    const s = Math.min((r.w * e.scale) / img.width, (r.h * e.scale) / img.height)
    const lw = img.width * s, lh = img.height * s
    if (color === LASER_COLOR) {
      const tmp = document.createElement('canvas'); tmp.width = Math.ceil(lw); tmp.height = Math.ceil(lh)
      const t = tmp.getContext('2d')!; t.drawImage(img, 0, 0, lw, lh); t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, lw, lh)
      c.drawImage(tmp, -lw / 2, -lh / 2)
    } else c.drawImage(img, -lw / 2, -lh / 2, lw, lh)
  }
  c.restore()
}

/** Paints the whole printable texture: base color, label paper, zone guides and every element. */
export async function paintDesign(canvas: HTMLCanvasElement, tpl: PersonalizationTemplate, elements: DesignElement[], baseColor: string, activeZoneId?: string) {
  const [w, h] = TEXTURE_SIZE[tpl.shape]
  canvas.width = w; canvas.height = h
  const c = canvas.getContext('2d')!
  c.fillStyle = baseColor; c.fillRect(0, 0, w, h)
  if (tpl.shape === 'bag') { c.globalAlpha = 0.08; for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? '#000' : '#fff'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2) } c.globalAlpha = 1 }
  const logos = await Promise.all(elements.map(e => (e.type === 'logo' && e.logoDataUrl ? loadImage(e.logoDataUrl).catch(() => undefined) : Promise.resolve(undefined))))
  for (const z of tpl.zones) {
    for (const shift of [0, -1]) {
      const r = zoneRect(z, w, h); r.x += shift * w
      if (r.x + r.w < 0 || r.x > w) continue
      if (tpl.technique === 'label') { c.fillStyle = '#FBF8F2'; c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 18); c.fill() }
      if (z.id === activeZoneId) { c.save(); c.setLineDash([14, 10]); c.lineWidth = 4; c.strokeStyle = 'rgba(184,100,47,.85)'; c.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8); c.restore() }
      elements.forEach((e, i) => { if (e.zoneId === z.id) drawElement(c, e, r, tpl.technique === 'laser' ? LASER_COLOR : e.color ?? '#1A1A1A', logos[i]) })
    }
  }
}

/** Reads and rasterises an uploaded logo to a small PNG (SVG is drawn as an image, never injected as markup). */
export async function prepareLogo(file: File): Promise<{ dataUrl?: string; error?: string }> {
  if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(file.type)) return { error: 'Formato no admitido. Usa PNG, JPG o SVG.' }
  if (file.size > 10 * 1024 * 1024) return { error: 'El archivo supera 10 MB.' }
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const longest = Math.max(img.naturalWidth || 600, img.naturalHeight || 600)
    if (file.type !== 'image/svg+xml' && longest < 600) return { error: 'La imagen es muy pequeña: necesita al menos 600 px en su lado mayor para un grabado nítido.' }
    const s = Math.min(1, 512 / longest)
    const cv = document.createElement('canvas'); cv.width = Math.round((img.naturalWidth || 512) * s); cv.height = Math.round((img.naturalHeight || 512) * s)
    cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height)
    return { dataUrl: cv.toDataURL('image/png') }
  } catch { return { error: 'No pudimos leer el archivo. Prueba con otro.' } } finally { URL.revokeObjectURL(url); images.delete(url) }
}
