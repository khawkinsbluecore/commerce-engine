# Cartref Commerce Engine — Especificación técnica y directiva de desarrollo frontend

**Ámbito:** frontend funcional, con datos ficticios y contratos para el backend futuro.  
**Estado:** propuesta de arquitectura y plan de implementación, no certificación de cumplimiento ni plataforma lista para operar ventas.

---

## 1. Instrucción principal para Codex

Actúa como arquitecto de software y desarrollador frontend senior especializado en Vue, Nuxt, TypeScript, plataformas de comercio electrónico, accesibilidad, diseño de sistemas y seguridad por diseño.

Desarrolla **Cartref Commerce Engine**, una base tecnológica propia, reutilizable y configurable que permita a Cartref Studio comercializar dos soluciones: **Cartref Commerce** (comercio electrónico simplificado) y **Cartref E-commerce** (tienda en línea con mayor autonomía y capacidades operativas).

No desarrolles dos productos independientes. Construye un único motor de comercio y un único código fuente, con módulos de dominio compartidos, perfiles comerciales, configuración por tienda y componentes visuales personalizables. Prioriza la sostenibilidad para un equipo de dos personas, evitando bifurcaciones por cliente, infraestructura innecesaria y dependencias redundantes.

El resultado de esta etapa debe ser un frontend navegable y funcional de extremo a extremo en modo demostración: administrar un comercio ficticio, publicar un producto, navegar el catálogo, agregar artículos, calcular un pedido, simular Yappy, gestionar el pedido y visualizar sus consecuencias de inventario y analítica.

### 1.1. Antes de modificar el repositorio

1. Implementa por fases verticales, con cambios pequeños y compilables; registra avances y pendientes en docs. No declares terminado un módulo por tener únicamente su maqueta.
2. No desarrolles backend NestJS, base de datos, endpoints de negocio de Nitro, Keycloak, Supabase conectado, webhooks reales, envío real de mensajes, cobros reales, pruebas unitarias ni Cypress. No despliegues ni publiques sin autorización explícita.
3. Ejecuta únicamente comprobaciones estáticas, typecheck, lint, compilación y verificaciones manuales locales en navegador. Las pruebas automatizadas serán una fase posterior.

### 1.2. Requisitos de alcance

- Tienda pública (storefront), panel administrativo (backoffice), checkout y área de comprador.
- Los 16 módulos descritos en este documento, con vistas funcionales, datos ficticios, reglas de interfaz y servicios desacoplados.
- Soporte de dos tiendas de demostración con identidades y configuraciones distintas, cambiables sin alterar componentes.
- Accesibilidad, responsive, SEO técnico, privacidad y seguridad desde el diseño.
- Simulación explícita de todos los flujos dependientes de servidor. La interfaz no debe aparentar cobros, facturación fiscal, autenticación o notificaciones reales.
- Contratos TypeScript para migrar a un backend real sin reescribir las vistas.
- Excluidos: marketplace, multi-moneda transaccional, integración ERP/POS, logística de terceros, suscripciones, cálculo fiscal legal automatizado, devoluciones monetarias reales, IA, page builder drag-and-drop, aplicaciones móviles nativas y gestión SaaS de facturación de Cartref OS. Dejar puntos de extensión, no implementar estos productos.

## 2. Visión del producto y perfiles comerciales

Cartref Commerce Engine es el motor; Commerce y E-commerce son perfiles de uso, no repositorios diferentes. La tienda de cada cliente se identifica por un contexto de comercio y puede tener un dominio, identidad, catálogo, políticas y capacidades propias.

### 2.1. Diferencias funcionales propuestas

Estas diferencias son una **propuesta inicial**, no una lista comercial contractual ni precios aprobados. Ambos perfiles usan los 16 dominios. Commerce prioriza pocos pasos y administración sencilla; E-commerce habilita mayor profundidad.

| Módulo | Commerce (simplificado) | E-commerce (ampliado) |
|---|---|---|
| Storefront | Home, catálogo, categorías, colecciones básicas, páginas legales e informativas | Lo anterior + filtros combinados, búsqueda enriquecida, colecciones editoriales y home modular |
| Product Management | Producto simple o variantes acotadas, imágenes, SKU y precios | Editor completo de opciones/variantes, edición masiva y organización avanzada |
| Shopping Cart | Carrito persistente, cantidades, resumen y cupón sencillo | Lo anterior + resumen detallado de reglas, disponibilidad y revalidación |
| Checkout | Invitado, entrega local/retiro, compra en pocos pasos | Invitado o cuenta, dirección guardada simulada, revisión por etapas |
| Payment Center | Yappy simulado, estado y detalle básico | Historial filtrable, intentos, referencias y conciliación visual simulada |
| Order Management | Bandeja, detalle y estados operativos | Filtros, historial de eventos, notas y exportación de datos sintéticos |
| Inventory | Stock disponible, ajuste manual e historial básico | Stock por variante, alertas, movimientos y reservas simuladas |
| Customer Management | Registro de comprador por pedido e historial mínimo | Cuenta simulada, perfil, historial, búsquedas y solicitudes de privacidad |
| Promotions | Cupones de porcentaje o monto con vigencia | Reglas por productos/categorías, mínimos, límites de uso, promociones automáticas |
| Shipping | Retiro en tienda y tarifa local fija | Zonas, múltiples opciones, umbrales de envío gratis y tarifas configurables |
| Brand Settings | Logo, paleta, tipografías y plantilla base | Variantes de layout, secciones ordenables y previsualización |
| Media Library | Imágenes y banners básicos | Biblioteca con filtros, carpetas lógicas, referencias y metadatos |
| Notifications | Plantillas de compra y estado | Plantillas adicionales, preferencias, registro de envíos simulados |
| Analytics | Resumen de ventas y pedidos | Filtros por período, serie temporal, ventas por producto y exportación |
| SEO | Títulos, descripciones, URLs amigables y sitemap público | Metadatos por entidad, Open Graph, canonical, redirecciones declarativas futuras |
| Security | Sesión demo y roles mínimos | Permisos granulares, actividad y gestión simulada de usuarios |

Las obligaciones de privacidad, transparencia, accesibilidad esencial, integridad de pagos e información legal son comunes e indisponibles como extras de pago. Ningún perfil permite eludir la validación de pedido, el control de stock o el acceso a derechos de privacidad.

### 2.2. Feature flags y configuración

- Perfiles base versionados: `commerce`, `ecommerce`.
- Usar nombres de capacidades semánticos: `catalog.advancedFilters`, `products.bulkEdit`, `checkout.customerAccount`, `promotions.advancedRules`, `shipping.zones`, `analytics.advanced`, `branding.sectionLayouts`, `security.granularRoles`.
- Resolver capacidades efectivas según perfil y overrides permitidos. Default deny para capacidades desconocidas. Validar coherencia entre dependencias: no habilitar cuenta en checkout si no existe módulo de comprador.
- Centralizar en `useCapabilities()` y un registro de módulos. Ocultar navegación no disponible, bloquear acceso directo y evitar acciones no soportadas aun si se visita una ruta manualmente. Esto es UX, no autorización real; el backend futuro verifica el entitlement y el permiso en cada operación.
- No utilizar `if (tenantId === 'cliente-x')` en vistas. No copiar componentes por marca. Variaciones via props, slots, design tokens y presets.
- No utilizar feature flags para desactivar seguridad, normas de privacidad, trazabilidad indispensable o información del consumidor.

Ejemplo conceptual (ajustar nombres finales al código):

```ts
type CommerceProfile = 'commerce' | 'ecommerce'
type Capability =
  | 'catalog.advancedFilters' | 'products.bulkEdit'
  | 'checkout.customerAccount' | 'promotions.advancedRules'
  | 'shipping.zones' | 'analytics.advanced'
  | 'branding.sectionLayouts' | 'security.granularRoles'

interface StorefrontConfig {
  schemaVersion: 1
  tenantId: string
  storeId: string
  profile: CommerceProfile
  name: string
  canonicalOrigin: string
  locale: 'es-PA'
  currency: 'USD' // moneda transaccional inicial; presentación según comercio
  timeZone: 'America/Panama'
  brand: BrandTokens
  capabilities: Partial<Record<Capability, boolean>>
  paymentMethods: Array<'yappy'>
  publicMerchant: PublicMerchantInfo
  policyVersions: { terms: string; privacy: string; returns: string }
}
```

La configuración pública nunca contiene credenciales, usuarios, costos internos, permisos sensibles, tokens ni llaves Yappy. Los datos administrativos son un contrato separado.

## 3. Arquitectura propuesta

### 3.1. Decisión: monolito modular frontend, no microfrontends

Un repositorio Nuxt con separación por dominios, dos layouts principales y un layout de checkout. Las rutas públicas se renderizan con SSR cuando sea beneficioso para SEO; el backoffice y datos privados son client-side/no-cache. SSR de Nuxt sirve HTML, no constituye el backend transaccional de Cartref. No implementar API ficticia en server/api para esconder la simulación; los adaptadores mock viven en el frontend y solo utilizan datos sintéticos. El backend real se diseñará posteriormente.

Esto reduce el costo de mantenimiento inicial. No adoptar Nx/Turborepo ni microfrontends en v1. Si más adelante se necesitan despliegues autónomos, se podrán extraer paquetes de dominio/UI con los contratos ya delimitados.

```mermaid
flowchart TD
    U[Comprador] --> S[Storefront Nuxt / layout tienda]
    A[Operador] --> B[Backoffice Nuxt / layout admin]
    S --> C[Checkout y cuenta]
    S --> F[Composable / casos de uso]
    B --> F
    C --> F
    F --> D[Dominios, reglas y contratos TypeScript]
    F --> P[Pinia: estado de interfaz y carrito]
    D --> R[Puertos de repositorio y servicios]
    R --> M[Adaptadores mock / datos ficticios]
    R -. fase backend .-> H[Adaptadores HTTP]
    H -. futuro .-> N[NestJS / API de Cartref]
    N -. futuro .-> DB[(PostgreSQL / Supabase)]
    N -. futuro .-> K[Keycloak / identidad]
    N -. futuro .-> Y[Yappy / notificaciones]
    T[Configuración de tienda y capacidades] --> S
    T --> B
    T --> F
```

### 3.2. Estrategia por cliente

- **Inicio:** un código fuente versionado y despliegues por tienda/configuración cuando se necesite aislamiento operativo. Es válido reutilizar un build con un preset público seleccionado para cada proyecto Vercel. No fijar un despliegue por cliente como obligación irreversible.
- **Evolución:** multi-tenant compartido/híbrido con resolución de dominio validada por backend/gateway, contexto de tenant/store, permisos, límites de recursos y claves de caché segregadas. No construir el sistema SaaS completo ahora.
- En demo: dos perfiles seleccionables mediante configuración pública de arranque o selector exclusivamente de demostración; identificar el comercio de forma inequívoca; al cambiar, reiniciar o recargar los estados de ese ámbito y no mostrar datos del otro. No resolver tiendas sensibles a partir de un parámetro URL sin autorización futura.
- Mantener URL canonical y marca según tienda. Ante dominio desconocido en una implementación posterior: 404, no mostrar otra tienda por defecto.
- El frontend no garantiza aislamiento real. En backend: validar pertenencia, RLS/controles de acceso equivalentes, claves de caché completas, almacenamiento y políticas por tenant, cuotas, rate limiting y consultas acotadas.
- No cargar datos de múltiples tiendas en un bundle de producción ni incluir mocks en deploy operativo. Datos demo explícitos, non-production. Deshabilitar indexación externa de cualquier demo desplegada.

### 3.3. Dependencias entre módulos

| Dominio | Fuente de verdad en frontend demo | Consume | Otros módulos que lo consumen |
|---|---|---|---|
| Storefront | Configuración + lecturas de catálogo | Products, Media, Brand, SEO, Inventory | Cart |
| Products | Product y Variant | Media | Storefront, Inventory, Cart, Promotions |
| Cart | Identidad de líneas y cantidades | Products, Promotions, Inventory | Checkout |
| Checkout | Borrador + cotización simulada | Cart, Shipping, Promotions, Security | Orders, Payments |
| Payments | Intento y resultado simulado | Referencia de Order | Orders, Analytics |
| Orders | Snapshot de compra e historial | Checkout, Payments | Inventory, Customers, Notifications, Analytics |
| Inventory | Posición y ledger de movimientos | Variant, eventos de Order | Storefront, Cart, Analytics |
| Customers | Perfil y referencias de pedido | Security, Orders | Checkout, Notifications |
| Promotions | Reglas y validación | Product, categoría, cotización | Cart, Checkout |
| Shipping | Zonas, métodos, cotización | Checkout | Orders |
| Brand | Tokens y preset | Media | Storefront, Checkout |
| Media | Asset, referencias | Configuración | Products, Brand, Storefront |
| Notifications | Plantilla y log sintético | Eventos de Order/Payment | Admin |
| Analytics | Proyecciones de pedidos/pagos | Orders, Payments, Inventory | Dashboard |
| SEO | Metadatos y rutas públicas | Storefront, Products, Brand | Render público |
| Security | Contexto de sesión/permiso demo | Contexto de tienda | Todas las acciones privadas |

