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

## Backlog (from test report iteration_1)
P0: dashboard shows recent orders to roles without orders.read; checkout result ownership check; role/disable changes apply to live sessions; multi-tab overwrite of stored data; variant regeneration loses stock; SEO slug uniqueness
P1: cart qty vs stock, discounted cart total, notification body, media grid refresh/object URL, zone assignment UI, unsaved brand preview, promo end date TZ, coupon limit on pending orders, retry after expiry
P2: buyer data not persisted in storage, storage write failure feedback, mobile pass, automated tests
