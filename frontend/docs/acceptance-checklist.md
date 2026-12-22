# Checklist de aceptación manual (AC-01..14)

Entorno: preview Emergent, Nuxt dev, Chrome (Playwright). Estado "pendiente" = no ejecutado formalmente.

| ID | Estado | Evidencia / nota |
|---|---|---|
| AC-01 Navegación y responsive | Parcial | Home, catálogo, PDP, carrito, admin renderizan (1440px). Móvil pendiente de revisión completa. |
| AC-02 CRUD producto | Pendiente | Editor con variantes, SKU duplicado rechazado por `validateProduct`. |
| AC-03 Carrito persistente/scope/corrupto | Pendiente | Clave por tenant/store, Zod, TTL. |
| AC-04 Compra invitado retiro/delivery + cupón | Parcial | Delivery local $34.00 verificado end-to-end. |
| AC-05 Pago success/failure/pending/timeout/offline | Parcial | Success verificado; resto implementado. |
| AC-06 Pedido, reserva y stock | Parcial | Pedido pagado visible en dashboard. |
| AC-07 Agotado, precio cambiado, expiración, cancelación | Pendiente | Reloj demo +20 min. |
| AC-08 Promoción y zona | Pendiente | |
| AC-09 Marca, preview, publicar, cambio de tienda | Pendiente | Contraste bloquea publicación. |
| AC-10 Medios y plantillas | Pendiente | |
| AC-11 Analytics vs pedidos | Pendiente | |
| AC-12 HTML público, 404, noindex | Parcial | 404 para slug inexistente y borrador verificados por curl. |
| AC-13 Roles, acceso directo, logout, privacidad | Pendiente | |
| AC-14 Lint/typecheck/build | Pendiente | |