No permitir dependencias circulares. Un caso de uso orquestador en `commerce-flows` coordina cambios de pedidos, pagos, stock y notificaciones; no encadenar store A -> store B -> store A. Los repositorios no importan componentes. Reglas puras no importan Pinia, Nuxt, DOM ni fetch.

## 4. Stack tecnológico

| Tecnología | Decisión y responsabilidad |
|---|---|
| Vue 3 | Composition API, SFC con script setup y TypeScript. |
| Nuxt 4.x estable compatible | Enrutamiento por archivos, layouts, SSR, carga diferida, metadata. Verificar versiones actuales y soporte antes de fijarlas. |
| TypeScript | strict, tipos de dominio, discriminated unions, no any implícito; normalizar errores y validar fronteras. |
| Node.js LTS + pnpm | Gestor sugerido para proyecto nuevo; respetar el existente si es adecuado. Fijar motores, una versión de gestor y lockfile. |
| Pinia + @pinia/nuxt | Carrito, sesión demo, contexto de tienda y estados compartidos específicos; evitar almacenar todas las consultas globalmente. |
| Nuxt useAsyncData/useFetch y $fetch | Lecturas SSR cuando sean apropiadas, HTTP futuro, claves explícitas, cancelación y manejo de errores. No duplicar cache con otra librería de queries inicialmente. |
| Tailwind CSS + primitives/headless accesibles (Nuxt UI compatible como opción principal) | Base de UI, tokens CSS, formularios, navegación, diálogos y tablas. Elegir una sola solución de componentes tras comprobar licencia, peso, compatibilidad. No mezclar varios frameworks. |
| Zod | Validación runtime de formularios, config, persistencia de carrito y DTOs externos. No sustituye validación del servidor. |
| @nuxt/image | Optimización de imágenes públicas, tamaños responsivos y fuentes confiables. Demo con assets locales autorizados. |
| @nuxt/eslint + Prettier (si procede) | Lint y formato sin reglas contradictorias; conservar configuración preexistente. |
| Intl.NumberFormat / Intl.DateTimeFormat | Moneda, fechas y es-PA sin dependencias innecesarias. |
| Iconos Lucide o biblioteca incluida en el UI kit | Un set consistente, licencia verificada. |
| CSS Grid/Flexbox + componente de gráficos ligero | Analytics accesible; preferir tablas y CSS si suficientes, añadir ECharts/Chart.js solo con razón y un único proveedor. |
| Git | Historial, ramas por alcance, commits pequeños; no introducir secrets en repositorio. |
| Futuro: NestJS, PostgreSQL/Supabase, Keycloak, Vercel/Railway | Alineación con estrategia tecnológica de Cartref; no conectar ahora. |
| Futuro: Vitest, Vue Test Utils, Cypress | Pruebas de reglas, componentes y flujo E2E. No instalar, configurar ni escribir tests en esta etapa. |

Usar APIs web estándar cuando basten. Si Nuxt UI requiere otro paquete de iconos o configuración oficial, seguir la versión instalada. Mantener dependencias directas mínimas, sin paquetes no mantenidos, auditar licencias y vulnerabilidades antes de producción.

## 5. Estructura de proyecto

Propuesta para repositorio nuevo. `app/` corresponde a estructura de Nuxt 4. `features/` implementa *slices* de dominio; su nombre evita confundirlo con los módulos de extensión de Nuxt (directorio reservado `modules/`). Rutas delgadas compuestas desde las features; imports explícitos de dominios para evitar colisiones de auto-imports.

```text
cartref-commerce-engine/
├── app/
│   ├── app.vue
│   ├── error.vue
│   ├── assets/
│   │   ├── css/{main,tokens,storefront,admin}.css
│   │   └── fonts/
│   ├── layouts/
│   │   ├── default.vue               # tienda
│   │   ├── checkout.vue
│   │   ├── account.vue
│   │   ├── admin.vue
│   │   └── auth.vue
│   ├── pages/
│   │   ├── index.vue
│   │   ├── catalogo/index.vue
│   │   ├── producto/[slug].vue
│   │   ├── categorias/{index,[slug]}.vue
│   │   ├── colecciones/{index,[slug]}.vue
│   │   ├── paginas/[slug].vue
│   │   ├── carrito.vue
│   │   ├── checkout/{index,resultado}.vue
│   │   ├── cuenta/{index,perfil,pedidos/[id],privacidad}.vue
│   │   ├── legal/[slug].vue
│   │   ├── contacto.vue
│   │   ├── inicio-sesion.vue
│   │   └── admin/
│   │       ├── index.vue
│   │       ├── productos/{index,nuevo,[id]}.vue
│   │       ├── categorias/index.vue
│   │       ├── colecciones/index.vue
│   │       ├── contenido/{index,[id]}.vue
│   │       ├── pedidos/{index,[id]}.vue
│   │       ├── pagos/{index,[id]}.vue
│   │       ├── inventario/{index,movimientos}.vue
│   │       ├── clientes/{index,[id]}.vue
│   │       ├── promociones/{index,nuevo,[id]}.vue
│   │       ├── envios/{index,zonas,metodos}.vue
│   │       ├── marca/{index,preview}.vue
│   │       ├── medios/index.vue
│   │       ├── notificaciones/{index,plantillas,[id]}.vue
│   │       ├── analitica/index.vue
│   │       ├── seo/{index,[id]}.vue
│   │       └── seguridad/{index,usuarios,roles,actividad,privacidad}.vue
│   ├── components/
│   │   ├── ui/                       # design system genérico
│   │   ├── layout/                   # header, footer, sidebar, shells
│   │   └── feedback/                 # loading, error, empty, toast
│   ├── composables/
│   │   ├── useStoreContext.ts
│   │   ├── useCapabilities.ts
│   │   ├── usePermissions.ts
│   │   └── useAppError.ts
│   ├── middleware/
│   │   ├── admin-auth.ts
│   │   ├── customer-auth.ts
│   │   └── capability.ts
│   ├── plugins/
│   │   └── commerce-services.ts      # composition root, instancias por app/request
│   ├── features/
│   │   ├── storefront/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── payments/
│   │   ├── orders/
│   │   ├── inventory/
│   │   ├── customers/
│   │   ├── promotions/
│   │   ├── shipping/
│   │   ├── branding/
│   │   ├── media/
│   │   ├── notifications/
│   │   ├── analytics/
│   │   ├── seo/
│   │   └── security/
│   ├── commerce-flows/               # checkout, payment reconciliation, fulfillment
│   ├── core/
│   │   ├── config/                   # perfiles, registro, schemas
│   │   ├── context/                  # store identity, query keys
│   │   ├── ports/                    # client factory, clock, storage, id generation
│   │   ├── errors/
│   │   └── utils/                    # money, slug, date; funciones puras
│   ├── infrastructure/
│   │   ├── mock/                     # repositorios mock, seed, escenarios
│   │   ├── http/                     # contrato/factory y cliente HTTP futuro
│   │   └── storage/                  # adaptador carrito, schema versión
│   └── stores/                       # solo estado global transversal/contexto
├── public/
│   ├── demo/                         # solo imágenes/recursos públicos ficticios
│   └── favicon.ico
├── docs/
│   ├── architecture.md
│   ├── module-map.md
│   ├── api-contracts.md
│   ├── data-model.md
│   ├── demo-scenarios.md
│   ├── security-privacy.md
│   ├── decisions/
│   ├── acceptance-checklist.md
│   └── roadmap.md
├── nuxt.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── package.json
├── pnpm-lock.yaml
├── .env.example                     # nombres y valores públicos de ejemplo solamente
├── .gitignore
└── README.md
```

No crear carpetas vacías solo por cumplir el árbol. Crear las necesarias por fase. Las llaves del árbol representan varios archivos, no nombres literales. Si el repositorio ya posee convenciones coherentes, adaptar sin duplicarlas. No crear carpetas ni configuraciones de pruebas todavía.

### 5.1. Estructura de cada feature

Ejemplo de dominio Products (aplicar únicamente subcarpetas pertinentes):

```text
features/products/
├── domain/
│   ├── product.ts             # tipos, invariantes y reglas puras
│   ├── variant.ts
│   └── product.schema.ts
├── application/
│   ├── product.repository.ts  # puerto (interfaz)
│   ├── product.service.ts    # casos de uso
│   └── product.mapper.ts     # conversión DTO <-> dominio si aplica
├── components/
│   ├── ProductCard.vue
│   ├── ProductForm.vue
│   ├── VariantEditor.vue
│   └── ProductTable.vue
├── composables/
│   ├── useProductList.ts
│   └── useProductEditor.ts
├── products.store.ts         # solo si requiere estado compartido
└── index.ts                  # exports públicos del slice
```

Evitar abstracciones vacías (por ejemplo una clase que únicamente llama a otra sin aportar valor). Un service procesa casos de uso, el repository realiza acceso a datos; composables coordinan estado y UI, y las vistas presentan/componen. Inyección desde plugin; ninguna vista importa directamente `mock/` o usa fetch directamente para entidades.

## 6. Modelo de datos y reglas transversales

### 6.1. Entidades principales

| Entidad | Campos mínimos y vínculos |
|---|---|
| Store / Merchant | tenantId, storeId, profile, locale, currency, timezone, merchantInfo, configVersion |
| BrandTokens | logoAssetId, colors semánticos, fontFamily, radius, spacing preset, layoutPreset, sections y estado draft/published |
| Page | id, slug, title, sections tipadas, seo, publishStatus, updatedAt |
| Category / Collection | id, slug, name, description, coverAssetId, parentId opcional (categoría), productIds, publishStatus |
| Product | id, storeId, slug, name, description, categoryIds, collectionIds, assetIds, options, status (draft/active/archived), taxCategory, SEO |
| Variant | id, productId, sku, optionValues, priceMinor, compareAtPriceMinor opcional, active, assetId opcional, inventoryPolicy |
| InventoryPosition | variantId, locationId, onHand, reserved, available calculado |
| InventoryMovement | id, variantId, locationId, reason, onHandDelta, reservedDelta, orderId?, actorId, createdAt |
| Cart | id, version, storeId, currency, lines {variantId, quantity}, couponCode?, updatedAt |
| Quote | id, cartVersion, lineSnapshots, subtotalMinor, discountMinor, taxMinor, shippingMinor, totalMinor, expiresAt, currency |
| CheckoutDraft | contacto mínimo, método, dirección si delivery, policy versions, preferencias, quoteId |
| Order | id, storeId, orderNumber, customerId?, estado comercial, paymentStatus, fulfillmentStatus, snapshots inmutables, totals, delivery, policy acceptances, createdAt |
| PaymentAttempt | id, orderId, provider, status, amountMinor, currency, providerRef?, createdAt, updatedAt; sin objetos secretos |
| Customer | id, nombre, email, teléfono opcional, referencias de pedidos, preferencias y timestamps |
| Address | id, provincia/distrito/corregimiento según configuración, dirección/calle y referencia necesaria, contactId |
| Promotion | id, code?, mode, value, scope, startAt, endAt, minimumMinor, usageLimit, status, combinability |
| ShippingZone / Method | id, storeId, áreas elegibles, methodType, feeMinor, freeThresholdMinor?, etaText, enabled |
| Asset | id, name, mimeType, width?, height?, size, src público seguro, altText, folderId?, references |
| NotificationTemplate / Log | type, channel, subject, body, enabled, status demo, orderId?, timestamps; destinatario enmascarado |
| SeoMetadata / Redirect | title, description, slug, canonical, ogAssetId, indexable, from/to si aplica |
| DemoSession / Role | userId, roleIds, permission list, scope, storeId, expiresAt (datos ficticios) |
| AuditEvent / PrivacyRequest | actorId, action, subjectRef, storeId, timestamp, result; solicitud, tipo, estado, plazo revisable; no almacenar payload sensible |

Cada entidad persistida o recuperada está acotada a storeId/tenantId en su repositorio (aunque no se repita en cada fila de la tabla). IDs opacos, sin inferir permisos a partir del identificador. Fechas ISO UTC, zona America/Panama en vista. Slugs únicos por comercio y tipo. Los productos simples tienen una variante por defecto; el carrito trabaja siempre por variantId, no por productId.

### 6.2. Moneda, descuentos e impuestos

