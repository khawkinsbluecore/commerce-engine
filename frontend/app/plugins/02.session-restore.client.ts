import { defineNuxtPlugin } from '#imports'
import { useSessionStore } from '~/stores/session'
import { useCartStore } from '~/stores/cart'

export default defineNuxtPlugin(async () => {
  const session = useSessionStore()
  const cart = useCartStore()
  cart.hydrate()
  await session.restore()
})
