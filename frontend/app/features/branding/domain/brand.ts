import { z } from 'zod'

export const FONT_ALLOWLIST = ['Outfit', 'DM Sans', 'Cormorant Garamond', 'Plus Jakarta Sans', 'Fraunces', 'Manrope'] as const
export type AllowedFont = (typeof FONT_ALLOWLIST)[number]
const SERIF_FONTS: AllowedFont[] = ['Cormorant Garamond', 'Fraunces']

export const LAYOUT_PRESETS = { 'minimal-retail': 'Minimal retail', 'editorial-boutique': 'Editorial boutique' } as const
export type LayoutPreset = keyof typeof LAYOUT_PRESETS

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un color HEX de 6 dígitos')
export const brandColorsSchema = z.object({
  bg: hex, surface: hex, surfaceSubtle: hex, text: hex, muted: hex, border: hex,
  primary: hex, primaryHover: hex, onPrimary: hex, accent: hex, success: hex, warning: hex, danger: hex, focus: hex,
})
export const brandTokensSchema = z.object({
  logoText: z.string().trim().min(1).max(40),
  logoAssetId: z.string().optional(),
  colors: brandColorsSchema,
  headingFont: z.enum(FONT_ALLOWLIST),
  bodyFont: z.enum(FONT_ALLOWLIST),
  radius: z.number().int().min(0).max(16),
  buttonStyle: z.enum(['solid', 'pill', 'sharp']),
  layoutPreset: z.enum(['minimal-retail', 'editorial-boutique']),
})
export type BrandColors = z.infer<typeof brandColorsSchema>
export type BrandTokens = z.infer<typeof brandTokensSchema>

function luminance(hexColor: string): number {
  const n = hexColor.replace('#', '')
  const [r, g, b] = [0, 2, 4].map(i => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100
}

export interface ContrastCheck { label: string; fg: string; bg: string; ratio: number; min: number; ok: boolean }
export function checkContrast(c: BrandColors): ContrastCheck[] {
  const pairs: [string, string, string, number][] = [
    ['Texto sobre fondo', c.text, c.bg, 4.5],
    ['Texto secundario sobre fondo', c.muted, c.bg, 4.5],
    ['Texto sobre superficie', c.text, c.surface, 4.5],
    ['Botón primario', c.onPrimary, c.primary, 4.5],
    ['Botón primario (hover)', c.onPrimary, c.primaryHover, 4.5],
    ['Foco sobre fondo', c.focus, c.bg, 3],
    ['Error sobre superficie', c.danger, c.surface, 4.5],
  ]
  return pairs.map(([label, fg, bg, min]) => {
    const ratio = contrastRatio(fg, bg)
    return { label, fg, bg, ratio, min, ok: ratio >= min }
  })
}

const fontStack = (f: AllowedFont) => `'${f}', ${SERIF_FONTS.includes(f) ? 'Georgia, serif' : 'system-ui, sans-serif'}`

export function resolveCssVariables(t: BrandTokens): Record<string, string> {
  const c = t.colors
  return {
    '--b-bg': c.bg, '--b-surface': c.surface, '--b-surface-subtle': c.surfaceSubtle, '--b-text': c.text, '--b-muted': c.muted,
    '--b-border': c.border, '--b-primary': c.primary, '--b-primary-hover': c.primaryHover, '--b-on-primary': c.onPrimary,
    '--b-accent': c.accent, '--b-success': c.success, '--b-warning': c.warning, '--b-danger': c.danger, '--b-focus': c.focus,
    '--b-radius': `${t.radius}px`, '--b-radius-pill': t.buttonStyle === 'pill' ? '9999px' : `${t.radius}px`,
    '--b-font-heading': fontStack(t.headingFont), '--b-font-body': fontStack(t.bodyFont),
  }
}

export function googleFontsHref(t: BrandTokens): string {
  const fams = [...new Set([t.headingFont, t.bodyFont])].map(f => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700`)
  return `https://fonts.googleapis.com/css2?${fams.join('&')}&display=swap`
}
