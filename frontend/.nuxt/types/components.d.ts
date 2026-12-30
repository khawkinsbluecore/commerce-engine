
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

interface _GlobalComponents {
  AsyncView: typeof import("../../app/components/feedback/AsyncView.vue")['default']
  InlineAlert: typeof import("../../app/components/feedback/InlineAlert.vue")['default']
  StateBlock: typeof import("../../app/components/feedback/StateBlock.vue")['default']
  ToastHost: typeof import("../../app/components/feedback/ToastHost.vue")['default']
  AdminSidebar: typeof import("../../app/components/layout/AdminSidebar.vue")['default']
  AnnouncementBar: typeof import("../../app/components/layout/AnnouncementBar.vue")['default']
  DemoBanner: typeof import("../../app/components/layout/DemoBanner.vue")['default']
  DemoPanel: typeof import("../../app/components/layout/DemoPanel.vue")['default']
  PageHeader: typeof import("../../app/components/layout/PageHeader.vue")['default']
  StoreFooter: typeof import("../../app/components/layout/StoreFooter.vue")['default']
  StoreHeader: typeof import("../../app/components/layout/StoreHeader.vue")['default']
  WhatsAppButton: typeof import("../../app/components/layout/WhatsAppButton.vue")['default']
  AppButton: typeof import("../../app/components/ui/AppButton.vue")['default']
  AppDialog: typeof import("../../app/components/ui/AppDialog.vue")['default']
  CheckboxField: typeof import("../../app/components/ui/CheckboxField.vue")['default']
  DataTable: typeof import("../../app/components/ui/DataTable.vue")['default']
  MetricCard: typeof import("../../app/components/ui/MetricCard.vue")['default']
  PaginationBar: typeof import("../../app/components/ui/PaginationBar.vue")['default']
  QuantityStepper: typeof import("../../app/components/ui/QuantityStepper.vue")['default']
  ResponsiveImage: typeof import("../../app/components/ui/ResponsiveImage.vue")['default']
  SelectField: typeof import("../../app/components/ui/SelectField.vue")['default']
  StatusBadge: typeof import("../../app/components/ui/StatusBadge.vue")['default']
  TextField: typeof import("../../app/components/ui/TextField.vue")['default']
  BrandAdmin: typeof import("../../app/features/branding/components/BrandAdmin.vue")['default']
  WhatsAppSettings: typeof import("../../app/features/branding/components/WhatsAppSettings.vue")['default']
  CartDrawer: typeof import("../../app/features/cart/components/CartDrawer.vue")['default']
  CartEstimate: typeof import("../../app/features/cart/components/CartEstimate.vue")['default']
  CartLines: typeof import("../../app/features/cart/components/CartLines.vue")['default']
  CheckoutTotals: typeof import("../../app/features/checkout/components/CheckoutTotals.vue")['default']
  PrivacyRequestForm: typeof import("../../app/features/customers/components/PrivacyRequestForm.vue")['default']
  NotificationsAdmin: typeof import("../../app/features/notifications/components/NotificationsAdmin.vue")['default']
  CartLineDesign: typeof import("../../app/features/personalization/components/CartLineDesign.vue")['default']
  ProductViewer3D: typeof import("../../app/features/personalization/components/ProductViewer3D.vue")['default']
  ZonePad: typeof import("../../app/features/personalization/components/ZonePad.vue")['default']
  ProductEditor: typeof import("../../app/features/products/components/ProductEditor.vue")['default']
  TaxonomyAdmin: typeof import("../../app/features/products/components/TaxonomyAdmin.vue")['default']
  PromotionEditor: typeof import("../../app/features/promotions/components/PromotionEditor.vue")['default']
  SecurityAdmin: typeof import("../../app/features/security/components/SecurityAdmin.vue")['default']
  SeoAdmin: typeof import("../../app/features/seo/components/SeoAdmin.vue")['default']
  ShippingAdmin: typeof import("../../app/features/shipping/components/ShippingAdmin.vue")['default']
  CatalogFilters: typeof import("../../app/features/storefront/components/CatalogFilters.vue")['default']
  ContentPage: typeof import("../../app/features/storefront/components/ContentPage.vue")['default']
  FeatureTabs: typeof import("../../app/features/storefront/components/FeatureTabs.vue")['default']
  HeroCarousel: typeof import("../../app/features/storefront/components/HeroCarousel.vue")['default']
  IndexGrid: typeof import("../../app/features/storefront/components/IndexGrid.vue")['default']
  ListingView: typeof import("../../app/features/storefront/components/ListingView.vue")['default']
  ProductCard: typeof import("../../app/features/storefront/components/ProductCard.vue")['default']
  PromoSplit: typeof import("../../app/features/storefront/components/PromoSplit.vue")['default']
  SectionRenderer: typeof import("../../app/features/storefront/components/SectionRenderer.vue")['default']
  TestimonialsCarousel: typeof import("../../app/features/storefront/components/TestimonialsCarousel.vue")['default']
  /**
   * Displays the welcome screen used by new Nuxt projects.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
   */
  NuxtWelcome: typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']
  /**
   * Renders the selected layout around pages or error content.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
   */
  NuxtLayout: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  /**
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  NuxtErrorBoundary: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  /**
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  NuxtErrorBoundary: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  /**
   * Renders its default slot only on the client, with an optional server fallback.
   *
   * @see https://nuxt.com/docs/4.x/api/components/client-only
   */
  ClientOnly: typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']
  /**
   * Renders its content only during development.
   *
   * @see https://nuxt.com/docs/4.x/api/components/dev-only
   */
  DevOnly: typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']
  ServerPlaceholder: typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']
  /**
   * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
   */
  NuxtLink: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']
  /**
   * Displays a progress bar during page navigation.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
   */
  NuxtLoadingIndicator: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  /**
   * Formats dates and times consistently across server and client using the user's locale.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
   */
  NuxtTime: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  /**
   * Announces route changes to assistive technologies using the current page title.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
   */
  NuxtRouteAnnouncer: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  /**
   * Announces dynamic content changes to assistive technologies.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
   */
  NuxtAnnouncer: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']
  /**
   * Renders an optimized image through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
   */
  NuxtImg: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  /**
   * Renders responsive optimized images through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
   */
  NuxtPicture: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  /**
   * Renders the current page from the `pages/` directory.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
   */
  NuxtPage: typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']
  NoScript: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']
  Link: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']
  Base: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']
  Title: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']
  Meta: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']
  Style: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']
  Head: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']
  Html: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']
  Body: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']
  /**
   * Renders a non-interactive server component without shipping client-side JavaScript.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
   */
  NuxtIsland: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']
  LazyAsyncView: LazyComponent<typeof import("../../app/components/feedback/AsyncView.vue")['default']>
  LazyInlineAlert: LazyComponent<typeof import("../../app/components/feedback/InlineAlert.vue")['default']>
  LazyStateBlock: LazyComponent<typeof import("../../app/components/feedback/StateBlock.vue")['default']>
  LazyToastHost: LazyComponent<typeof import("../../app/components/feedback/ToastHost.vue")['default']>
  LazyAdminSidebar: LazyComponent<typeof import("../../app/components/layout/AdminSidebar.vue")['default']>
  LazyAnnouncementBar: LazyComponent<typeof import("../../app/components/layout/AnnouncementBar.vue")['default']>
  LazyDemoBanner: LazyComponent<typeof import("../../app/components/layout/DemoBanner.vue")['default']>
  LazyDemoPanel: LazyComponent<typeof import("../../app/components/layout/DemoPanel.vue")['default']>
  LazyPageHeader: LazyComponent<typeof import("../../app/components/layout/PageHeader.vue")['default']>
  LazyStoreFooter: LazyComponent<typeof import("../../app/components/layout/StoreFooter.vue")['default']>
  LazyStoreHeader: LazyComponent<typeof import("../../app/components/layout/StoreHeader.vue")['default']>
  LazyWhatsAppButton: LazyComponent<typeof import("../../app/components/layout/WhatsAppButton.vue")['default']>
  LazyAppButton: LazyComponent<typeof import("../../app/components/ui/AppButton.vue")['default']>
  LazyAppDialog: LazyComponent<typeof import("../../app/components/ui/AppDialog.vue")['default']>
  LazyCheckboxField: LazyComponent<typeof import("../../app/components/ui/CheckboxField.vue")['default']>
  LazyDataTable: LazyComponent<typeof import("../../app/components/ui/DataTable.vue")['default']>
  LazyMetricCard: LazyComponent<typeof import("../../app/components/ui/MetricCard.vue")['default']>
  LazyPaginationBar: LazyComponent<typeof import("../../app/components/ui/PaginationBar.vue")['default']>
  LazyQuantityStepper: LazyComponent<typeof import("../../app/components/ui/QuantityStepper.vue")['default']>
  LazyResponsiveImage: LazyComponent<typeof import("../../app/components/ui/ResponsiveImage.vue")['default']>
  LazySelectField: LazyComponent<typeof import("../../app/components/ui/SelectField.vue")['default']>
  LazyStatusBadge: LazyComponent<typeof import("../../app/components/ui/StatusBadge.vue")['default']>
  LazyTextField: LazyComponent<typeof import("../../app/components/ui/TextField.vue")['default']>
  LazyBrandAdmin: LazyComponent<typeof import("../../app/features/branding/components/BrandAdmin.vue")['default']>
  LazyWhatsAppSettings: LazyComponent<typeof import("../../app/features/branding/components/WhatsAppSettings.vue")['default']>
  LazyCartDrawer: LazyComponent<typeof import("../../app/features/cart/components/CartDrawer.vue")['default']>
  LazyCartEstimate: LazyComponent<typeof import("../../app/features/cart/components/CartEstimate.vue")['default']>
  LazyCartLines: LazyComponent<typeof import("../../app/features/cart/components/CartLines.vue")['default']>
  LazyCheckoutTotals: LazyComponent<typeof import("../../app/features/checkout/components/CheckoutTotals.vue")['default']>
  LazyPrivacyRequestForm: LazyComponent<typeof import("../../app/features/customers/components/PrivacyRequestForm.vue")['default']>
  LazyNotificationsAdmin: LazyComponent<typeof import("../../app/features/notifications/components/NotificationsAdmin.vue")['default']>
  LazyCartLineDesign: LazyComponent<typeof import("../../app/features/personalization/components/CartLineDesign.vue")['default']>
  LazyProductViewer3D: LazyComponent<typeof import("../../app/features/personalization/components/ProductViewer3D.vue")['default']>
  LazyZonePad: LazyComponent<typeof import("../../app/features/personalization/components/ZonePad.vue")['default']>
  LazyProductEditor: LazyComponent<typeof import("../../app/features/products/components/ProductEditor.vue")['default']>
  LazyTaxonomyAdmin: LazyComponent<typeof import("../../app/features/products/components/TaxonomyAdmin.vue")['default']>
  LazyPromotionEditor: LazyComponent<typeof import("../../app/features/promotions/components/PromotionEditor.vue")['default']>
  LazySecurityAdmin: LazyComponent<typeof import("../../app/features/security/components/SecurityAdmin.vue")['default']>
  LazySeoAdmin: LazyComponent<typeof import("../../app/features/seo/components/SeoAdmin.vue")['default']>
  LazyShippingAdmin: LazyComponent<typeof import("../../app/features/shipping/components/ShippingAdmin.vue")['default']>
  LazyCatalogFilters: LazyComponent<typeof import("../../app/features/storefront/components/CatalogFilters.vue")['default']>
  LazyContentPage: LazyComponent<typeof import("../../app/features/storefront/components/ContentPage.vue")['default']>
  LazyFeatureTabs: LazyComponent<typeof import("../../app/features/storefront/components/FeatureTabs.vue")['default']>
  LazyHeroCarousel: LazyComponent<typeof import("../../app/features/storefront/components/HeroCarousel.vue")['default']>
  LazyIndexGrid: LazyComponent<typeof import("../../app/features/storefront/components/IndexGrid.vue")['default']>
  LazyListingView: LazyComponent<typeof import("../../app/features/storefront/components/ListingView.vue")['default']>
  LazyProductCard: LazyComponent<typeof import("../../app/features/storefront/components/ProductCard.vue")['default']>
  LazyPromoSplit: LazyComponent<typeof import("../../app/features/storefront/components/PromoSplit.vue")['default']>
  LazySectionRenderer: LazyComponent<typeof import("../../app/features/storefront/components/SectionRenderer.vue")['default']>
  LazyTestimonialsCarousel: LazyComponent<typeof import("../../app/features/storefront/components/TestimonialsCarousel.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtWelcome>`.
   *
   * Displays the welcome screen used by new Nuxt projects.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
   */
  LazyNuxtWelcome: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtLayout>`.
   *
   * Renders the selected layout around pages or error content.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
   */
  LazyNuxtLayout: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  /**
   * Lazy-loaded version of `<NuxtErrorBoundary>`.
   *
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtErrorBoundary>`.
   *
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  /**
   * Lazy-loaded version of `<ClientOnly>`.
   *
   * Renders its default slot only on the client, with an optional server fallback.
   *
   * @see https://nuxt.com/docs/4.x/api/components/client-only
   */
  LazyClientOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']>
  /**
   * Lazy-loaded version of `<DevOnly>`.
   *
   * Renders its content only during development.
   *
   * @see https://nuxt.com/docs/4.x/api/components/dev-only
   */
  LazyDevOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']>
  LazyServerPlaceholder: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  /**
   * Lazy-loaded version of `<NuxtLink>`.
   *
   * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
   */
  LazyNuxtLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  /**
   * Lazy-loaded version of `<NuxtLoadingIndicator>`.
   *
   * Displays a progress bar during page navigation.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
   */
  LazyNuxtLoadingIndicator: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  /**
   * Lazy-loaded version of `<NuxtTime>`.
   *
   * Formats dates and times consistently across server and client using the user's locale.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
   */
  LazyNuxtTime: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtRouteAnnouncer>`.
   *
   * Announces route changes to assistive technologies using the current page title.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
   */
  LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  /**
   * Lazy-loaded version of `<NuxtAnnouncer>`.
   *
   * Announces dynamic content changes to assistive technologies.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
   */
  LazyNuxtAnnouncer: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']>
  /**
   * Lazy-loaded version of `<NuxtImg>`.
   *
   * Renders an optimized image through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
   */
  LazyNuxtImg: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  /**
   * Lazy-loaded version of `<NuxtPicture>`.
   *
   * Renders responsive optimized images through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
   */
  LazyNuxtPicture: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  /**
   * Lazy-loaded version of `<NuxtPage>`.
   *
   * Renders the current page from the `pages/` directory.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
   */
  LazyNuxtPage: LazyComponent<typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']>
  LazyNoScript: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  LazyLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']>
  LazyBase: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']>
  LazyTitle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']>
  LazyMeta: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']>
  LazyStyle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']>
  LazyHead: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']>
  LazyHtml: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']>
  LazyBody: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']>
  /**
   * Lazy-loaded version of `<NuxtIsland>`.
   *
   * Renders a non-interactive server component without shipping client-side JavaScript.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
   */
  LazyNuxtIsland: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export {}
