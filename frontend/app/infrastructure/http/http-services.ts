import { AppError } from '~/core/errors/app-error'

/**
 * Future HTTP adapter boundary (NestJS /api/v1). Not implemented in this phase: it fails closed
 * instead of silently falling back to mock data.
 */
export function createHttpServices(): never {
  throw new AppError('PAYMENT_UNAVAILABLE', 'Modo API no implementado. Esta build solo opera en modo demo con datos ficticios.')
}

export const API_CONTRACT_VERSION = 'v1'
