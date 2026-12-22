import { AppError } from '../errors/app-error'

/** Integer cents (USD). */
export type Minor = number

const MAX_MINOR = 100_000_000_00

export function isValidMinor(value: unknown): value is Minor {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= MAX_MINOR
}

export function assertMinor(value: number, field = 'importe'): Minor {
  if (!isValidMinor(value)) throw new AppError('VALIDATION', `El ${field} no es válido.`, { [field]: 'Importe inválido' })
  return value
}

/** Deterministic text → cents. Accepts "12", "12.5", "12.50". Rejects negatives, commas, exponents. */
export function parseMoneyInput(text: string): Minor | null {
  const t = text.trim()
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(t)) return null
  const [int = '0', dec = ''] = t.split('.')
  const value = Number(int) * 100 + Number(dec.padEnd(2, '0'))
  return isValidMinor(value) ? value : null
}

export function toMoneyInput(value: Minor): string {
  return `${Math.floor(value / 100)}.${String(value % 100).padStart(2, '0')}`
}

const formatter = new Intl.NumberFormat('es-PA', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' })

export function formatMoney(value: Minor): string {
  return formatter.format(value / 100)
}

export function sumMinor(values: Minor[]): Minor {
  return values.reduce((acc, v) => acc + v, 0)
}

/** basis points (1/100 of a percent) applied with half-up rounding */
export function applyBasisPoints(amount: Minor, bps: number): Minor {
  return Math.floor((amount * bps + 5000) / 10000)
}

/** Split `total` across `weights` proportionally; remainder cents go to the last weighted item. */
export function allocate(total: Minor, weights: Minor[]): Minor[] {
  const sum = sumMinor(weights)
  if (sum === 0 || total === 0) return weights.map(() => 0)
  const parts = weights.map(w => Math.floor((total * w) / sum))
  let remainder = Math.min(total, sum) - sumMinor(parts)
  for (let i = weights.length - 1; remainder > 0 && i >= 0; i = i === 0 ? weights.length - 1 : i - 1) {
    if ((parts[i] ?? 0) < (weights[i] ?? 0)) { parts[i] = (parts[i] ?? 0) + 1; remainder -= 1 }
  }
  return parts
}
