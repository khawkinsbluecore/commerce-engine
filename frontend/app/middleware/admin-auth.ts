import { createError, defineNuxtRouteMiddleware, navigateTo, useNuxtApp } from '#imports'
import { hasCapability } from '~/core/config/capabilities'
import { can, ruleForAdminPath } from '~/features/security/domain/security'
import { useSessionStore } from '~/stores/session'

/** UX guard only: real authorization will be enforced by the backend on every operation. */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  const session = useSessionStore()
  if (!session.isValid() || !session.isStaff) {
    if (session.session) session.expired = true
    return navigateTo({ path: '/inicio-sesion', query: { returnTo: to.fullPath } })
  }
  const rule = ruleForAdminPath(to.path)
  if (!rule) throw createError({ statusCode: 404, statusMessage: 'Sección no encontrada' })
  if (rule.permission && !can(session.session?.permissions, rule.permission)) throw createError({ statusCode: 403, statusMessage: 'Tu rol demo no tiene acceso a esta sección' })
  const cap = 'capability' in rule ? rule.capability : undefined
  if (cap && !hasCapability(useNuxtApp().$commerce.storefront.capabilities().resolved, cap)) throw createError({ statusCode: 403, statusMessage: 'Función no disponible en el perfil de esta tienda' })
})
