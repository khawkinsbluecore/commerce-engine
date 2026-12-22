# Informe de cierre frontend y handoff (v1.0 demo)

Entorno: preview Emergent, `yarn start` = `nuxt build` + servidor Nitro (Node 20). Comandos ejecutados en la iteración de cierre: `nuxt typecheck` (0 errores), `eslint app --quiet` (0 errores), `oxlint` (0), `nuxt build` (OK, cliente 790 kB / 283 kB gzip).

**No es una plataforma lista para producción comercial.** Todo cobro, correo, sesión y almacenamiento es simulado en el navegador.

## Estado por módulo (16 slices)

| # | Módulo | Estado | Notas |
|---|---|---|---|
| 1 | Storefront | Completo | Home, catálogo con filtros sincronizados a la URL (back/forward), PDP con variantes y precio final con impuesto, categorías, colecciones, páginas, contacto, legales con versión. |
| 2 | Productos | Completo | CRUD, duplicar como borrador, archivar, edición masiva (E-commerce), variantes con migración de stock al renombrar opciones, SEO por producto. |
| 3 | Carrito | Completo | Persistencia por tenant/tienda, Zod, TTL, límite por stock, alerta y aprobación de cambio de precio, total estimado con cupón/promoción e impuesto. |
| 4 | Checkout | Completo | Página única (Commerce) o asistente (E-commerce), invitado/cuenta, retiro/delivery, revisión legal, idempotencia, errores visibles de carga. |
| 5 | Pagos Yappy (simulado) | Completo | Éxito/rechazo/pendiente/timeout/sin comunicación; reintento con nueva clave; acceso al resultado solo para el comprador del pedido (token por pestaña) o su cuenta. |
| 6 | Pedidos | Completo | Pestañas, transiciones, notas (sin duplicado), impresión, exportación CSV con filtros activos. |
| 7 | Inventario | Completo | Físico/reservado/disponible, ajustes sin doble clic, ledger filtrable por SKU/pedido. Reservas vencidas se liberan al navegar/cotizar. |
| 8 | Clientes | Completo | Registro desde pedidos, contacto enmascarado, cuenta demo, direcciones, solicitudes de derechos. |
| 9 | Promociones | Completo | % / monto fijo, ámbito tienda/categorías/productos, filtros, duplicar, activar/desactivar, límites que cuentan pedidos pendientes. |
| 10 | Envíos | Completo | Métodos (crear delivery, retiro con dirección/horario), zonas con prioridad y asignación a métodos. |
| 11 | Marca | Completo | Tokens validados, logo desde Medios, contraste bloqueante, vista previa escritorio/móvil del borrador, publicar. |
| 12 | Medios | Completo | Validación tipo/tamaño/decodificación, archivos temporales usables en la sesión, alt/carpetas, bloqueo de archivado referenciado. |
| 13 | Notificaciones | Completo | Registro con asunto y contenido renderizado, plantillas con variables permitidas, envío simulado. |
| 14 | Analítica | Completo | KPIs del dataset, comparación con el período anterior, serie diaria, top productos, CSV. |
| 15 | SEO | Completo | Metadatos, slug único validado, imagen Open Graph, canonical, sitemap de vista previa, redirecciones declarativas. |
| 16 | Seguridad | Completo (demo) | Personas ficticias, permisos re-evaluados en cada operación, dashboard filtrado por permiso, expiración con redirección, invitaciones, matriz de roles, actividad filtrable, privacidad. |

## Decisiones añadidas
- ADR-005: `/producto/**`, `/categorias/**`, `/colecciones/**` se renderizan en cliente porque los datos creados en el backoffice viven solo en el navegador; el servidor no puede conocerlos. Con backend real vuelven a SSR con 404 HTTP.
- ADR-006: el preview sirve el build de producción para evitar cientos de módulos de desarrollo (límite de peticiones del proxy). `yarn dev` mantiene recarga en caliente.
- ADR-007: sincronización entre pestañas mediante el evento `storage`; la última escritura gana (no hay transacciones en el mock).

## Limitaciones conocidas (para backend/QA)
- Concurrencia real, transacciones y autoridad de precios/stock: responsabilidad del backend.
- Los pedidos demo guardan el contacto escrito en el checkout dentro de `localStorage` del navegador (la demo pide no ingresar datos reales).
- Imágenes y fuentes se cargan desde CDNs públicos (Unsplash/Pexels/Google Fonts).
- Sin pruebas automatizadas (fase QA posterior, según el documento).

## Próxima fase
NestJS + PostgreSQL implementando `CommerceServices` (ver `infrastructure/mock/mock-services.ts`) vía `http-services.ts`; Keycloak/OIDC; Yappy V2 server-side con IPN; notificaciones reales; Cypress/unitarias contra mocks.
