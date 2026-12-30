
import type { DefineComponent, SlotsType, VNodeProps } from 'vue'

type IslandSerialized<T> = T extends string | number | boolean | null | undefined
  ? T
  : T extends ((...args: any[]) => any) | Date | Map<any, any> | Set<any> | RegExp | bigint | symbol
    ? never
    : T extends object
      ? { [K in keyof T]: IslandSerialized<T[K]> }
      : T
type IslandProps<T> = T extends new (...args: any) => { $props: infer P }
  ? new () => { $props: { [K in keyof P]: K extends `on${Capitalize<string>}` | keyof VNodeProps ? P[K] : P[K] & IslandSerialized<P[K]> } }
  : unknown
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T & IslandProps<T>


type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T


export const AsyncView: typeof import("../app/components/feedback/AsyncView.vue")['default']
export const InlineAlert: typeof import("../app/components/feedback/InlineAlert.vue")['default']
export const StateBlock: typeof import("../app/components/feedback/StateBlock.vue")['default']
export const ToastHost: typeof import("../app/components/feedback/ToastHost.vue")['default']
export const AdminSidebar: typeof import("../app/components/layout/AdminSidebar.vue")['default']
export const AnnouncementBar: typeof import("../app/components/layout/AnnouncementBar.vue")['default']
export const DemoBanner: typeof import("../app/components/layout/DemoBanner.vue")['default']
export const DemoPanel: typeof import("../app/components/layout/DemoPanel.vue")['default']
export const PageHeader: typeof import("../app/components/layout/PageHeader.vue")['default']
export const StoreFooter: typeof import("../app/components/layout/StoreFooter.vue")['default']
export const StoreHeader: typeof import("../app/components/layout/StoreHeader.vue")['default']
export const WhatsAppButton: typeof import("../app/components/layout/WhatsAppButton.vue")['default']
export const AppButton: typeof import("../app/components/ui/AppButton.vue")['default']
export const AppDialog: typeof import("../app/components/ui/AppDialog.vue")['default']
export const CheckboxField: typeof import("../app/components/ui/CheckboxField.vue")['default']
export const DataTable: typeof import("../app/components/ui/DataTable.vue")['default']
export const MetricCard: typeof import("../app/components/ui/MetricCard.vue")['default']
export const PaginationBar: typeof import("../app/components/ui/PaginationBar.vue")['default']
export const QuantityStepper: typeof import("../app/components/ui/QuantityStepper.vue")['default']
export const ResponsiveImage: typeof import("../app/components/ui/ResponsiveImage.vue")['default']
export const SelectField: typeof import("../app/components/ui/SelectField.vue")['default']
export const StatusBadge: typeof import("../app/components/ui/StatusBadge.vue")['default']
export const TextField: typeof import("../app/components/ui/TextField.vue")['default']
export const BrandAdmin: typeof import("../app/features/branding/components/BrandAdmin.vue")['default']
export const WhatsAppSettings: typeof import("../app/features/branding/components/WhatsAppSettings.vue")['default']
export const CartDrawer: typeof import("../app/features/cart/components/CartDrawer.vue")['default']
export const CartEstimate: typeof import("../app/features/cart/components/CartEstimate.vue")['default']
export const CartLines: typeof import("../app/features/cart/components/CartLines.vue")['default']
export const CheckoutTotals: typeof import("../app/features/checkout/components/CheckoutTotals.vue")['default']
export const PrivacyRequestForm: typeof import("../app/features/customers/components/PrivacyRequestForm.vue")['default']
export const NotificationsAdmin: typeof import("../app/features/notifications/components/NotificationsAdmin.vue")['default']
export const CartLineDesign: typeof import("../app/features/personalization/components/CartLineDesign.vue")['default']
export const ProductViewer3D: typeof import("../app/features/personalization/components/ProductViewer3D.vue")['default']
export const ZonePad: typeof import("../app/features/personalization/components/ZonePad.vue")['default']
export const ProductEditor: typeof import("../app/features/products/components/ProductEditor.vue")['default']
export const TaxonomyAdmin: typeof import("../app/features/products/components/TaxonomyAdmin.vue")['default']
export const PromotionEditor: typeof import("../app/features/promotions/components/PromotionEditor.vue")['default']
export const SecurityAdmin: typeof import("../app/features/security/components/SecurityAdmin.vue")['default']
export const SeoAdmin: typeof import("../app/features/seo/components/SeoAdmin.vue")['default']
export const ShippingAdmin: typeof import("../app/features/shipping/components/ShippingAdmin.vue")['default']
export const CatalogFilters: typeof import("../app/features/storefront/components/CatalogFilters.vue")['default']
export const ContentPage: typeof import("../app/features/storefront/components/ContentPage.vue")['default']
export const FeatureTabs: typeof import("../app/features/storefront/components/FeatureTabs.vue")['default']
export const HeroCarousel: typeof import("../app/features/storefront/components/HeroCarousel.vue")['default']
export const IndexGrid: typeof import("../app/features/storefront/components/IndexGrid.vue")['default']
export const ListingView: typeof import("../app/features/storefront/components/ListingView.vue")['default']
export const ProductCard: typeof import("../app/features/storefront/components/ProductCard.vue")['default']
export const PromoSplit: typeof import("../app/features/storefront/components/PromoSplit.vue")['default']
export const SectionRenderer: typeof import("../app/features/storefront/components/SectionRenderer.vue")['default']
export const TestimonialsCarousel: typeof import("../app/features/storefront/components/TestimonialsCarousel.vue")['default']
/**
 * Displays the welcome screen used by new Nuxt projects.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
 */
