# Cartref Commerce Engine (frontend demo)

Un único motor de comercio (Nuxt 4 + Vue 3 + TypeScript strict + Pinia + Tailwind v4 + Zod + lucide) con dos perfiles comerciales (`commerce`, `ecommerce`) y dos tiendas ficticias:

| Tienda | Perfil | Preset |
|---|---|---|
| Studio Demo Café | Commerce (simplificado) | minimal-retail |
| Atelier Demo Home | E-commerce (ampliado) | editorial-boutique |

**Estado:** demo navegable de extremo a extremo con datos sintéticos. No es una plataforma lista para vender: no hay backend, cobros, correos, autenticación ni facturación reales.

## Scripts
`yarn dev` / `yarn start` (puerto 3000) · `yarn build` · `yarn preview` · `yarn typecheck` · `yarn lint`. Node ≥ 20.

## Demo
- Banner DEMO persistente: cambiar de tienda, ir a Tienda/Backoffice y abrir **Escenarios** (error de red, Yappy no disponible, fallo de notificaciones, catálogo vacío, latencia, adelantar reloj 20 min para vencer reservas, expirar sesión, **restablecer demo**).
- Acceso: `/inicio-sesion` con personas ficticias sin contraseña: Owner, Catalog Manager, Order Operator, Analyst. Compradores con cuenta (solo Atelier): Ana Demo Pérez, Luis Demo Castillo.
- Cupones Studio: `BIENVENIDA10`, `CAFE3` (−$3 desde $20), `VENCIDO5` (vencido), `AGOTADO` (límite agotado). Atelier: `ATELIER15` (cerámica, mín. $50), `NAVIDAD20` (programado) y promoción automática de lino.
- Ejemplo del documento: 2 × taza $15.00 + `CAFE3` + delivery local $4.00 = **$31.00**.

## Estructura
`app/core` (config, capacidades, errores, puertos, utilidades puras) · `app/features/<16 dominios>` (domain = reglas puras; components) · `app/commerce-flows` (checkout, pago, pedidos: orquestan stock, pagos, notificaciones y auditoría) · `app/infrastructure` (mock in-memory + seeds deterministas, adaptador HTTP fail-closed, storage) · `app/plugins` (composition root) · `app/stores` (sesión, carrito) · `app/pages` (rutas delgadas).

## Limitaciones
Ver `docs/architecture.md` (ADRs y riesgos) y `docs/acceptance-checklist.md`. Pruebas automatizadas: fase posterior (no incluidas por diseño).
