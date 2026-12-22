import type { ComputedRef, MaybeRef } from "vue";
import type { ComponentProps } from "../../node_modules/vue-component-type-helpers/index.js";

declare module 'nuxt/app' {
  interface NuxtLayouts {
    account: ComponentProps<typeof import("/app/frontend/app/layouts/account.vue").default>
    admin: ComponentProps<typeof import("/app/frontend/app/layouts/admin.vue").default>
    auth: ComponentProps<typeof import("/app/frontend/app/layouts/auth.vue").default>
    checkout: ComponentProps<typeof import("/app/frontend/app/layouts/checkout.vue").default>
    default: ComponentProps<typeof import("/app/frontend/app/layouts/default.vue").default>
  }
  export type LayoutKey = keyof NuxtLayouts extends never ? string : keyof NuxtLayouts
  interface PageMeta {
    layout?: MaybeRef<LayoutKey | false> | ComputedRef<LayoutKey | false> | {
      [K in LayoutKey]: {
        name?: MaybeRef<K | false> | ComputedRef<K | false>
        props?: NuxtLayouts[K]
      }
    }[LayoutKey]
  }
}