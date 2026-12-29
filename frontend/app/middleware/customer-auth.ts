import { createError, defineNuxtRouteMiddleware, navigateTo, useNuxtApp } from '#imports'
import { hasCapability } from '~/core/config/capabilities'
import { useSessionStore } from '~/stores/session'

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  if (!hasCapability(useNuxtApp().$commerce.storefront.capabilities().resolved, 'customers.accounts'))
    throw createError({ statusCode: 404, statusMessage: 'Las cuentas de comprador no están disponibles en esta tienda' })
  const session = useSessionStore()
  if (!session.isValid() || !session.isCustomer) return navigateTo({ path: '/inicio-sesion', query: { returnTo: to.fullPath, tipo: 'comprador' } })
})
