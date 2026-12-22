import type { NavigationGuard } from 'vue-router'
export type MiddlewareKey = "admin-auth" | "capability" | "customer-auth"
declare module 'nuxt/app' {
  interface PageMeta {
    middleware?: MiddlewareKey | NavigationGuard | Array<MiddlewareKey | NavigationGuard>
  }
}