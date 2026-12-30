import { z } from 'zod'
import type { BrandTokens } from '~/features/branding/domain/brand'
import type { CommerceProfile } from './capabilities'

export interface TaxScheme { mode: 'exclusive' | 'inclusive'; label: string; rates: Record<string, number> }
export interface PublicMerchantInfo {
  legalName: string
  tradeName: string
  address: string
  email: string
  phone: string
  whatsapp?: string
  whatsappEnabled?: boolean
  whatsappGreeting?: string
  operationNoticeStatus: 'pendiente' | 'en_revision' | 'registrado_demo'
  privacyContact: string
}
export interface StorefrontConfig {
  schemaVersion: 1
  tenantId: string
  storeId: string
  profile: CommerceProfile
  name: string
  tagline: string
  announcements?: string[]
  canonicalOrigin: string
  locale: 'es-PA'
  currency: 'USD'
  timeZone: 'America/Panama'
  brand: BrandTokens
  capabilityOverrides: Record<string, boolean>
  paymentMethods: Array<'yappy'>
  publicMerchant: PublicMerchantInfo
  policyVersions: { terms: string; privacy: string; returns: string }
  taxScheme: TaxScheme
  quoteTtlMinutes: number
  reservationTtlMinutes: number
  cartTtlDays: number
}

export const storeIdentitySchema = z.object({ tenantId: z.string().min(1), storeId: z.string().min(1) })
export interface StoreScope { tenantId: string; storeId: string }
export const DEMO_STORE_IDS = ['studio-demo-cafe', 'atelier-demo-home'] as const
export type DemoStoreId = (typeof DEMO_STORE_IDS)[number]
export const isDemoStoreId = (v: unknown): v is DemoStoreId => typeof v === 'string' && (DEMO_STORE_IDS as readonly string[]).includes(v)
