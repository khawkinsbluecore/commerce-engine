# Arquitectura, decisiones y contratos

## ADR-001 Monolito modular frontend
Un repositorio Nuxt 4 con 16 slices en `app/features`, layouts `default`, `checkout`, `account`, `admin`, `auth`. Sin microfrontends ni monorepo. Rutas públicas SSR; `/admin/**`, `/cuenta/**`, `/checkout/**`, `/carrito`, `/inicio-sesion` client-only, `no-store`, `noindex`.

## ADR-002 Perfiles y capacidades
`core/config/capabilities.ts`: perfiles versionados, overrides solo para capacidades conocidas (default deny), dependencias (`checkout.customerAccount` → `customers.accounts`). Navegación, middleware (`admin-auth`, `customer-auth`, `capability`) y casos de uso mock verifican capacidad + permiso. Es UX: el backend futuro debe autorizar cada operación.

## ADR-003 Modo mock
- Servicios creados por app/request en `plugins/01.commerce-services.ts` (sin singletons en SSR). Seeds deterministas (IDs estables) generan historial ejecutando los mismos flujos que la UI.
- **Decisión de persistencia:** el dataset sintético de cada tienda se guarda en `localStorage` (`cartref:demo-db:v1:{tenant}:{store}`) para que la demo sobreviva recargas; los archivos temporales de Medios se descartan al recargar. Riesgo aceptado solo en demo: pedidos demo contienen el contacto escrito en checkout → el banner pide no ingresar datos reales. Reset en «Escenarios».
- Sesión demo: `sessionStorage` guarda `{kind,userId,expiresAt}`; permisos se re-derivan de roles (no se confía en el storage).
- `appMode != demo` → `createHttpServices()` falla cerrado.

## ADR-004 Dinero, cotización e impuestos
Centavos enteros; parseo determinista de texto; descuento prorrateado (último centavo a la última línea elegible); impuesto por línea half-up con esquema ficticio configurable por tienda (Studio 0 %, Atelier 5 % ficticio, no ITBMS). Una promoción por pedido: cupón válido > mejor automática (empate: id menor). Envío gratis sobre subtotal − descuento.

## Flujos (commerce-flows)
- `placeOrder`: idempotente por key; valida contacto/dirección/términos; recalcula cotización, rechaza si vencida, sin stock, cupón inválido o total distinto; reserva stock y crea snapshots; registra comprador invitado (sin fusión por email); notificación `order_received`.
- `startPayment`/`simulateOutcome`: un intento efectivo por pedido; reintento solo tras failed/expired/cancelled; readquiere reserva; `offline` = sin cambios (UI «verificando»). Éxito: consume reserva una vez, uso de cupón una vez, notificación una vez. `expireReservations` libera reservas vencidas una vez.
- `transitionOrder`: transiciones explícitas (retiro ≠ envío), cancelar solo pendientes con motivo, bloqueo de cancelación pagada.

## Contratos
`CommerceServices` (`infrastructure/mock/mock-services.ts`) es el contrato que consumen las vistas; los inputs no aceptan campos de autoridad (paid, role, total arbitrario). El adaptador HTTP implementará la misma forma contra `/api/v1` (ver tabla 7.3 del documento). Errores discriminados en `core/errors/app-error.ts` con correlationId no sensible.

## Seguridad y privacidad (frontend)
Sin `v-html` (regla eslint), JSON-LD escapado, URLs de imagen allowlist HTTPS, CTA solo rutas internas, `returnTo` validado, plantillas con variables allowlist, CSV con protección de fórmulas, contactos enmascarados en tablas/logs, cookies solo `cartref_demo_store` (esencial), sin trackers. robots.txt `Disallow: /` y meta noindex en toda la demo.

## Riesgos / pendientes
Concurrencia real, transacciones, IPN Yappy V2, Keycloak/OIDC, facturación DGI, CSP con nonce, @nuxt/image con CDN propio, i18n centralizado, sitemap servido por backend, redirecciones 301 reales.