export const NuxtWelcome: typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
/**
 * Renders the selected layout around pages or error content.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
 */
export const NuxtLayout: typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
/**
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
/**
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
/**
 * Renders its default slot only on the client, with an optional server fallback.
 *
 * @see https://nuxt.com/docs/4.x/api/components/client-only
 */
export const ClientOnly: typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
/**
 * Renders its content only during development.
 *
 * @see https://nuxt.com/docs/4.x/api/components/dev-only
 */
export const DevOnly: typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
export const ServerPlaceholder: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
/**
 * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
 */
export const NuxtLink: typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
/**
 * Displays a progress bar during page navigation.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
 */
export const NuxtLoadingIndicator: typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
/**
 * Formats dates and times consistently across server and client using the user's locale.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
 */
export const NuxtTime: typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
/**
 * Announces route changes to assistive technologies using the current page title.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
 */
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
/**
 * Announces dynamic content changes to assistive technologies.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
 */
export const NuxtAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']
/**
 * Renders an optimized image through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
 */
export const NuxtImg: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
/**
 * Renders responsive optimized images through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
 */
export const NuxtPicture: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
/**
 * Renders the current page from the `pages/` directory.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
 */
export const NuxtPage: typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
export const NoScript: typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
export const Link: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
export const Base: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
export const Title: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
export const Meta: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
export const Style: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
export const Head: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
export const Html: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
export const Body: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
/**
 * Renders a non-interactive server component without shipping client-side JavaScript.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
 */