- Guardar importes en centavos enteros seguros (USD); rechazar negativos, NaN, overflow y entradas ambiguas. Introducir decimal como texto y convertir de manera determinista, no sumar floats.
- `subtotal = sum(unitPriceMinor * quantity)`; descuentos limitados a líneas elegibles y subtotal; cotización con monto de entrega, impuesto y total. Definir política de redondeo por línea, reparto de descuento y último centavo.
- Configurar explícitamente si el precio incluye impuesto o si se añade; no duplicarlo. Mostrar al comprador precio final y desglose antes de confirmar. Usar un esquema de impuestos ficticio configurable; no asumir una tarifa universal de ITBMS, ni declarar cumplimiento fiscal.
- La cotización demo usa una regla pura común; backend recalculará y validará precios, impuestos, promociones, stock, entrega y moneda. El cliente no decide el monto a cobrar.
- Ejemplo sintético con precios antes de impuestos, impuesto de demostración cero y envío fijo: 2 × $15.00 = $30.00, cupón $3.00, delivery $4.00, total $31.00. No representa política tributaria real.

### 6.3. Estados e invariantes

Mantener ejes separados y mapear etiquetas en español, sin duplicar estados incompatibles en una única enumeración.

| Contexto | Estados propuestos | Regla |
|---|---|---|
| Product | draft, active, archived | Solo active visible y comprable; archived no elimina pedidos históricos. |
| Order lifecycle | pending, confirmed, processing, completed, cancelled | Confirmación requiere pago confirmado para Yappy; cancelar pedido pagado exige flujo de devolución futuro, no simular reembolso real. |
| Payment | pending, processing, succeeded, failed, expired, cancelled; refunded (futuro) | Solo confirmación del adaptador mock en demo; en producción confirmación backend. |
| Fulfillment | unfulfilled, preparing, ready_for_pickup, shipped, delivered, cancelled | Retiro y delivery tienen transiciones distintas; no enviar si pago no confirmado. |
| Promotion | draft, active, scheduled, expired, disabled | Vigencia y elegibilidad evaluadas a la hora de cotizar. |
| Notification | queued, simulated_sent, simulated_failed | No emitir correo o WhatsApp real. |
| Asset | ready, temporary, failed, archived | Archivo referenciado no se elimina sin resolver dependencia. |

Combinación de etiquetas visibles: pendiente de pago, pagado, procesándose, listo para retirar, enviado, entregado, cancelado. Un pago failed no transforma automáticamente un pedido en cancelado; puede reintentarse si el pedido sigue vigente, reserva válida o reacquirida y no existe un intento confirmado. Usar transiciones explícitas, mostrar acciones permitidas, bloquear las inválidas. Estados de pago y envío quedan visibles por separado.

Inventario demo: onHand >= 0, reserved >= 0, reserved <= onHand, available = onHand - reserved. Propuesta: al confirmar pedido pendiente reservar; pago confirmado consume reserva y descuenta onHand una sola vez; expiración o cancelación pendiente libera la reserva; devolución futura requiere movimiento explícito. Ajustes no pueden invalidar reservas. La demo puede efectuar pasos atomizados en un repositorio in-memory coordinado, pero no garantiza concurrencia real. Backend futuro implementará transacciones y bloqueos/optimismo, expiración durable, unicidad e idempotencia.

Notas/cambios de pago y fechas deben conservar orden cronológico. Reintento/refresh no duplica pedido, consumo de stock ni notificación. Los pedidos conservan nombre, SKU, opción, precio, tasas, entrega y descuentos de compra, incluso si el catálogo cambia después.

## 7. Contratos, servicios y simulación

### 7.1. Puertos de aplicación

```ts
interface StoreScope { tenantId: string; storeId: string }
interface ListQuery { page: number; pageSize: number; search?: string; sort?: string }
interface PageResult<T> { items: T[]; total: number; page: number; pageSize: number }

interface ProductRepository {
  list(scope: StoreScope, query: ListQuery): Promise<PageResult<Product>>
  get(scope: StoreScope, id: string): Promise<Product>
  save(scope: StoreScope, input: ProductInput): Promise<Product>
  archive(scope: StoreScope, id: string): Promise<void>
}

interface CheckoutService {
  quote(scope: StoreScope, input: QuoteInput): Promise<Quote>
  placeOrder(scope: StoreScope, input: PlaceOrderInput, idempotencyKey: string): Promise<Order>
}

interface PaymentGateway {
  start(scope: StoreScope, orderId: string, idempotencyKey: string): Promise<PaymentAttempt>
  getStatus(scope: StoreScope, attemptId: string): Promise<PaymentStatus>
}
```

Los nombres son orientativos. Definir inputs sin campos editables de autoridad (p. ej. no recibir paid, role, priceOverride ni total arbitrario desde checkout). El scope del contrato facilita separar datos demo; backend resolverá y verificará el scope de sesión/dominio, no confiará en IDs aportados por cliente.

DTOs explícitos separados cuando haga falta (PublicProduct vs AdminProduct, OrderSummary vs AdminOrderDetail), validación Zod, mapper y errores discriminados: VALIDATION, NOT_FOUND, UNAUTHENTICATED, FORBIDDEN, CONFLICT, STOCK_CHANGED, QUOTE_EXPIRED, PAYMENT_PENDING, PAYMENT_UNAVAILABLE, NETWORK, UNKNOWN. Usar errores de campo, mensajes en español comprensibles y correlationId no sensible.

### 7.2. Mock data y comportamiento realista

- Crear fixtures deterministas para dos comercios ficticios: p. ej. Studio Demo Café (Commerce) y Atelier Demo Home (E-commerce). Productos y clientes sintéticos, assets licenciados/propios; no usar datos de personas reales.
- Implementar `MockProductRepository`, `MockOrderRepository`, etc. con Promises, soporte de paginación, filtro, errores configurables y latencia artificial controlada. No llamar ningún servicio externo.
- Mock store de dominio in-memory por instancia de aplicación/request. El estado administrativo demo puede reiniciarse al refrescar: anunciarlo y ofrecer reset de demo. Si se necesita persistencia de CRUD entre refresh, solo guardar datasets sintéticos explícitamente permitidos y validados, con llave por tienda y versión, no entradas de comprador ni sesión. Preferir no persistir el formulario checkout ni datos administrativos. El carrito sí persiste como líneas no sensibles.
- Para el resultado de pago tras refresh, si el orderId demo ya no existe, mostrar estado no verificable y regreso seguro; nunca reconstruir ni inventar éxito. En producción recuperar la operación mediante endpoint autorizado.
- Evitar singletons mutables durante SSR; construir instancias por request, hidratar solo estado público y mantener repositorios privados client-only. Al cambiar perfil/store, invalidar cache de consultas, guardar/limpiar estado según scope, resetear sesión demo y cancelar peticiones viejas.
- Un selector de escenario exclusivo de entorno demo permite: stock agotado, precio cambiado, cupón inválido/expirado, pago pendiente/éxito/error/timeout/canal no disponible, usuario sin permiso, error de red y datasets vacíos. No dejar dicho selector visible en producción.
- Incluir README de acceso a demo, usuarios/roles ficticios sin contraseñas reales y reset. Deshabilitar todas las mutaciones simuladas si el entorno no es demo. Un modo API sin conexión implementada debe fallar cerrado, no caer silenciosamente en mock.

### 7.3. Contrato REST futuro (propuesta, no endpoints a implementar)

Prefijo `/api/v1`. La autenticación y contexto de tienda serán verificados por NestJS. Estándar de errores documentado, paginación, filtros permitidos, cancelación de solicitudes, versionado y validación de schemas. GET solo lectura; comandos de transición con verbos explícitos. Estas rutas podrán ajustarse al diseñar backend.

| Dominio | Público/cliente | Administración |
|---|---|---|
| Storefront | GET /storefront/config, /catalog, /pages/:slug | GET/PUT /admin/pages/:id, /admin/collections, /admin/categories |
| Products | GET /products/:slug | GET/POST /admin/products; GET/PATCH /admin/products/:id; POST /:id/archive bajo ese recurso |
| Cart | opcional /cart en futuro; actualmente local | — |
| Checkout | POST /checkout/quotes; POST /orders con Idempotency-Key | — |
| Payments | POST /orders/:id/payment-attempts; GET /payment-attempts/:id | GET /admin/payments; GET /admin/payments/:id |
| Orders | GET /me/orders/:id o acceso invitado seguro | GET /admin/orders; POST /admin/orders/:id/transitions |
| Inventory | disponibilidad pública derivada | GET /admin/inventory; POST /admin/inventory/adjustments; GET /admin/inventory/movements |
| Customers | GET/PATCH /me; GET /me/orders; POST /me/privacy-requests | GET /admin/customers/:id; GET /admin/privacy-requests |
| Promotions | POST /checkout/quotes con cupón | GET/POST /admin/promotions; PATCH /admin/promotions/:id |
| Shipping | POST /shipping/quotes | GET/PUT /admin/shipping/zones; /admin/shipping/methods |
| Brand | dentro de config pública | GET/PUT /admin/brand/draft; POST /admin/brand/publish |
| Media | URLs públicas aprobadas | GET /admin/media; contratos de carga firmada/confirmación futuros |
| Notifications | GET/PATCH /me/preferences | GET/PUT /admin/notifications/templates; GET /admin/notifications/logs |
| Analytics | — | GET /admin/analytics/summary; /admin/analytics/top-products |
| SEO | GET /storefront/sitemap-data | GET/PUT /admin/seo/:entityId; /admin/redirects |
| Security | GET /session; login/logout con proveedor futuro | GET/POST /admin/users; /admin/roles; GET /admin/audit-events |

Usuarios invitados no pueden consultar pedidos mediante ID predecible; definir acceso futuro por sesión verificada o token opaco, expirado y restringido, sin PII en URL. No implementar un login falso como si fuera real.

## 8. Diseño visual y componentes reutilizables

### 8.1. Sistema de diseño

- Storefront: identidad propia por comercio, mobile-first, diseño editorial/comercial limpio, navegación contextual, foco en productos, precio y compra. Backoffice: identidad funcional Cartref discreta, consistente, densa pero legible, sin depender de los colores del cliente.
- Tokens semánticos CSS: --color-bg/surface/text/muted/border/primary/on-primary/success/warning/danger/focus, radios, elevación, escala de spacing, tamaños y familias tipográficas. Separar tokens de sistema de tokens de marca; no permitir que personalización elimine contraste o estados de foco.
- Layouts públicos reutilizables (default, product, checkout, account) mediante componentes configurados, no HTML arbitrario introducido por tienda.
- Presets iniciales: minimal retail, editorial boutique; misma implementación con layouts definidos por registro de secciones tipadas. Previsualización de marca con datos no sensibles.
- Recursos de demo realistas y autorizados; usar formatos WebP/AVIF donde convenga. Sin assets propietarios copiados de tiendas existentes. Imágenes con proporciones reservadas; lazy-loading excepto hero/LCP.
- Evitar carruseles innecesarios, animación excesiva, falsas urgencias, reseñas inventadas aparentando reales y patrones oscuros.

### 8.2. Inventario de componentes compartidos

| Capa | Componentes propuestos | Responsabilidad |
|---|---|---|
| Primitivos | AppButton, AppLink, TextInput, TextArea, SelectField, CheckboxField, RadioGroup, QuantityStepper, MoneyInput, DateRangePicker, SwitchField | Estados hover/focus/disabled/loading, label/aria, validación, eventos tipados |
| Datos | DataTable, TableToolbar, SearchField, FilterBar, Pagination, SortSelector, StatusBadge, MetricCard, DefinitionList, MoneyDisplay | Listados reutilizables; tablas responsive y encabezados semánticos |
| Diálogos | AppDialog, Drawer, ConfirmDialog, DropdownMenu, Tabs, Tooltip, Toast | Foco controlado, Escape, restauración de foco, no solo color |
| Layout | StoreHeader, StoreNav, MobileNav, StoreFooter, Breadcrumbs, AdminSidebar, AdminTopbar, PageHeader, CheckoutShell, AccountNav | Accesos claros, navegación activa, compatibilidad de teclado |
| Feedback | LoadingSkeleton, EmptyState, ErrorState, FieldError, InlineAlert, NotFound, ForbiddenState, UnsavedChangesGuard | Estados reales; reintento y próxima acción accesible |
| Multimedia | ResponsiveImage, Gallery, MediaPicker, UploadPreview, ImageCropPreview (solo vista), AssetCard | Texto alternativo, previews locales, revocar object URLs |
| Permisos | CapabilityGate, PermissionGate, DemoBadge, SessionExpiredDialog | Ocultar/desactivar rutas y acciones UX; no controles de acceso reales |

