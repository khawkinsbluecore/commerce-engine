import type { Minor } from '~/core/utils/money'
import type { PaymentStatus } from '~/features/orders/domain/order'

export type DemoPaymentOutcome = 'success' | 'rejected' | 'pending' | 'timeout' | 'offline'
export const OUTCOME_LABELS: Record<DemoPaymentOutcome, string> = {
  success: 'Simular aprobación', rejected: 'Simular rechazo', pending: 'Simular pendiente', timeout: 'Simular expiración (timeout)', offline: 'Simular falla de comunicación',
}

export interface PaymentAttempt {
  id: string
  orderId: string
  orderNumber: string
  provider: 'yappy-demo'
  status: PaymentStatus
  amountMinor: Minor
  currency: 'USD'
  providerRef?: string
  failureReason?: string
  idempotencyKey: string
  history: { at: string; status: PaymentStatus; note: string }[]
  createdAt: string
  updatedAt: string
}

export const isFinalPaymentStatus = (s: PaymentStatus) => ['succeeded', 'failed', 'expired', 'cancelled'].includes(s)
export const canRetryPayment = (attempts: Pick<PaymentAttempt, 'status'>[]) => {
  if (attempts.some(a => a.status === 'succeeded')) return false
  const last = attempts[attempts.length - 1]
  return !last || ['failed', 'expired', 'cancelled'].includes(last.status)
}