export const NuxtIsland: typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
export const LazyAsyncView: LazyComponent<typeof import("../app/components/feedback/AsyncView.vue")['default']>
export const LazyInlineAlert: LazyComponent<typeof import("../app/components/feedback/InlineAlert.vue")['default']>
export const LazyStateBlock: LazyComponent<typeof import("../app/components/feedback/StateBlock.vue")['default']>
export const LazyToastHost: LazyComponent<typeof import("../app/components/feedback/ToastHost.vue")['default']>
export const LazyAdminSidebar: LazyComponent<typeof import("../app/components/layout/AdminSidebar.vue")['default']>
export const LazyAnnouncementBar: LazyComponent<typeof import("../app/components/layout/AnnouncementBar.vue")['default']>
export const LazyDemoBanner: LazyComponent<typeof import("../app/components/layout/DemoBanner.vue")['default']>
export const LazyDemoPanel: LazyComponent<typeof import("../app/components/layout/DemoPanel.vue")['default']>
export const LazyPageHeader: LazyComponent<typeof import("../app/components/layout/PageHeader.vue")['default']>
export const LazyStoreFooter: LazyComponent<typeof import("../app/components/layout/StoreFooter.vue")['default']>
export const LazyStoreHeader: LazyComponent<typeof import("../app/components/layout/StoreHeader.vue")['default']>
export const LazyWhatsAppButton: LazyComponent<typeof import("../app/components/layout/WhatsAppButton.vue")['default']>
export const LazyAppButton: LazyComponent<typeof import("../app/components/ui/AppButton.vue")['default']>
export const LazyAppDialog: LazyComponent<typeof import("../app/components/ui/AppDialog.vue")['default']>
export const LazyCheckboxField: LazyComponent<typeof import("../app/components/ui/CheckboxField.vue")['default']>
export const LazyDataTable: LazyComponent<typeof import("../app/components/ui/DataTable.vue")['default']>
export const LazyMetricCard: LazyComponent<typeof import("../app/components/ui/MetricCard.vue")['default']>
export const LazyPaginationBar: LazyComponent<typeof import("../app/components/ui/PaginationBar.vue")['default']>
export const LazyQuantityStepper: LazyComponent<typeof import("../app/components/ui/QuantityStepper.vue")['default']>
export const LazyResponsiveImage: LazyComponent<typeof import("../app/components/ui/ResponsiveImage.vue")['default']>
export const LazySelectField: LazyComponent<typeof import("../app/components/ui/SelectField.vue")['default']>
export const LazyStatusBadge: LazyComponent<typeof import("../app/components/ui/StatusBadge.vue")['default']>
export const LazyTextField: LazyComponent<typeof import("../app/components/ui/TextField.vue")['default']>
export const LazyBrandAdmin: LazyComponent<typeof import("../app/features/branding/components/BrandAdmin.vue")['default']>
export const LazyWhatsAppSettings: LazyComponent<typeof import("../app/features/branding/components/WhatsAppSettings.vue")['default']>
export const LazyCartDrawer: LazyComponent<typeof import("../app/features/cart/components/CartDrawer.vue")['default']>
export const LazyCartEstimate: LazyComponent<typeof import("../app/features/cart/components/CartEstimate.vue")['default']>
export const LazyCartLines: LazyComponent<typeof import("../app/features/cart/components/CartLines.vue")['default']>
export const LazyCheckoutTotals: LazyComponent<typeof import("../app/features/checkout/components/CheckoutTotals.vue")['default']>
export const LazyPrivacyRequestForm: LazyComponent<typeof import("../app/features/customers/components/PrivacyRequestForm.vue")['default']>
export const LazyNotificationsAdmin: LazyComponent<typeof import("../app/features/notifications/components/NotificationsAdmin.vue")['default']>
export const LazyCartLineDesign: LazyComponent<typeof import("../app/features/personalization/components/CartLineDesign.vue")['default']>
export const LazyProductViewer3D: LazyComponent<typeof import("../app/features/personalization/components/ProductViewer3D.vue")['default']>
export const LazyZonePad: LazyComponent<typeof import("../app/features/personalization/components/ZonePad.vue")['default']>
export const LazyProductEditor: LazyComponent<typeof import("../app/features/products/components/ProductEditor.vue")['default']>
export const LazyTaxonomyAdmin: LazyComponent<typeof import("../app/features/products/components/TaxonomyAdmin.vue")['default']>
export const LazyPromotionEditor: LazyComponent<typeof import("../app/features/promotions/components/PromotionEditor.vue")['default']>
export const LazySecurityAdmin: LazyComponent<typeof import("../app/features/security/components/SecurityAdmin.vue")['default']>
export const LazySeoAdmin: LazyComponent<typeof import("../app/features/seo/components/SeoAdmin.vue")['default']>
export const LazyShippingAdmin: LazyComponent<typeof import("../app/features/shipping/components/ShippingAdmin.vue")['default']>
export const LazyCatalogFilters: LazyComponent<typeof import("../app/features/storefront/components/CatalogFilters.vue")['default']>
export const LazyContentPage: LazyComponent<typeof import("../app/features/storefront/components/ContentPage.vue")['default']>
export const LazyFeatureTabs: LazyComponent<typeof import("../app/features/storefront/components/FeatureTabs.vue")['default']>
export const LazyHeroCarousel: LazyComponent<typeof import("../app/features/storefront/components/HeroCarousel.vue")['default']>
export const LazyIndexGrid: LazyComponent<typeof import("../app/features/storefront/components/IndexGrid.vue")['default']>
export const LazyListingView: LazyComponent<typeof import("../app/features/storefront/components/ListingView.vue")['default']>
export const LazyProductCard: LazyComponent<typeof import("../app/features/storefront/components/ProductCard.vue")['default']>
export const LazyPromoSplit: LazyComponent<typeof import("../app/features/storefront/components/PromoSplit.vue")['default']>
export const LazySectionRenderer: LazyComponent<typeof import("../app/features/storefront/components/SectionRenderer.vue")['default']>
export const LazyTestimonialsCarousel: LazyComponent<typeof import("../app/features/storefront/components/TestimonialsCarousel.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtWelcome>`.
 *
 * Displays the welcome screen used by new Nuxt projects.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
 */
export const LazyNuxtWelcome: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtLayout>`.
 *
 * Renders the selected layout around pages or error content.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
 */
export const LazyNuxtLayout: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
/**
 * Lazy-loaded version of `<NuxtErrorBoundary>`.
 *
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtErrorBoundary>`.
 *
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
/**
 * Lazy-loaded version of `<ClientOnly>`.
 *
 * Renders its default slot only on the client, with an optional server fallback.
 *
 * @see https://nuxt.com/docs/4.x/api/components/client-only
 */
export const LazyClientOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
/**
 * Lazy-loaded version of `<DevOnly>`.
 *
 * Renders its content only during development.
 *
 * @see https://nuxt.com/docs/4.x/api/components/dev-only
 */
export const LazyDevOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
export const LazyServerPlaceholder: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
/**
 * Lazy-loaded version of `<NuxtLink>`.
 *
 * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
 */
export const LazyNuxtLink: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
/**
 * Lazy-loaded version of `<NuxtLoadingIndicator>`.
 *
 * Displays a progress bar during page navigation.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
 */
export const LazyNuxtLoadingIndicator: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
/**
 * Lazy-loaded version of `<NuxtTime>`.
 *
 * Formats dates and times consistently across server and client using the user's locale.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
 */
export const LazyNuxtTime: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtRouteAnnouncer>`.
 *
 * Announces route changes to assistive technologies using the current page title.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
 */
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
/**
 * Lazy-loaded version of `<NuxtAnnouncer>`.
 *
 * Announces dynamic content changes to assistive technologies.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
 */
export const LazyNuxtAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']>
/**
 * Lazy-loaded version of `<NuxtImg>`.
 *
 * Renders an optimized image through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
 */
export const LazyNuxtImg: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
/**
 * Lazy-loaded version of `<NuxtPicture>`.
 *
 * Renders responsive optimized images through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
 */
export const LazyNuxtPicture: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
/**
 * Lazy-loaded version of `<NuxtPage>`.
 *
 * Renders the current page from the `pages/` directory.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
 */
export const LazyNuxtPage: LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
export const LazyNoScript: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
export const LazyLink: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
export const LazyBase: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
export const LazyTitle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
export const LazyMeta: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
export const LazyStyle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
export const LazyHead: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
export const LazyHtml: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
export const LazyBody: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
/**
 * Lazy-loaded version of `<NuxtIsland>`.
 *
 * Renders a non-interactive server component without shipping client-side JavaScript.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
 */
export const LazyNuxtIsland: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>

export const componentNames: string[]