Todos los formularios deben tener label, ayuda solo cuando sea útil, errores asociados, mensajes breves, guardado en progreso, protección de doble submit, navegación atrás y confirmación si hay cambios sin guardar. Las acciones destructivas siempre requieren confirmación/contexto.

### 8.3. Navegación del backoffice

- Inicio: dashboard operativo, accesos rápidos, últimos pedidos, alertas de stock y estado de demo.
- Ventas: Pedidos, Pagos, Clientes, Promociones.
- Catálogo: Productos, Categorías, Colecciones, Inventario.
- Tienda: Contenido, Marca, Medios, SEO.
- Operaciones: Envíos, Notificaciones.
- Análisis: Analytics.
- Configuración: Seguridad, Usuarios/Roles, Actividad, Solicitudes de privacidad.
- Filtrar elementos por capacidades y permisos. Menú móvil con drawer y cierre de teclado. Perfil de comprador separado del panel admin.

## 9. Especificación de los 16 módulos

Cada módulo debe implementar sus rutas, componentes, reglas, servicios y estados de interfaz. Los nombres de servicio/repositorio indican métodos esperados (no require un archivo por cada método). Todas las acciones siguientes son simuladas salvo transformaciones locales que son funcionales.

### 9.1. Storefront — Tienda pública

**Objetivo:** presentar identidad y catálogo, discovery, páginas informativas y acceso al carrito. No expone datos de operación internos.

| Vista | Contenido y acciones |
|---|---|
| / | Hero configurable, categorías destacadas, colecciones, grilla de productos, propuesta comercial y footer legal; cada enlace activo. |
| /catalogo | Búsqueda de nombre/SKU público si se permite, paginación, precio y disponibilidad, categoría, colección, orden y filtros según perfil; query string sincronizada sin PII. |
| /producto/:slug | Galería, nombre, descripción, precio final, variantes, cantidad, disponibilidad, agregar al carrito, condiciones de entrega y devoluciones; relacionados relevantes. |
| /categorias y /categorias/:slug | Listado/navegación por categorías, productos pertenecientes, breadcrumbs, estado vacío. |
| /colecciones y /colecciones/:slug | Portadas y selección editorial de productos publicados. |
| /paginas/:slug, /contacto, /legal/:slug | Sobre nosotros, preguntas frecuentes, contacto, privacidad, términos, entregas, cambios/devoluciones y derechos; contenido configurable y navegación. |
| /admin/contenido, /admin/contenido/:id | Lista y editor tipado de páginas, hero/banners, orden/visibilidad de secciones, borrador, preview, publicación demo; no page builder arbitrario. |

**Componentes:** HeroSection, CollectionCard, CategoryCard, ProductGrid, ProductCard, ProductGallery, VariantSelector, PriceDisplay, ProductDetails, CatalogFilters, CatalogSearch, ProductAvailability, AddToCartButton, RelatedProducts, ContentSectionRenderer, LegalContent, PageEditor, SectionListEditor.

**Servicios:** StorefrontService.getHome/getPage/getNavigation/getCatalog; ProductQueryRepository.listPublished/getBySlug; CategoryRepository, CollectionRepository, PageRepository; useCatalogQuery, useProductDetail, usePageEditor.

**Reglas:** SSR para datos públicos seguros; 404 para slug inexistente/no publicado; stock agotado bloquea compra; variante obligatoria cuando existan opciones; descripciones sanitizadas o secciones tipadas sin v-html inseguro. SEO y schema coinciden con contenido visible. Borradores no visibles al comprador hasta publicar.

**Aceptación:** editar contenido y publicar en demo modifica home/página; un producto activo aparece y uno archivado no; filtros y back/forward funcionan; selector cambia precio/disponibilidad por variante; ambas marcas renderizan el mismo código.

### 9.2. Product Management — Productos

**Objetivo:** gestionar catálogo físico de forma mantenible, con datos comerciales y variantes.

| Vista | Contenido y acciones |
|---|---|
| /admin/productos | Tabla de nombre, miniatura, SKU, precio desde, stock y estado; buscar, filtrar, paginar, crear, duplicar como borrador, archivar y edición masiva acotada en E-commerce. |
| /admin/productos/nuevo y /admin/productos/:id | Editor con datos básicos, descripción, imágenes, categorías, colecciones, precio, categoría fiscal demo, SKU, opciones/variantes, inventario vinculado, SEO y publicación. |
| /admin/categorias | Crear/editar, ordenar, desactivar categorías, elegir imagen, impedir ciclos de parentesco. |
| /admin/colecciones | Crear/editar, portada, orden y asignación manual de productos; vista previa. |

**Componentes:** ProductTable, ProductForm, ProductStatusSelect, ProductMediaManager, PricingEditor, VariantMatrixEditor, SkuInput, OptionEditor, CategoryPicker, CollectionPicker, BulkActionBar, CategoryEditor, CollectionEditor.

**Servicios:** ProductRepository.list/get/save/archive/duplicateDraft; ProductService.validate/normalize/activate, VariantService.generateCombinations/validate; CategoryService, CollectionService; useProductEditor/useProductList.

**Reglas:** SKU único por tienda (normalización documentada); slug único; precio no negativo; compare-at price mayor que precio si se usa; combinaciones únicas; producto simple tiene variante básica. Limitar combinaciones para evitar explosión; nunca generar SKUs duplicados sin aviso. Archivar en vez de borrar productos con pedidos o movimientos. El precio histórico no cambia. Guardar stock mediante Inventory, no duplicarlo en Product.

**Aceptación:** CRUD demo completo, validaciones inline, variante con imagen y precio distinto, publicación visible, intento de SKU duplicado rechazado, archivo conserva historial.

### 9.3. Shopping Cart — Carrito

**Objetivo:** administrar intención de compra y cantidades; nunca convertir el carrito en autoridad del cobro.

| Vista | Contenido y acciones |
|---|---|
| Drawer / mini-carrito | Ítems, conteo real, subtotales estimados, edición/eliminación, ir a carrito y a checkout. |
| /carrito | Imagen, nombre, opción, precio, cantidad, eliminar, cupón, resumen, advertencias de disponibilidad/cambio de precio, continuar compra. |
| Empty state | Carrito vacío y enlace al catálogo, sin habilitar compra. |

**Componentes:** CartDrawer, CartLineItem, QuantityStepper, CartSummary, CouponInput, CartBadge, CartPriceChangeAlert, EmptyCart.

**Servicios:** CartStore.add/update/remove/clear/hydrate; CartService.validateLines/reprice/estimate; CartStorageAdapter.read/write/remove; useCart, useCartTotals.

**Reglas:** guardar solo id versión/tienda, variantId, quantity y cupón si no es sensible; no persistir contacto, dirección, tokens ni snapshots privados. Clave `cartref:cart:v1:{tenantId}:{storeId}`; schema Zod, manejo de dato corrupto, vencimiento configurable, reinicio por scope; hidratar client-only evitando hydration mismatch. Al agregar misma variante sumar cantidades válidas. Revalidar productos/stock/precio al recuperar y antes de checkout; si cambia, informar y pedir aprobación. El carrito no reserva stock. Mostrar subtotales como estimados hasta cotización final.

**Aceptación:** persistencia al recargar, aislamiento entre dos demos, cantidades 0/negativas/decimales rechazadas, stock agotado y precio cambiado manejados, estado vacío claro.

### 9.4. Checkout

**Objetivo:** completar compra sin fricción y con transparencia.

| Vista | Contenido y acciones |
|---|---|
| /checkout | Formulario de contacto (nombre, email/teléfono necesarios), selección invitado o cuenta habilitada, retiro/delivery, dirección condicional, método de pago, revisión de ítems, descuentos, impuestos, cargos y total. Commerce puede usar una sola página; E-commerce wizard reutilizando las mismas secciones. |
| Revisión | Mostrar precio definitivo de cotización demo, condiciones/versiones legales, información del comerciante, entrega, consentimiento separado cuando aplique, posibilidad de corregir antes de crear pedido. |
| /checkout/resultado | Resumen y número de orden demo, estado pendiente/confirmado/fallido, reintentar de forma segura o continuar, sin exponer PII ni convertir success de widget en confirmación. |

**Componentes:** CheckoutSteps, ContactForm, AddressForm, DeliveryMethodSelector, PickupLocationCard, OrderReview, CheckoutTotals, TermsAcknowledgement, MarketingOptIn, PaymentMethodRadio, CheckoutSubmit, CheckoutResult.

**Servicios:** CheckoutService.validateDraft/quote/placeOrder; QuoteService.calculate/validateExpiry; CheckoutFlow.coordinate; useCheckout, useCheckoutForm, useCheckoutQuote.

**Reglas:** invitado por defecto, compra sin cuenta forzada; direcciones solo cuando se necesiten. Validar formato y límites sin bloquear nombres complejos por regex excesiva. Términos accesibles y evidencia demo de versión/fecha; marketing opt-in independiente, no preseleccionado. Confirmación explícita de compra, evitar doble submit, key de idempotencia por intento lógico. Antes de placeOrder, validar cotización y stock; si cambia, volver a revisión. No enviar payload de PII por query string ni persistir checkout en localStorage. No limpiar carrito por fallo de pago; tras creación confirmado, reconciliar líneas sin borrar una compra distinta. Si recarga y no hay sesión/pedido accesible, mostrar mensaje seguro. Nunca enviar factura fiscal falsa.

**Aceptación:** completar invitado/retirar, invitado/delivery y cuenta demo si habilitada; corregir dirección, detectar cupón expirado/cotización vencida, doble clic no duplica pedido, confirmación pendiente si no hay resultado fiable.

### 9.5. Payment Center — Yappy y transacciones

**Objetivo:** experiencia de cobro simulada y panel de trazabilidad de intentos, respetando la frontera de seguridad.

| Vista | Contenido y acciones |
|---|---|
| Sección pago checkout | Método Yappy habilitado, importe, simulador claramente rotulado, canal disponible/no disponible, loading, pendiente, éxito/fallo/timeout demo. |
| /checkout/resultado | Consultar estado mock, referencia y siguiente acción; reintentar solo estado elegible; no pedir credenciales bancarias. |
| /admin/pagos | Tabla de referencia de pedido, importe, método, fecha, estado, intentos; búsqueda y filtro. |
| /admin/pagos/:id | Detalle sanitizado, historial, vínculo a pedido, motivo de error legible y lectura de conciliación demo; sin editar a mano como pagado. |

**Componentes:** PaymentMethodCard, DemoYappyButton, PaymentStatusBadge, PaymentStatusPanel, PaymentAttemptTable, PaymentTimeline, PaymentUnavailableNotice.

**Servicios:** PaymentGateway (puerto), MockYappyGateway.start/getStatus, PaymentService.initiate/retry/refreshStatus, PaymentReconciliationFlow; usePaymentAttempt. Adaptador `YappyWidgetAdapter` futuro, no cargar CDN ni llamar APIs de Yappy ahora.

**Integración futura según documentación oficial Yappy V2 [R1]:**
1. El comprador confirma pedido/cotización. El backend crea una referencia de orden única compatible con requisitos del proveedor.
2. El evento de clic del web component dará inicio a una petición a Cartref; en backend se valida el comercio y se crea la transacción con Yappy. Secretos, merchant validation y token de autorización del comercio son server-side.
3. El backend devuelve únicamente los parámetros requeridos de sesión de pago para el widget; frontend invoca la interfaz oficial y maneja loading y eventos de interfaz. No conservar tokens de widget fuera de memoria ni registrar detalles.
4. Los eventos de success/error del navegador son señales de UX, no prueba de dinero recibido. Consultar estado del backend; procesar notificación IPN/pago verificada server-side, con validación del autenticador según documentación vigente, identidad de comercio, monto, currency, orderId, replay e idempotencia.
5. Backend actualiza pedido y stock atómicamente, registra intento y notificación. Frontend consulta/carga el estado confirmado. Si la red falla, mostrar verificando; no crear automáticamente otra transacción.
6. Usar credenciales por comercio, cuenta de Yappy Comercial propia y dominio autorizado; separar prueba/producción. Cartref no concentra dinero de clientes. Confirmar condiciones y homologación con el proveedor antes de operar. No implementar legacy ni código basado en tutoriales obsoletos.

**Reglas:** evitar credenciales en JS, .env público, repositorio, logs o fixtures; sin PAN/CVV/OTP/PIN, sin formulario que imite a Yappy. Simulación propia visualmente inequívoca, sin solicitar número real. Botón no disponible si método inactivo. Solo un intento efectivo por pedido; pago duplicado no cambia stock/ventas. Diferenciar failure, expiry, pending, offline y fallo de comunicación.

**Aceptación:** recorrer success, rejected, pending, timeout y offline demo; repetir evento de éxito no duplica efectos; refresh no presenta éxito desconocido; historial de intentos consistente. Ningún tráfico a Yappy real.

