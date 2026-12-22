import { z } from 'zod'
import type { DeliveryAddress } from '~/features/shipping/domain/shipping'

export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  hasAccount: boolean
  orderIds: string[]
  addresses: (DeliveryAddress & { id: string; label: string })[]
  preferences: { marketingEmail: boolean; orderUpdates: true }
  notes: string
  createdAt: string
  updatedAt: string
}

export type PrivacyRequestType = 'access' | 'rectification' | 'cancellation' | 'opposition' | 'portability'
export type PrivacyRequestStatus = 'received' | 'in_review' | 'resolved' | 'rejected'
export const PRIVACY_TYPE_LABELS: Record<PrivacyRequestType, string> = { access: 'Acceso', rectification: 'Rectificación', cancellation: 'Cancelación', opposition: 'Oposición', portability: 'Portabilidad' }
export const PRIVACY_STATUS_LABELS: Record<PrivacyRequestStatus, string> = { received: 'Recibida', in_review: 'En revisión', resolved: 'Resuelta', rejected: 'No procede' }

export interface PrivacyRequest {
  id: string
  type: PrivacyRequestType
  status: PrivacyRequestStatus
  customerId?: string
  requesterMasked: string
  channel: 'cuenta' | 'formulario_publico'
  details: string
  createdAt: string
  reviewBy: string
  history: { at: string; status: PrivacyRequestStatus; note: string }[]
}

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre').max(100, 'Máximo 100 caracteres'),
  email: z.string().trim().max(120).email('Correo no válido'),
  phone: z.string().trim().max(20).regex(/^[+\d\s-]*$/, 'Solo números, espacios, + o -').optional().or(z.literal('')),
})

export const addressSchema = z.object({
  province: z.string().min(1, 'Selecciona la provincia'),
  district: z.string().min(1, 'Selecciona el distrito'),
  corregimiento: z.string().trim().min(2, 'Indica el corregimiento').max(60),
  line1: z.string().trim().min(4, 'Indica calle, edificio o casa').max(140),
  reference: z.string().trim().min(3, 'Agrega una referencia para el repartidor').max(140),
})

export const privacyRequestSchema = z.object({
  type: z.enum(['access', 'rectification', 'cancellation', 'opposition', 'portability']),
  email: z.string().trim().email('Correo no válido'),
  details: z.string().trim().min(10, 'Describe brevemente tu solicitud').max(1000),
})
