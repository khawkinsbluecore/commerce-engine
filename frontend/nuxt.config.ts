import { defineNuxtConfig } from 'nuxt/config'
import tailwindcss from '@tailwindcss/vite'

const privateRoute = { ssr: false, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', '@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  typescript: { strict: true },
  components: [
    { path: '~/components', pathPrefix: false },
    { path: '~/features', pathPrefix: false, extensions: ['vue'] },
  ],
  runtimeConfig: {
    public: {
      appMode: 'demo',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es-PA' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
      ],
    },
  },
  routeRules: {
    '/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff' } },
    '/admin/**': privateRoute,
    '/cuenta/**': privateRoute,
    '/checkout/**': privateRoute,
    '/carrito': privateRoute,
    '/inicio-sesion': privateRoute,
    '/producto/**': { ssr: false },
    '/personalizar/**': { ssr: false },
    '/categorias/**': { ssr: false },
    '/colecciones/**': { ssr: false },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: { include: ['lucide-vue-next', 'zod'] },
    server: { allowedHosts: true, hmr: { clientPort: 443, protocol: 'wss' } },
  },
  eslint: { config: { stylistic: false } },
})
