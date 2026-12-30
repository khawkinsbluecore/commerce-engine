import type { B2BQuote, Design, PersonalizationTemplate, PriceRules, ProductionJob } from '~/features/personalization/domain/personalization'
import type { StorefrontConfig } from '~/core/config/store-config'
import type { BrandTokens } from '~/features/branding/domain/brand'
import type { Category, Collection, Product } from '~/features/products/domain/product'
import type { InventoryMovement, InventoryPosition } from '~/features/inventory/domain/inventory'
import type { Promotion } from '~/features/promotions/domain/promotion'
import type { ShippingMethod, ShippingZone } from '~/features/shipping/domain/shipping'
import type { Page } from '~/features/storefront/domain/content'
import type { Asset } from '~/features/media/domain/media'
import type { NotificationLog, NotificationTemplate } from '~/features/notifications/domain/notification'
import type { Customer, PrivacyRequest } from '~/features/customers/domain/customer'
import type { Order } from '~/features/orders/domain/order'
import type { PaymentAttempt } from '~/features/payments/domain/payment'
import type { AuditEvent, Role, StaffUser } from '~/features/security/domain/security'
import type { Redirect } from '~/features/seo/domain/seo'

/** Synthetic, non-production dataset for one demo store. */
export interface DemoDataset {
  schemaVersion: 1
  seededAt: string
  config: StorefrontConfig
  brandDraft: BrandTokens
  brandPublishedAt: string
  categories: Category[]
  collections: Collection[]
  products: Product[]
  inventory: InventoryPosition[]
  movements: InventoryMovement[]
  promotions: Promotion[]
  shippingMethods: ShippingMethod[]
  shippingZones: ShippingZone[]
  pages: Page[]
  assets: Asset[]
  templates: NotificationTemplate[]
  notificationLogs: NotificationLog[]
  customers: Customer[]
  orders: Order[]
  payments: PaymentAttempt[]
  users: StaffUser[]
  roles: Role[]
  audit: AuditEvent[]
  privacyRequests: PrivacyRequest[]
  redirects: Redirect[]
  counters: { order: number }
  personalization: { templates: PersonalizationTemplate[]; rules: PriceRules }
  designs: Design[]
  productionJobs: ProductionJob[]
  b2bQuotes: B2BQuote[]
}

export const DATASET_STORAGE_PREFIX = 'cartref:demo-db:v1'
export const datasetKey = (tenantId: string, storeId: string) => `${DATASET_STORAGE_PREFIX}:${tenantId}:${storeId}`
