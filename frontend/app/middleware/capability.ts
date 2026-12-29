import { createError, defineNuxtRouteMiddleware, useNuxtApp } from '#imports'
import { hasCapability } from '~/core/config/capabilities'

/** Blocks direct access to routes whose `meta.capability` is not enabled for the store profile. */
export default defineNuxtRouteMiddleware((to) => {
  const cap = to.meta.capability as string | undefined
  if (cap && !hasCapability(useNuxtApp().$commerce.storefront.capabilities().resolved, cap))
    throw createError({ statusCode: 404, statusMessage: 'Función no disponible en el perfil de esta tienda' })
})
