# Cartref Commerce Engine — PRD

## Original problem statement
"Desarrolla mi Cartref Engine acorde a lo especificado en el archivo .md adjuntado" (CARTREF-COMMERCE-ENGINE-FRONTEND-v1.0.md). Choices: Nuxt 4 + Vue 3; full journey + 16 navigable modules; sequential iterations. Frontend-only, mock data, no backend/tests in this phase.

## Architecture
Nuxt 4 / Vue 3 / TS strict / Pinia / Tailwind v4 / Zod in /app/frontend/app: core, features (16 domains), commerce-flows, infrastructure (mock services + deterministic seeds, localStorage persistence, fail-closed HTTP adapter), stores, layouts, pages. Two demo stores: Studio Demo Café (commerce) and Atelier Demo Home (ecommerce). Docs: frontend/README.md, docs/architecture.md, docs/acceptance-checklist.md.

## Implemented (Dec 2026)
- Storefront (home, catalog, PDP, categories, collections, pages, legal, contact), cart drawer/page, guest checkout pickup/delivery, simulated Yappy payment, result page
- Customer account (orders, profile, privacy) — Atelier
- Backoffice: dashboard, orders, payments, customers, promotions, products, categories, collections, inventory, content, brand, media, SEO, shipping, notifications, analytics, security
- Demo banner + scenarios panel (errors, clock advance, reset)
- Testing iteration 1 fixes: expired reservations released on browse/quote, product/category/collection pages render client-side (new items no longer 404), inventory adjust double-click guard, "Pagados" filter uses payment status

- Dec 2026 (iteration 2): cart shows discounted total with coupon (CartEstimate in page + drawer), price-change approval, stock-capped add; mobile review (compact demo banner, catalog filter toggle, cart/checkout overflow fixes); spec audit closed gaps in promotions (product scope, filters, duplicate, activate), shipping (new methods, pickup fields, zone assignment), brand (logo from Media, mobile preview), media refresh, notifications (body, simulated send), analytics period comparison, SEO (slug uniqueness, OG image, canonical), security (invite form, activity filters, live permissions, session-expiry redirect), order result ownership + public projection, docs/handoff.md. App served as production build (yarn start = nuxt build + node).

## Backlog (from test report iteration_2)
P0: account order detail exposes staff notes (BUG-048); renamed info/legal pages SSR 404 (BUG-011); variant rename + new value loses stock (BUG-025); featured/quote not expiring reservations (BUG-016)
P1: checkout/placeOrder doesn't enforce accepted prices (061); empty zone assignment = unrestricted (063); pickup fee shown "Gratis" (076); expired attempt can still succeed (075); cart not synced across tabs (072); media uploads lost on reload (060)
P2: canonical override, OG meta on pages/categories, gross sales comparison, duplicate invite emails, coupon duplicate code truncation, brand preview without saving, multi-tab atomic writes
