import { AppError } from '~/core/errors/app-error'

export interface InventoryPosition { variantId: string; locationId: string; onHand: number; reserved: number }
export type MovementReason = 'initial' | 'adjustment_in' | 'adjustment_out' | 'correction' | 'reservation' | 'reservation_release' | 'sale'
export interface InventoryMovement {
  id: string
  variantId: string
  locationId: string
  reason: MovementReason
  onHandDelta: number
  reservedDelta: number
  orderId?: string
  note?: string
  actorId: string
  createdAt: string
}

export const MOVEMENT_LABELS: Record<MovementReason, string> = {
  initial: 'Existencia inicial', adjustment_in: 'Entrada', adjustment_out: 'Salida', correction: 'Corrección',
  reservation: 'Reserva por pedido', reservation_release: 'Liberación de reserva', sale: 'Venta (consumo de reserva)',
}

export const available = (p: InventoryPosition) => p.onHand - p.reserved

export type StockLevel = 'out' | 'low' | 'ok'
export function stockLevel(p: InventoryPosition | undefined, threshold: number): StockLevel {
  const a = p ? available(p) : 0
  if (a <= 0) return 'out'
  return a <= threshold ? 'low' : 'ok'
}

function assertInvariant(p: InventoryPosition): InventoryPosition {
  if (!Number.isInteger(p.onHand) || !Number.isInteger(p.reserved) || p.onHand < 0 || p.reserved < 0 || p.reserved > p.onHand)
    throw new AppError('CONFLICT', 'El movimiento dejaría el inventario en un estado inválido.')
  return p
}

export const canReserve = (p: InventoryPosition, qty: number) => qty > 0 && available(p) >= qty
export function reserve(p: InventoryPosition, qty: number): InventoryPosition {
  if (!canReserve(p, qty)) throw new AppError('STOCK_CHANGED')
  return assertInvariant({ ...p, reserved: p.reserved + qty })
}
export const release = (p: InventoryPosition, qty: number) => assertInvariant({ ...p, reserved: p.reserved - qty })
export const consume = (p: InventoryPosition, qty: number) => assertInvariant({ ...p, reserved: p.reserved - qty, onHand: p.onHand - qty })

/** Manual adjustment cannot leave onHand below reserved units. */
export function adjust(p: InventoryPosition, delta: number): InventoryPosition {
  if (!Number.isInteger(delta) || delta === 0) throw new AppError('VALIDATION', 'La cantidad debe ser un entero distinto de cero.', { quantity: 'Entero distinto de cero' })
  const next = { ...p, onHand: p.onHand + delta }
  if (next.onHand < next.reserved) throw new AppError('CONFLICT', `No puedes dejar menos de ${p.reserved} unidades: están reservadas por pedidos.`)
  return assertInvariant(next)
}