### 9.6. Order Management — Pedidos

**Objetivo:** control operativo desde el pedido pendiente hasta su entrega/cancelación.

| Vista | Contenido y acciones |
|---|---|
| /admin/pedidos | Número, comprador ficticio, total, estado comercial, pago, entrega, fecha; pestañas pendientes/pagados/procesando/enviados/cancelados, filtros y búsqueda. |
| /admin/pedidos/:id | Snapshot de ítems y total; datos mínimos de contacto/entrega, historial de estados, referencia de pago, notas internas, acciones permitidas: procesar, marcar listo, enviar, completar, cancelar pendiente. |
| /cuenta/pedidos/:id | Detalle propio simulado, estado y resumen, soporte. |
| Resumen/impresión | Vista imprimible marcada “confirmación demo, no factura fiscal”; exportación sintética habilitada por perfil/permiso. |

**Componentes:** OrdersTable, OrderFilters, OrderStatusTabs, OrderDetail, OrderTimeline, FulfillmentActionMenu, OrderItemsTable, CustomerContactSummary, OrderTotals, InternalNoteForm, CancelOrderDialog.

**Servicios:** OrderRepository.list/get/create/transition; OrderService.allowedActions/validateTransition; OrderFlow.confirmPayment/cancel/fulfill; useOrders/useOrderDetail.

**Reglas:** no editar snapshots comerciales tras creación; no marcar pagado manualmente; pedido pagado no puede cancelarse sin flujo de devolución (fuera de alcance, mostrar bloqueo); exigir razón al cancelar pendiente; liberación/consumo de reserva idempotente; no enviar sin pago; retiro no usa shipped. Notificación demo solo donde corresponde y evento auditado; no volver a descontar al entregar.

**Aceptación:** un pedido generado aparece en admin, avanza tras pago demo, stock y cliente coinciden, acciones inválidas deshabilitadas y rechazadas por caso de uso, detalle de orden inexistente con 404.

### 9.7. Inventory — Stock y movimientos

**Objetivo:** disponibilidad confiable para catálogo y checkout, sin confundir stock físico con reservas.

| Vista | Contenido y acciones |
|---|---|
| /admin/inventario | Producto/variante, SKU, stock físico, reservado, disponible, umbral, alertas sin stock/stock bajo, búsqueda. |
| Modal de ajuste | Entrada/salida/corrección con cantidad, motivo y preview del resultado. |
| /admin/inventario/movimientos | Ledger con fecha, variante, delta físico/reservado, motivo, referencia pedido o ajuste, actor demo, filtros. |

**Componentes:** InventoryTable, StockIndicator, StockAdjustmentDialog, InventoryMovementTable, StockThresholdField, ReservationBadge, LowStockAlert.

**Servicios:** InventoryRepository.getPositions/listMovements/recordAdjustment; InventoryService.calculateAvailable/canReserve/reserve/consume/release; InventoryFlow, useInventory.

**Reglas:** stock entero por unidad, una ubicación demo inicial; múltiples almacenes futuros, no implementar transferencias en v1. No permitir valores negativos o ajustes que invaliden reserva. Movimientos inmutables; correcciones por nuevo registro. Agotado desactiva compra; bajo stock depende de umbral. No prometer garantía de disponibilidad por carrito. Simular expiración controlada mediante reloj inyectable.

**Aceptación:** ajustar stock actualiza storefront, reserva reduce disponible, fracaso/expiración libera según regla, pago confirmado consume una vez; historial explica cambios.

### 9.8. Customer Management — Compradores

**Objetivo:** registrar compradores a partir de pedidos y ofrecer cuenta simulada donde habilitada, sin convertirse en CRM completo.

| Vista | Contenido y acciones |
|---|---|
| /admin/clientes | Nombre sintético, contacto enmascarado, fecha última compra, pedidos y búsqueda/paginación. |
| /admin/clientes/:id | Perfil mínimo, historial autorizado, notas estrictamente operativas opcionales, preferencias, enlace a solicitud de privacidad. |
| /inicio-sesion, /cuenta | Acceso simulado por persona de demo, no contraseñas reales; home con pedidos y preferencias. |
| /cuenta/perfil | Nombre/contacto y direcciones guardadas ficticias si E-commerce; editar, eliminar dirección, preferencias. |
| /cuenta/privacidad | Derechos/solicitudes: acceso, rectificación, cancelación, oposición, portabilidad en lo aplicable; formulario mínimo y seguimiento demo. También ruta pública de contacto para invitados. |

**Componentes:** CustomerTable, CustomerProfile, CustomerOrderHistory, AddressBook, AddressEditor, PreferencesForm, PrivacyRequestForm, MaskedContact, DemoAccountPicker.

**Servicios:** CustomerRepository.list/get/update/listOrders; CustomerService.upsertFromOrder (sin fusionar identidades solo por coincidencia de email sin verificación futura); PrivacyRequestRepository.create/list; useCustomerProfile/useCustomerHistory.

**Reglas:** minimizar datos, no pedir cédula/fecha de nacimiento salvo necesidad futura legal documentada; no asociar pedidos de invitado a cuenta sin verificación. No borrar órdenes fiscales por simple botón; solicitud pasa a revisión con retención justificada y eventual anonimización. Invitado mantiene canal de derechos. No usar PII real en demo. No enviar información a analytics externo.

**Aceptación:** orden demo aparece en historial del comprador ficticio asignado, user distinto no accede en mock por reglas, contacto enmascarado en tabla, solicitud de privacidad registrada sin eliminar historial de forma automática.

### 9.9. Promotions — Descuentos

**Objetivo:** gestionar reglas promocionales y cotizar de forma transparente.

| Vista | Contenido y acciones |
|---|---|
| /admin/promociones | Lista de código/nombre, tipo, vigencia, límites, estado; activar, desactivar, duplicar borrador, filtrar. |
| /admin/promociones/nuevo y /:id | Tipo porcentaje o monto fijo, ámbito global/producto/categoría, mínimo de compra, fechas, límites de uso, habilitación; preview de caso sintético. |
| Carrito/checkout | Aplicar/quitar cupón, mostrar descuento, elegibilidad y razón general de rechazo; reglas automáticas visibles cuando habilitadas. |

**Componentes:** PromotionTable, PromotionEditor, CouponInput, PromotionRuleBuilder (campos, no DSL arbitrario), DiscountSummary, PromotionPreview, EligibilityMessage.

**Servicios:** PromotionRepository.list/save/disable; PromotionService.evaluateEligibility/calculateDiscount/resolveConflicts; usePromotionEditor/useCoupon.

**Reglas:** porcentaje >0 y <=100; monto fijo positivo; no descontar más de elegible; fechas válidas; una promoción por pedido como baseline, sin combinabilidad por defecto. E-commerce soporta automática o cupón con precedencia determinista documentada, sin stacking complejo. Límites de uso simulados, consumir una vez según pago confirmado; backend será fuente final. Explicar vigencia, exclusiones y precio de referencia veraz; no descuentos ficticios.

**Aceptación:** cupón válido modifica total; vencido, inactivo, mínimo no alcanzado, ámbito no elegible y límite agotado no modifican total; revalidación elimina cupón si carrito cambia.

### 9.10. Shipping — Retiro y delivery

**Objetivo:** comprador elige método de cumplimiento con costo y condiciones claras.

| Vista | Contenido y acciones |
|---|---|
| /admin/envios | Resumen de métodos activos y costo base; dirección/localización de retiro, horario y contacto. |
| /admin/envios/zonas | E-commerce: zonas definidas por provincia/distrito/corregimiento según dataset configurado, prioridad y exclusiones. |
| /admin/envios/metodos | Configurar retiro gratis o tarifa fija de ejemplo, delivery local, umbral gratis y tiempo estimado; habilitar/deshabilitar. |
| Checkout | Mostrar opciones compatibles con dirección, fee, estimación y condiciones. Si no hay cobertura, sugerir retiro si disponible. |

**Componentes:** ShippingMethodForm, PickupSettingsForm, ShippingZoneEditor, ShippingRateTable, DeliveryOptions, CoverageAlert, ShippingQuoteSummary.

**Servicios:** ShippingRepository.list/saveMethods/saveZones; ShippingService.matchZone/quote/validateDelivery; useShippingOptions/useShippingAdmin.

**Reglas:** retiro no pide dirección de entrega; monto no negativo; tarifa determinista y desempate de zonas por prioridad explícita, avisar solapamientos. Envío gratis según umbral y base definida (subtotal después de descuento, excluyendo impuesto/envío, en demo); no asumir tarifa según geolocalización. Cotizar de nuevo al cambiar dirección/carrito. No integrar mapas/transportistas/rastreo externo ahora. No presentar estimaciones inventadas como plazos garantizados.

**Aceptación:** distintas áreas obtienen métodos/precio esperado; sin cobertura muestra alternativa; retiro elimina dirección del flujo; umbral se aplica al importe correcto; orden conserva método/costo.

### 9.11. Brand Settings — White-label

**Objetivo:** personalizar cada tienda sin fork ni cambios en código.

| Vista | Contenido y acciones |
|---|---|
| /admin/marca | Logo principal/alternativo, favicon, colores semánticos, tipografías de lista aprobada, radio y preset, estilo de botones y layout permitido; datos de contacto público del comerciante. |
| /admin/marca/preview | Previsualización responsive de header, home, card, detalle de producto, checkout; modificar borrador, reset y publicar demo. |
| Storefront | Aplicar tokens publicados, logo y configuración por tienda; edición no se refleja hasta guardar/publicar. |

**Componentes:** BrandEditor, LogoPicker, ColorTokenField, FontSelector, ThemePresetPicker, SectionOrderEditor, BrandPreview, ContrastWarning, MerchantInfoForm, PublishBrandDialog.

**Servicios:** BrandRepository.getDraft/getPublished/saveDraft/publish; ThemeService.validateTokens/resolveCssVariables; StoreConfigService; useBrandEditor/useTheme.

**Reglas:** solo valores validables (HEX/colores permitidos, fuentes allowlist, tamaños acotados); no CSS/JS arbitrario ni URLs maliciosas. Verificar contraste para estados normales e interactivos. Telemetría/admin no cambian de identidad; mantener accesibilidad/checkout. Borrador/versionado de configuración y fallback seguro. Datos legales obligatorios en checklist de salida.

**Aceptación:** aplicar dos identidades distintas sin recompilar ni duplicar vista, preview no altera otra tienda, logo/color se reflejan en público tras publicación demo, paleta ilegible advertida o bloqueada.

### 9.12. Media Library

**Objetivo:** administrar imágenes, banners y recursos utilizados por catálogo y contenido.

| Vista | Contenido y acciones |
|---|---|
| /admin/medios | Grid/lista, búsqueda por nombre/tipo, filtros/carpetas lógicas, selección, detalle, dimensiones, texto alternativo y referencias. |
| Carga / edición | Seleccionar archivos locales de demo, previsualizar, validar tipo/tamaño, editar alt/nombre, mover carpeta lógica, archivar; ninguna subida real. |
| Selector modal | Elegir imagen en Products, Brand o Storefront; propagar referencia de asset. |

**Componentes:** MediaGrid, MediaTable, MediaUploadDropzone, AssetDetailsDrawer, AltTextEditor, MediaPicker, FolderTree, AssetUsageList.

**Servicios:** MediaRepository.list/get/createTemporary/update/archive; MediaService.validateFile/resolvePublicAsset/checkReferences; MediaPreviewAdapter; useMediaLibrary.

**Reglas:** allowlist PNG/JPEG/WebP/AVIF y límite configurable (ej. 5 MB de demo); validar MIME/extensión y manejar error de decode; no SVG/HTML ejecutable subido por usuario en v1. Object URL revocable al desmontar, no persistir Blob/PII; archivos temporales desaparecen al reset/refresh y se comunican. En backend futuro: validación bytes, re-encode, antivirus cuando aplique, límites dimensionales, URLs firmadas, ACL, CDN pública solo para publicación, eliminar EXIF sensible y separar archivos privados. No borrar referenciado sin reemplazo.

**Aceptación:** selección de archivo válido genera preview, inválido da error, asset elegido llega al producto, búsqueda/alt funcionan y borrado referenciado bloqueado.

### 9.13. Notifications — Comunicación

**Objetivo:** modelar confirmaciones y cambios de pedido sin emitir comunicaciones reales.

| Vista | Contenido y acciones |
|---|---|
| /admin/notificaciones | Registro ficticio de tipo, pedido, canal, estado, fecha y razón de fallo; filtro. |
| /admin/notificaciones/plantillas y /:id | Editar asunto y contenido de confirmación de pedido/pago, preparación, retiro/envío, cancelación; previsualizar variables y simular envío. |
| Cuenta/checkout | Preferencias de marketing independientes; confirmación visual transaccional sin afirmar correo enviado. |

