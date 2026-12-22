import { maskEmail } from '~/core/utils/format'

export type NotificationType = 'order_received' | 'payment_confirmed' | 'order_preparing' | 'order_ready_for_pickup' | 'order_shipped' | 'order_cancelled'
export type NotificationStatus = 'queued' | 'simulated_sent' | 'simulated_failed'
export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  order_received: 'Pedido recibido', payment_confirmed: 'Pago confirmado', order_preparing: 'Pedido en preparación',
  order_ready_for_pickup: 'Listo para retirar', order_shipped: 'Pedido enviado', order_cancelled: 'Pedido cancelado',
}
export const NOTIFICATION_STATUS_LABELS: Record<NotificationStatus, string> = { queued: 'En cola', simulated_sent: 'Envío simulado', simulated_failed: 'Fallo simulado' }

export interface NotificationTemplate { id: string; type: NotificationType; channel: 'email'; subject: string; body: string; enabled: boolean; updatedAt: string }
export interface NotificationLog {
  id: string
  dedupeKey: string
  type: NotificationType
  channel: 'email'
  orderId?: string
  orderNumber?: string
  body?: string
  recipientMasked: string
  subject: string
  status: NotificationStatus
  failureReason?: string
  createdAt: string
}

export const TEMPLATE_VARIABLES = ['orderNumber', 'status', 'storeName', 'totalFormatted'] as const
export type TemplateVariables = Record<(typeof TEMPLATE_VARIABLES)[number], string>

const VAR_RE = /\{\{\s*([a-zA-Z]+)\s*\}\}/g

export function validateTemplate(text: string): string | null {
  if (/<\s*script|javascript:|on\w+\s*=/i.test(text)) return 'La plantilla contiene código no permitido.'
  for (const m of text.matchAll(VAR_RE)) if (!(TEMPLATE_VARIABLES as readonly string[]).includes(m[1] ?? '')) return `Variable no permitida: {{${m[1]}}}`
  if (text.length > 2000) return 'Máximo 2000 caracteres.'
  return null
}

/** Plain-text rendering with allowlisted variables only; output is rendered as text, never as HTML. */
export const renderTemplate = (text: string, vars: TemplateVariables) =>
  text.replace(VAR_RE, (_, key: string) => (vars as Record<string, string>)[key] ?? '')

export const maskRecipient = maskEmail
