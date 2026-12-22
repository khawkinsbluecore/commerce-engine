export type AppErrorCode =
  | 'VALIDATION' | 'NOT_FOUND' | 'UNAUTHENTICATED' | 'FORBIDDEN' | 'CONFLICT'
  | 'STOCK_CHANGED' | 'QUOTE_EXPIRED' | 'PAYMENT_PENDING' | 'PAYMENT_UNAVAILABLE'
  | 'NETWORK' | 'UNKNOWN'

export const ERROR_MESSAGES: Record<AppErrorCode, string> = {
  VALIDATION: 'Revisa los datos marcados.',
  NOT_FOUND: 'No encontramos lo que buscas.',
  UNAUTHENTICATED: 'Tu sesión demo no está activa. Inicia sesión de nuevo.',
  FORBIDDEN: 'Tu rol demo no tiene permiso para esta acción.',
  CONFLICT: 'La información cambió mientras trabajabas. Revisa y vuelve a intentarlo.',
  STOCK_CHANGED: 'La disponibilidad de uno o más artículos cambió.',
  QUOTE_EXPIRED: 'La cotización venció. Revisa el total actualizado.',
  PAYMENT_PENDING: 'El pago sigue pendiente de confirmación.',
  PAYMENT_UNAVAILABLE: 'El canal de pago no está disponible en este momento.',
  NETWORK: 'No pudimos comunicarnos. Verifica tu conexión e inténtalo de nuevo.',
  UNKNOWN: 'Ocurrió un error inesperado.',
}

let correlationCounter = 0

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly fieldErrors: Record<string, string>
  readonly correlationId: string

  constructor(code: AppErrorCode, message?: string, fieldErrors: Record<string, string> = {}) {
    super(message ?? ERROR_MESSAGES[code])
    this.name = 'AppError'
    this.code = code
    this.fieldErrors = fieldErrors
    correlationCounter += 1
    this.correlationId = `demo-${correlationCounter.toString(36).padStart(4, '0')}`
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error
  return new AppError('UNKNOWN')
}

export function notFound(entity = 'Recurso'): AppError {
  return new AppError('NOT_FOUND', `${entity} no encontrado.`)
}