**Componentes:** NotificationLogTable, TemplateEditor, TemplateVariablePicker, TemplatePreview, NotificationStatus, PreferenceToggle.

**Servicios:** NotificationRepository.list/saveTemplate/listLogs; NotificationService.renderTemplate/enqueueMock/deduplicate; useNotificationTemplates.

**Reglas:** lista permitida de variables (orderNumber, status, storeName, totalFormatted), escapar contenido, no eval ni código; no incluir datos innecesarios; logs con destinatario enmascarado. Diferenciar comunicación transaccional de promocional; preferencias de marketing no impiden comunicaciones necesarias. Evitar envío repetido por order/event key. Futuro backend con cola, reintentos, proveedor Resend/Brevo evaluado, webhooks y observabilidad; no integrar ahora.

**Aceptación:** pago y transición generan exactamente el evento demo esperado, preview muestra variables, plantilla inválida rechazada, fallo de envío no revierte pedido.

### 9.14. Analytics — Indicadores

**Objetivo:** demostrar métricas operativas derivadas del mismo dataset, no números hardcodeados.

| Vista | Contenido y acciones |
|---|---|
| /admin | KPIs de pedidos y pagos confirmados, stock bajo, pedidos recientes; enlaces a listados. |
| /admin/analitica | Filtro período y zona horaria local, ventas, pedidos confirmados/pendientes/cancelados, ticket promedio, productos más vendidos por unidades y por ingresos, gráfica temporal, comparación de períodos si hay datos, tabla y exportación sintética con permiso. |

**Componentes:** KpiCard, AnalyticsDateFilter, SalesTrendChart, OrderStatusBreakdown, TopProductsTable, AnalyticsLegend, ExportButton.

**Servicios:** AnalyticsRepository.getSummary/getTopProducts/getSalesSeries; AnalyticsService.aggregate/formatPeriod; useAnalyticsQuery.

**Reglas:** declarar definiciones: venta bruta = suma de subtotal de pedidos con pago confirmado (sin duplicados), descuentos, impuestos y envío aparte; importe cobrado = suma total de pagos confirmados, no neto contable; devoluciones reales fuera de fase. Ticket promedio = importe cobrado / número de pedidos pagados únicos, cero/estado vacío si denominador cero. Fecha del pago confirmado para ingresos; fecha creación para pedidos; aclarar en UI. Datos agregados, sin PII. No introducir tracking de terceros, conversiones de visitantes inventadas ni prometer estado financiero fiscal.

**Aceptación:** confirmar pago actualiza KPIs y top productos una vez, pendiente/fallido no suma ingresos, rango sin datos consistente, filtros y tabla concuerdan.

### 9.15. SEO — Descubrimiento

**Objetivo:** páginas públicas renderizables, metadata por entidad y contenido indexable cuando se lance.

| Vista | Contenido y acciones |
|---|---|
| /admin/seo | Listado de home, productos, categorías, colecciones, páginas; títulos, descripciones, indexable, alertas por campos faltantes/slug duplicado. |
| /admin/seo/:id | Editor SEO, preview SERP aproximada (sin garantizar ranking), Open Graph, imagen, canonical segura y slug; cambios reflejados en render público. |
| Storefront | URLs legibles, title/description, canonical, OG, JSON-LD apropiado, breadcrumbs, sitemap y robots según entorno. |

**Componentes:** SeoEditor, SearchPreview, SlugEditor, SocialPreview, SeoMetadataTable, IndexabilityBadge, RedirectRulesEditor (configuración futura; sin fingir 301).

**Servicios:** SeoRepository.get/save; SeoService.buildMeta/buildCanonical/buildStructuredData/generateSitemapEntries; useStorefrontSeo (useSeoMeta/useHead en scope SSR).

**Reglas:** datos públicos únicamente; escapar JSON-LD con serializer seguro y evitar inyección por cierre de script. Product/Offer/BreadcrumbList/Organization según contenido real; precio y disponibilidad coinciden con pantalla, no crear ratings. Canonical HTTPS del dominio permitido, sin ID de sesión, filtros y query privadas. 404 reales para no encontrados, no indexar admin/cuenta/checkout/resultados/borradores. Demo completa noindex, robots bloqueando rastreo demo; en producción solo permitir sitemap de rutas publicadas y correctas. Sitemap/robots pueden generarse con lógica de presentación Núxt/plugin compatible a partir de fixtures públicas; no crear endpoints de negocio. Redirecciones declaradas requieren ejecución HTTP real futura; no confundir navegación del cliente con 301. Evitar duplicados por variantes o filtros, no prometer posiciones en buscador.

**Aceptación:** inspeccionar HTML SSR con metadata por producto y canonical correctos; sitemap demo generado/preview de entradas sin rutas privadas, noindex activo en demo, errores 404 reales, cambios de slug sin enlaces rotos en demo (documentar redirección pendiente).

### 9.16. Security — Seguridad y privacidad

**Objetivo:** interfaces, permisos y flujos preparados para autenticación real, no simular seguridad como si fuese un control efectivo de producción.

| Vista | Contenido y acciones |
|---|---|
| /inicio-sesion | Selector de persona ficticia en demo; cierre de sesión y estado expirado simulados. Para producción login OIDC futuro, no almacenar contraseña en aplicación. |
| /admin/seguridad | Resumen de contexto, roles, actividad, configuración de sesión y advertencia demo. |
| /admin/seguridad/usuarios | Usuarios ficticios, invitación/estado simulados, asignación de rol permitido, búsqueda. |
| /admin/seguridad/roles | Matriz de permisos y presets; E-commerce habilita edición granular en demo; Commerce usa presets. |
| /admin/seguridad/actividad | Log de eventos sintéticos con filtro de entidad/actor/resultado; no editar registros. |
| /admin/seguridad/privacidad | Solicitudes de derechos, estado, seguimiento y acción demo; políticas versionadas y datos de contacto del responsable. |

**Componentes:** DemoLoginPanel, SessionStatus, RolePicker, PermissionMatrix, UserTable, AuditLogTable, AccessDenied, PrivacyRequestsTable, PrivacyPolicyEditor, LegalVersionsPanel.

**Servicios:** AuthGateway.getSession/loginDemo/logout; PermissionService.can/require; SessionStore; UserRepository, RoleRepository; AuditRepository.append/list; PrivacyService.manageRequests; useSession/usePermissions.

**Reglas:** deny-by-default, permiso y capability separados; RBAC de UI más guards de ruta y validaciones mock; no guardar roles/tokens en localStorage como fuente de verdad. Backend Keycloak/OIDC (Authorization Code con PKCE, diseño de sesión y MFA posterior) y NestJS validarían autorización, ownership, expiración y tenant. Preferir sesión via cookie HttpOnly/Secure/SameSite cuando arquitectura lo permita; CSRF si se usan cookies, no log tokens. No usar admin demo público como ejemplo de autenticación segura. No permitir quitar último administrador válido; separar gestión de tienda de operador Cartref. Activity log mínimo y sanitizado. Los controles reales no se implementan en esta fase.

**Aceptación:** rol demo de catálogo no puede acceder a pagos ni editar usuarios; ruta directa bloqueada, sesión demo expirada redirige con destino interno validado, logout limpia datos privados; cambio de tienda resetea scope, solicitudes/anotaciones aparecen en actividad sin PII.

## 10. Flujos de integración funcional

### 10.1. Compra completa en modo demo

```mermaid
sequenceDiagram
    actor Buyer as Comprador
    participant SF as Storefront/Cart
    participant CO as Checkout Flow
    participant INV as Inventario mock
    participant ORD as Pedidos mock
    participant PAY as PaymentGateway mock
    participant NOT as Notificaciones/Analytics
    Buyer->>SF: Selecciona variante y cantidad
    SF->>INV: Consulta disponibilidad
    SF->>SF: Guarda líneas del carrito
    Buyer->>CO: Selecciona entrega y revisa cotización
    CO->>CO: Revalida precio, cupón, impuesto y costo entrega
    Buyer->>CO: Confirma pedido demo
    CO->>ORD: Crea orden idempotente y snapshot
    CO->>INV: Reserva stock coordinado con orden
    CO->>PAY: Inicia intento simulado
    alt Resultado confirmado demo
      PAY->>CO: Estado confirmado por repositorio mock
      CO->>INV: Consume reserva una vez
      CO->>ORD: Actualiza pago y confirma pedido
      CO->>NOT: Evento único, registra notificación y métricas
      CO-->>Buyer: Confirmación demo
    else Pendiente o fallo/expiración
      PAY-->>CO: Estado no confirmado
      CO-->>Buyer: Pendiente, error o reintento elegible
      Note over CO,INV: Liberar reserva vencida o cancelada / reacquirir si procede
    end
```

En mock, creación/reserva, transición/consumo y eventos necesitan coordinarse como unidad consistente in-memory; ante fallo no dejar reserva huérfana ni orden confirmada sin consumo. Reintento no reemplaza orderId original; key de intento distinto solo cuando el anterior sea elegible. Backend deberá diseñar transacciones durables, estado desconocido, reconciliación y compensaciones, nunca depender del navegador para concluir el pago.

### 10.2. Publicación del producto

1. Operador crea borrador y carga/elige imágenes demo.
2. Define variante, SKU, precio y categoría. Inventory registra existencias con su caso de uso.
3. ProductService verifica requisitos y activa producto (puede estar publicado pero agotado).
4. Storefront consulta proyección pública actualizada; SEO produce metadata y ruta publicable.
5. Cambios en datos administrativos se reflejan por invalidación de lecturas; el carrito revalida precio, variantId y disponibilidad. No se alteran order snapshots.

### 10.3. Operación del comercio

Pedido pagado -> procesar -> listo para retiro o enviado -> entregar/completar. Transición valida pago, tipo de entrega y permiso. Notificación mock, historial de actividad y analytics se derivan de evento persistido en el repositorio demo. Pedidos fallidos permanecen segregados; expiración libera reserva una sola vez.

### 10.4. Personalizar un nuevo cliente

1. Configurar tenant/store y perfil base.
2. Definir capacidades adicionales permitidas y datos públicos del comerciante.
3. Elegir preset y tokens, configurar páginas, métodos de entrega y política de impuestos demo.
4. Crear catálogo, promociones y navegación.
5. Verificar legal, accesibilidad, SEO y recorrido demo.
6. Una vez exista backend real, aprovisionar dominio TLS, secretos por tienda mediante infraestructura, cuenta Yappy Comercial de la empresa, permisos, políticas, almacenamiento, facturación autorizada y verificaciones de seguridad. Solo entonces habilitar venta real.

## 11. Seguridad técnica, privacidad y marco regulatorio de Panamá

**Referencias verificadas a la fecha del documento.** Las medidas siguientes traducen obligaciones y estándares en requisitos del producto; no sustituyen la evaluación de abogado panameño, contador, proveedor de pago y especialistas de seguridad. Deben revisarse antes de lanzar con datos reales y ante cambios de normativa. No afirmar que el frontend por sí solo cumple una ley, acredita cumplimiento PCI ni garantiza aislamiento multi-tenant.

### 11.1. Marco legal: requisitos de producto

| Referencia | Qué preparar ahora en frontend | Requisito operativo / backend antes de producción |
|---|---|---|
| Ley 81 de 26/03/2019 y Decreto Ejecutivo 285 de 28/05/2021 (ANTAI) [R2-R4] | Política de privacidad, identidad/contacto del responsable, finalidades, formularios mínimos, aceptación/consentimiento donde corresponda y preferencias separadas, flujo de derechos y data masking. | Determinar bases habilitantes por finalidad (no asumir consentimiento universal), responsable/custodio, contratos de tratamiento, control de proveedores, retención, transferencias internacionales, atención de derechos, evidencia y protocolos de incidentes. Evaluar necesidad/funciones de oficial de protección de datos según contexto. |
| Ley 51 de 22/07/2008 y Decreto Ejecutivo 24 de 29/03/2019, comercio electrónico (MICI) [R5-R6] | Identidad comercial, domicilio y contactos, dominio del sitio, términos, políticas, seguridad y revisión antes de consentir compra. Campos para información comercial y estado de Aviso de Operación. | Titular del comercio tramita/valida Aviso de Operación cuando corresponda; conservar evidencia de acuerdos, revisar obligaciones sectoriales y requisitos MICI aplicables; verificar registro voluntario vs obligaciones específicas, no presentar registro como universal obligatorio. |
| Ley 45 de 31/10/2007 y Decreto Ejecutivo 46 de 23/06/2009, protección al consumidor (ACODECO) [R7-R8] | Precio claro, total y cargos antes de confirmar, características veraces, condiciones de promociones, garantías, entrega, soporte/quejas, cambios y devoluciones claras. | Cumplir reglas de precio/publicidad/garantías vigentes, atender reclamos, documentar condiciones reales, no usar términos que reduzcan derechos irrenunciables. Validar reglas particulares de categorías de productos. |
| Normativa fiscal y facturación (DGI, incluida Ley 256/2021 para adopción de factura electrónica según DGI) [R9-R10] | Campos de configuración fiscal preparados, desglose de importes y taxCategory; confirmación de orden diferenciada de factura fiscal. | Verificar ITBMS, exenciones, precios con impuestos y obligación fiscal por tipo de contribuyente/operación; integrar método de facturación autorizado cuando corresponda (SFEP/PAC, según caso), numeración fiscal y retención. No emitir documentos demo como comprobantes fiscales. |
| Yappy Comercial [R1] | Selección y estado de pago simulado, contrato desacoplado. | Contrato/credenciales del propio comerciante, backend seguro, IPN verificada, reconciliación, credenciales rotables, ambiente UAT y cumplimiento de condiciones del proveedor. Confirmar si actividades específicas de Cartref implican otras obligaciones regulatorias. |

La tienda no debe habilitarse con políticas vacías o datos comerciales falsos en un entorno operativo. Antes del lanzamiento, el comercio revisa contenidos y textos contractuales con asesoría local. La configuración legal es por tienda, no una política genérica de Cartref aplicada a todos.

### 11.2. Privacidad por diseño

- Crear inventario de datos y finalidades: contacto para pedido, datos de entrega, registro de compra, soporte, cuenta opcional y marketing opcional. Separar información operativa de promocional.
- No solicitar cédula, datos sensibles, fecha de nacimiento ni dirección si retiro no los requiere; evitar datos de terceros. Retención y eliminación dependen de finalidades y obligaciones de conservación, no fijar plazos legales inventados. Backend deberá imponerlos y registrar decisiones.
- Interfaz de derechos para acceso, rectificación, cancelación, oposición y portabilidad según proceda [R4]; aceptar solicitudes de invitados con canal alterno. No efectuar eliminación automática cuando sea necesario conservar datos jurídicamente.
- Consentimiento verificable donde aplique: finalidad, versión de aviso, timestamp, actor y acción; retirar marketing fácilmente. El aviso de privacidad no sustituye acuerdo contractual o fundamento de tratamiento. No mostrar casillas premarcadas ni condicionar compra a marketing.
- Cookies/almacenamiento: documentar carrito esencial, preferencias y futura sesión. No instalar trackers, píxeles o cookies no esenciales en esta fase. Si se añaden, revisar base jurídica, informar y permitir preferencias antes de activarlas cuando proceda.
- Contrato y región de almacenamiento (Vercel/Railway/Supabase o alternativas) se revisan antes de transferir datos de Panamá; no prometer residencia local sin verificar. Acordar responsabilidades del comerciante y Cartref, subprocesadores, respuesta a incidentes y finalización de contrato.
- No escribir datos privados en URL, logs de navegador, Sentry/telemetría, SSR payload público, analytics de visitas, storage persistente o reporting sin necesidad. Exportes demo sintéticos; backend futuro: permiso estricto, auditoría y protección contra inyección de fórmulas CSV, minimización.

### 11.3. Estándares de seguridad y calidad

| Referencia | Objetivo técnico |
|---|---|
| OWASP ASVS 5.0 [R11] | Diseñar con requisitos verificables; proponer nivel 2 como objetivo inicial para evaluación de plataforma comercial real. No afirmar conformidad hasta evaluar sistema completo. |
| OWASP Top 10 / API Security Top 10 | Usar como referencia de amenazas (XSS, broken access control, injection, SSRF, supply chain, abuso de flujo, etc.). Evaluar versiones vigentes en fase de seguridad. |
| WCAG 2.2 AA [R12] | Objetivo de diseño y verificación para ambos perfiles; no certificación automática. |
| PCI DSS [R13] | Aplicabilidad determinada por proveedor/adquirente y flujo de datos de tarjetas. Yappy inicial no justifica afirmar exención ni cumplimiento PCI. Si se añaden tarjetas, usar componentes/checkout alojados de proveedor validado y confirmar alcance y obligaciones, incluso si se externaliza el procesamiento. |
| ISO/IEC 27001 y 27701 | Referencias futuras de gestión de seguridad y privacidad; no certificaciones exigidas universalmente ni incluidas en v1. |

### 11.4. Controles frontend obligatorios

- Validar y escapar entradas; evitar v-html no sanitizado, innerHTML, eval, plantillas dinámicas arbitrarias. Validar URLs y protocolos (HTTPS para imágenes externas autorizadas; sin javascript:). No aceptar scripts de comercio.
- Listas de entrada tipadas y esquemas; no confiar en tipos TS para validar red/localStorage. Límites de strings, cantidades y filtros; evitar fallas de paginación.
- Ninguna llave en runtimeConfig.public, bundle, configuración pública, logs o fixtures. En Nuxt, la configuración public se expone al cliente [R14]. .env.example solo placeholders no sensibles.
- Cerrar sesión limpia estado y caches privadas; invalidar scope al cambiar tienda, evitar prefetch de privadas; navegación protegida por meta de ruta, permisos y guards. No redirección abierta (returnTo solo rutas internas autorizadas).
- HTTP futuro: definir manejo 401, 403, 409, 429, 5xx, timeouts, cancelación y reintentos selectivos (no reintentar mutaciones salvo idempotencia segura), correlación mínima y errores sin stack. Cliente no modifica estado de verdad por error de red.
- Preparar configuración para encabezados CSP con allowlist mínima (incluir solo CDN Yappy oficial futuro tras análisis), frame-ancestors, Referrer-Policy, nosniff, Permissions-Policy; HTTPS y HSTS en infraestructura futura, revisar compatibilidad en SSR. No usar CSP ficticia ni unsafe-inline indiscriminado. CORS restrictivo, CSRF cuando corresponda.
- No cachear HTML/payload de admin, checkout, cuenta, tokens, cotizaciones o datos individuales en CDN/service worker. Claves de cache públicas incluyen tienda, locale y versión, no solo slug.
- Revisar dependencias, lockfile y activos; prohibir instalación/despliegue automáticamente de paquetes no aprobados; no usar scripts CDN sin justificación. Política de actualización y registro de ADR.
- Modo demo fail-closed: banner persistente, datos ficticios, no indexable, sin proveedores reales; un switch del navegador nunca habilita production. Si el código se publica para demo, no admitir datos personales reales ni tener campos capaces de transmitirlos a terceros.

### 11.5. RBAC propuesto

Los códigos de permiso se definen centralmente, no se infieren del texto de pantalla. El rol efectivo en UI debe verificarse para cada acción. La siguiente matriz se puede simplificar para Commerce en presets Admin/Operador y expandir en E-commerce. Roles de comprador/público nunca tienen permisos admin.

| Permiso | Owner/Admin | Catalog Manager | Order Operator | Analyst | Customer |
|---|---|---|---|---|---|
| products.read/write | Sí | Sí | Lectura | Lectura | Solo catálogo publicado |
| inventory.read/adjust | Sí | Sí | Lectura | Lectura agregada | Disponibilidad pública |
| orders.read/fulfill | Sí | No | Sí | No (solo agregados) | Solo propios |
| payments.read | Sí | No | Lectura necesaria | No (agregados) | Solo intentos propios |
| promotions.write | Sí | Sí | No | No | Aplicar cupón |
| customers.read | Sí | No | Mínimo por pedido | No | Solo propio |
| shipping.write | Sí | No | Lectura | No | Cotizar |
| brand/media/seo.write | Sí | Sí según necesidad | No | No | Leer publicado |
| notifications.write | Sí | No | No (leer eventos de pedido) | No | Preferencias propias |
| analytics.read | Sí | No | Resumen operativo | Sí | No |
| security.users/roles.write | Owner autorizado | No | No | No | No |
| audit.read/privacy.manage | Admin explícito | No | No | No | Solicitar sus derechos |

No confundir propietario de Cartref con propietario de una tienda. Autoridad futura siempre en API.

### 11.6. Checklist de salida a producción (fuera del frontend)

No marcar listo para ventas hasta completar: autenticación fuerte, verificación de autorización/ownership, tenant isolation, políticas DB/storage, cifrado en tránsito/reposo según riesgo, sesiones, trazabilidad durable, anti-abuso, mecanismos de reserva y concurrencia, idempotencia de pagos, pruebas UAT con Yappy, reconciliación, manejo de fraude/soporte, retención y derechos, respuesta a incidentes, recuperación/backups probados, observabilidad, revisión legal/contable, autorización de facturación y pruebas unitarias/E2E/integración/seguridad. Verificar contrato con cada tienda y comportamiento bajo recursos saturados. Ninguna pantalla mock certifica lo anterior.

## 12. Rendimiento, accesibilidad y mantenibilidad

### 12.1. Rendimiento

- SSR/SSG solo para contenido público apropiado; no prerenderizar estado mutable privado. En esta fase fixtures públicas deterministas; la previsualización/admin son client-only/no-store.
- Catalogación paginada (ej. 24 ítems storefront, 20-50 admin, límite máximo definido), filtros con debounce, abort de petición obsoleta y estados loading/empty/error. Evitar listas gigantes en payload SSR.
- Code-splitting por ruta; lazy-load gráficos, dashboard y editor, no enviar toda la UI admin en home. Evitar import global de librerías completas.
- Imágenes srcset/sizes, dimensiones estables; cargar hero prioritariamente. Fuentes con licencias, subset cuando sea posible, font-display swap; limitar familias/pesos.
- Metas iniciales de experiencia en páginas públicas en condiciones representativas: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 en percentil 75 cuando pueda medirse con tráfico real. En demo medir manualmente y documentar entorno, no confundir Lighthouse local con métricas de campo.
- No optimizar prematuramente con microservicios. Revisar tamaño de build, peticiones duplicadas, eventos, memoria y caché con herramientas de navegador.

### 12.2. Accesibilidad y responsive

- Objetivo WCAG 2.2 AA: contraste (texto normal 4.5:1, texto grande 3:1, componentes no textuales relevantes 3:1 según criterios aplicables), foco visible y no oculto, keyboard navigation, landmarks, formularios asociados, errores anunciados, salidas comprensibles.
- Usar botones y enlaces según semántica; navegación sin mouse, orden lógico, modal con focus trap y retorno, texto alternativo útil, skeleton con aria-busy y live region moderada.
- No usar color como único indicador de pago/stock; icono + texto. Preferir targets cómodos de 44px donde viable; cumplir mínimo WCAG aplicable (24 px con excepciones), respetar zoom, reflow y prefers-reduced-motion.
- Comprobar anchos 360, 768, 1024 y 1440px; a 320px no perder funcionalidad ni generar desplazamiento horizontal general. Tablas complejas solo usan scroll dentro de región accesible. Checkout no requiere hover.
- Gráficos incluyen tabla/valores y descripciones; errores no desaparecen sin contexto. Probar idioma es-PA, montos, textos largos y nombres múltiples. No certificar cumplimiento sin auditoría.

### 12.3. Estándares de código

- Single Responsibility, separación presentación/aplicación/dominio/infraestructura. DRY razonable y KISS/YAGNI. Extraer cuando hay repetición real, no sobrearquitectura.
- Componente pequeño con props y emits tipados; función pura para cálculo y validación; composables con API clara. No mutar props, no watchers para duplicar estado, computed para derivaciones.
- Tipar contratos y evitar any/@ts-ignore salvo excepción documentada. Nombres código en inglés (PascalCase componentes/interfaces, camelCase funciones, kebab-case rutas), contenido UI en español; preparar textos centralizados para i18n futura.
- Manejo uniforme de Promise y loading, cancelación, race conditions y cleanup. Nunca silenciar errores; log sanitizado y mensaje accionable.
- Usar lint, typecheck, build; app sin errores de consola/hidratación, sin warnings relevantes. Dependencias sin versiones flotantes en lockfile. Documentar scripts reales: dev/build/preview/lint/typecheck.
- No crear TODOs para funcionalidades esenciales declaradas finalizadas; etiquetar TODO futuro con issue o fase. Reutilizar servicios y componentes existentes cuando son correctos.

## 13. Preparación para pruebas futuras (sin implementarlas ahora)

La fase de QA posterior es deliberada. En esta etapa NO crear archivos .spec.ts, .cy.ts, suites, Cypress config, Vitest config, ni instalar runners o librerías de testing. Sí construir arquitectura verificable:

- Reglas de precio/inventario/promoción/transiciones como funciones puras y deterministas.
- Inyectar Clock, IdGenerator, PaymentGateway, storage y repositorios; no Date.now ni Math.random directamente en reglas centrales.
- Fixtures versionadas y escenarios reproducibles, reset de demo, estados asíncronos controlables, sin sleeps aleatorios.
- Selectores semánticos por rol/label; añadir data-cy a acciones críticas únicamente cuando no haya selector estable (product-add-to-cart, checkout-submit, demo-payment-result, order-transition). Nombres estables por dominio, no por texto traducido, no usar CSS de presentación como selector.
- Separar componentes de UI, adaptadores y side effects; eventos tipados, validación separada, rutas deterministas. Interceptar HTTP futuro desde fronteras claras.
- Guardar matriz de casos esperados en docs/acceptance-checklist.md, sin automatizar. La matriz siguiente es guía, no resultado de ejecución.

| Futuro nivel | Cobertura propuesta |
|---|---|
| Unitarias (Vitest) | Money, redondeo, cupón, stock/reserva, transiciones, configuraciones y guards, schemas, mappers. |
| Componentes (Vue Test Utils / entorno Nuxt compatible) | Selector variantes, formularios, errores, diálogos, CartSummary, tabla/roles, checkout. |
| E2E (Cypress) | Comprar en ambos perfiles, invitado y cuenta, Yappy simulado, errores/red/stock, admin CRUD, órdenes, promoción, cambio de marca y scope. |
| Integración/contratos backend posteriores | DTOs, API auth, aislamiento tenant, concurrencia reservas, IPN válida y repetida/incorrecta, conciliación y facturación. |
| Seguridad/accesibilidad posteriores | Control acceso real, sesiones, CSRF, XSS, auditoría ASVS, WCAG, análisis dependencias y pruebas de rendimiento. |

### 13.1. Validaciones manuales mínimas de esta fase

| ID | Validación manual esperada |
|---|---|
| AC-01 | Arranque, navegación, responsive y teclado de home/catalogo/producto/cart/admin. |
| AC-02 | Crear/editar/publicar/archivar producto, cambiar precio/variante/imagen y visualizar resultado. |
| AC-03 | Verificar carrito tras recarga, scope de tienda, corrupt storage y cantidades límite. |
| AC-04 | Compra invitado con retiro/delivery, revisión y cupón válido/inválido. |
| AC-05 | Simular pago success/failure/pending/timeout, reintento y prevención de duplicado. |
| AC-06 | Pedido aparece, reserva y stock se concilian, se procesa y completa con reglas. |
| AC-07 | Producto agotado, cambio precio, expiración reserva/cotización, cancelación pendiente. |
| AC-08 | Crear promoción y zona, aplicar cálculos y validar límites. |
| AC-09 | Personalizar tokens, previsualizar, publicar y cambiar entre perfiles/tiendas sin fugas de UI demo. |
| AC-10 | Media local válida/inválida, plantilla notificación y log sin envíos reales. |
| AC-11 | Analytics coincide con órdenes/pagos; rangos vacíos y errores. |
| AC-12 | HTML público metadata, 404, rutas privadas/noindex, datos sensibles no presentes en bundle/SSR. |
| AC-13 | Roles demo, acceso directo, expiración/logout y solicitud privacidad. |
| AC-14 | Lint, typecheck, build, sin errores de runtime o hidratación observados. |

Reportar para cada validación: entorno, perfil/tienda, pasos, resultado observado, defecto y/o evidencia. Si no se ejecutó, marcar “pendiente”; no declarar aprobado por inspección únicamente.

## 14. Roadmap de implementación para Codex

Todas las fases concluyen con una revisión estática/manual y reporte de cambios. No intentar implementar todo en una sola iteración. Dependencias de cada fase explícitas. Prioridades P0 (bloqueante), P1 (necesaria para paridad de módulos), P2 (profundidad E-commerce). Alcance completo frontend incluye P0-P2 siguientes; se pueden entregar incrementos sin confundir parcial con completo.

| Iteración | Prioridad | Alcance / entregable verificable |
|---|---|---|
| 0. Arquitectura | P0 | Inspección, ADRs, estructura, Nuxt, TS, lint, UI base, layouts, servicios y mocks, context/scope, capacidades, schemas, fixtures y errores. Definir modo demo y build. |
| 1. Catálogo + identidad base | P0 | Storefront público SSR, Product Management, categorías/colecciones, media picker local básico, branding base, SEO inicial, stock de lectura y acceso admin demo. CRUD publica al storefront. |
| 2. Carrito y cálculo | P0 | Pinia + storage scoped, validación, money, promoción simple y cotización de shipping. Cart drawer/page, estados límite. |
| 3. Checkout y pagos | P0 | Checkout invitado, métodos, revisión legal, quote y creación/reserva; PaymentGateway mock, estados, resultados y Payment Center mínimo. |
| 4. Operaciones | P0 | Order Management, Inventory ledger/ajustes, transición y notificación mock base, Customer Management por pedido. Flujos coherentes con idempotencia. |
| 5. Configuración completa | P1 | Promotions editor, Shipping config, Brand Settings draft/publish, Media Library, páginas y notificaciones; SEO por entidad, sitemap/robots/noindex. |
| 6. Administración + seguridad | P1 | Dashboard y Analytics agregados, Security usuarios/roles/actividad/privacidad, guards completos, datos enmascarados. |
| 7. Perfil E-commerce | P2 | Activar filtros avanzados, variantes/edición masiva acotada, cuenta demo y direcciones, reglas/zonas, preview de layout, analytics extendidos, RBAC granular y exportes sintéticos. Reutilizar componentes previos. |
| 8. Cierre de frontend | P0-P2 | Revisar los 16 dominios y ambos perfiles, accesibilidad, performance, inconsistencias, no secrets, contratos, documentación, build y manual AC-01..14. No automatizar tests. |

No estimar calendario rígido sin inspección y disponibilidad real del equipo. Dividir subiteraciones si hay complejidad; priorizar flujo vertical antes de pantallas avanzadas. El éxito temprano es el recorrido comprador -> pedido -> operación, no la cantidad de páginas dibujadas. Los cambios que alteren interfaces de servicio, perfiles o reglas esenciales requieren ADR y actualización de docs.

## 15. Definición de terminado frontend (Definition of Done)

- [ ] Un único repositorio/frontend reutilizable, con perfiles Commerce/E-commerce y dos marcas ficticias.
- [ ] Arquitectura modular con los 16 slices funcionales; páginas/servicios/contratos según alcance, lógica separada y sin imports circulares.
- [ ] Storefront, backoffice, checkout y área de comprador navegables; estados loading/empty/error/forbidden/not found completos.
- [ ] CRUD demo de catálogo/categorías/colecciones/contenido y configuración aplicable; cambios coherentes en público. Inventario/órdenes/pagos/promociones/entrega comparten fuente mock.
- [ ] Carrito persistente aislado por tienda, importes en centavos, descuentos/envío/impuestos ficticios definidos, revalidación y protección de duplicados.
- [ ] Pago Yappy únicamente simulado, sin secretos ni CDN/API real; confirmación/pendiente/error claros, estados independientes, transiciones válidas.
- [ ] Pedidos y movimientos coherentes con reservas, registro demo de compradores, notificaciones y analytics verificables.
- [ ] Personalización por tokens/preset, sin código duplicado, preview/validación de contraste.
- [ ] SEO público y metadata correctos; demo noindex/rutas privadas nunca indexables. No afirmar redirecciones 301 si no existen.
- [ ] Permisos y sesión demo con guards, privacidad/legal, solicitudes de derechos y actividad mínima; limitaciones de controles mock claramente visibles.
- [ ] Responsive, accesibilidad y performance revisadas manualmente; defectos relevantes corregidos o registrados.
- [ ] Lint, typecheck, build ejecutados con resultados reportados; sin fallas bloqueantes. Sin pruebas unitarias, Cypress ni backend.
- [ ] README con instalación, versiones, scripts, demo, perfiles, reset, estructura y limitaciones; docs actualizados con arquitectura, ADR, contratos, data model, riesgos y pendientes.
- [ ] Verificación de dependencias, licencias y no exposición de valores privados; artefacto de build inspeccionado en lo pertinente.
- [ ] Informe final con módulos completos/parciales, archivos alterados, decisiones, comandos ejecutados, resultados reales, limitaciones y fases futuras. No declarar listo para producción comercial.

## 16. Handoff: próxima fase backend y QA

Tras aprobación del frontend, diseñar backend NestJS modular que implemente los puertos/DTOs acordados; PostgreSQL/Supabase, Keycloak, gestión de secretos, RLS/ACL y transacciones, Yappy V2, facturación y entrega/notificaciones reales según evaluación. Definir API OpenAPI, validación/autoridad server-side, medición de concurrencia y pruebas de integración. No conectar frontend a base de datos directamente para operaciones de dinero/inventario. Migrar mock a HTTP por DI, sin alterar UI innecesariamente. Verificar que fixture/mock no forme parte de bundle productivo.

El propietario del proyecto indicó que las pruebas unitarias y E2E con Cypress se desarrollarán una vez concluido el frontend. Planificar fase de QA dedicada (unitarias, componentes y E2E de frontend contra mocks controlados), y ampliar a integración real cuando backend esté disponible. Ninguna prueba automatizada se implementa por adelantado en este documento.

## 17. Referencias oficiales y técnicas

Consultadas el 22/12/2026 para fundamentar las decisiones. Las URLs son referencias vivas; verificar versión y texto vigente antes de implementar/reglamentar.

- [R1] Yappy Comercial, nueva integración Botón de Pago V2: https://www.yappy.com.pa/comercial/desarrolladores/boton-de-pago-yappy-nueva-integracion/ — y aviso de migración: https://www.yappy.com.pa/comercial/actualizacion-del-boton-de-pago-yappy/
- [R2] ANTAI, reglamentación Ley 81: https://antai.gob.pa/reglamentan-ley-81-de-proteccion-de-datos-personales/
- [R3] Procuraduría, Ley 81 de 2019: https://infojuridica.procuraduria-admon.gob.pa/norma_screen?numsec=52898 — Decreto 285 de 2021: https://infojuridica.procuraduria-admon.gob.pa/norma_screen.php?numsec=56425
- [R4] ANTAI, preguntas frecuentes y derechos: https://antai.gob.pa/preguntas-frecuentes-proteccion-de-datos-personales/
- [R5] MICI, marco legal de comercio electrónico (Ley 51 y Decreto 24): https://mici.gob.pa/marco-legal-act/
- [R6] MICI, requisitos básicos de comercio electrónico: https://mici.gob.pa/dgce-preguntas-frecuentes/ — funciones y registro: https://mici.gob.pa/funciones_dgce/amp/
- [R7] ACODECO, Ley 45 de 2007 con modificaciones: https://www.acodeco.gob.pa/inicio/wp-content/uploads/2025/06/Ley45-31Oct2007_download.pdf
- [R8] ACODECO, Decreto Ejecutivo 46, protección al consumidor: https://tableroquejas.acodeco.gob.pa/uploads/pdf/legislacion_normativas/Decreto_Ejecutivo_No_46_09-Reglamenta-Titulo-Proteccion-Consumidor.07_21_2009_01_05_54_p.m..pdf
- [R9] DGI, preguntas sobre facturación: https://dgi.mef.gob.pa/Preguntas/Facturacion
- [R10] DGI, registro de emisor de factura electrónica: https://dgi.mef.gob.pa/_7FacturaElectronica/R-Emisorfe
- [R11] OWASP ASVS: https://asvs.owasp.org/
- [R12] W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/
- [R13] PCI SSC, alcance de PCI DSS: https://www.pcisecuritystandards.org/standards/pci-dss/ — externalización: https://www.pcisecuritystandards.org/faqs/1092/
- [R14] Nuxt, runtime config: https://nuxt.com/docs/4.x/guide/going-further/runtime-config — routing: https://learn.nuxt.com/en/concepts/routing
- [R15] Pinia, integración Nuxt: https://pinia.vuejs.org/ssr/nuxt.html

## 18. Primera acción solicitada a Codex

Lee este documento completo antes de implementar. Confirma el estado del repositorio y presenta la propuesta de Iteración 0 con:

1. Estructura real encontrada y árbol objetivo ajustado.
2. Stack, dependencias y compatibilidad justificadas.
3. ADR inicial del monolito modular, perfiles y modo mock.
4. Orden de implementación, archivos que tocarás y riesgos.
5. Resultado esperado de typecheck/lint/build y validaciones manuales de la etapa.

Una vez validada la dirección, comienza con la fundación e itera. Mantén a Cartref Commerce Engine como producto común; nunca construyas dos tiendas independientes ni desarrolles backend o tests en esta fase.
