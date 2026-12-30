import { DEFAULT_RULES, FONT_CHOICES, type ElementType } from '~/features/personalization/domain/personalization'
import type { DemoDataset } from '../dataset'
import { asset, buildProducts, defaultRoles, defaultTemplates, legalPages, page, pexels, runHistory, staffUsers, unsplash } from './builder'

export function seedStudioCafe(baseTime: number): DemoDataset {
  const at = new Date(baseTime - 40 * 86_400_000).toISOString()
  const assets = [
    asset('ast_tumbler', 'vaso-termico.jpg', pexels('14473909'), 'Vaso térmico blanco sobre troncos de madera', 'productos', at),
    asset('ast_latte_pour', 'barista-latte.jpg', unsplash('photo-1517701848373-805868efd0ac'), 'Barista sirviendo arte latte en una taza', 'banners', at),
    asset('ast_pourover', 'colado-manual.jpg', unsplash('photo-1522012188892-24beb302783d'), 'Café colado servido en una taza blanca', 'banners', at),
    asset('ast_latte_art', 'arte-latte.jpg', unsplash('photo-1507915135761-41a0a222c709'), 'Manos sirviendo leche texturizada en café', 'banners', at),
    asset('ast_barista_cup', 'taza-barista.jpg', unsplash('photo-1579265898841-79c7890d69cf'), 'Barista sosteniendo una taza de cappuccino', 'comunidad', at),
    asset('ast_client_wall', 'cliente-cafe.jpg', unsplash('photo-1536914464651-b89b0d212872'), 'Persona tomando café junto a una pared', 'comunidad', at),
    asset('ast_client_cup', 'cliente-taza.jpg', unsplash('photo-1663703032680-2b67ee67d63a'), 'Persona sosteniendo una taza de café', 'comunidad', at),
    asset('ast_chemex', 'chemex.jpg', unsplash('photo-1442512595331-e89e73853f31'), 'Preparación de café en filtro de vidrio', 'comunidad', at),
    asset('ast_beans', 'granos-tostados.jpg', unsplash('photo-1675306408031-a9aad9f23308'), 'Granos de café tostado de cerca', 'productos', at),
    asset('ast_beans_white', 'granos-fondo-blanco.jpg', unsplash('photo-1587049016823-69ef9d68bd44'), 'Granos de café sobre fondo blanco', 'productos', at),
    asset('ast_sack', 'saco-cafe.jpg', unsplash('photo-1524350876685-274059332603'), 'Saco de yute lleno de café tostado', 'banners', at),
    asset('ast_beans_pile', 'granos-pila.jpg', unsplash('photo-1540965555-ef9a836372ed'), 'Pequeña pila de granos de café', 'productos', at),
    asset('ast_bags', 'bolsas-cafe.jpg', pexels('4829069'), 'Bolsas de café en estantería industrial', 'productos', at),
    asset('ast_mug_red', 'taza-terracota.jpg', unsplash('photo-1770486258263-99c7f2d834ea'), 'Taza terracota con café y espuma', 'productos', at),
    asset('ast_mug_sage', 'taza-salvia.jpg', unsplash('photo-1711915534479-1528c78e918b'), 'Taza de cerámica color salvia', 'productos', at),
    asset('ast_cup_top', 'cafe-vista-superior.jpg', unsplash('photo-1705091688042-d6169af6be53'), 'Taza de café vista desde arriba', 'productos', at),
    asset('ast_shelf', 'estante-bolsas.jpg', pexels('37539930'), 'Estantería con bolsas de café en blanco y negro', 'banners', at),
  ]
  const { products, inventory, movements } = buildProducts('studio-demo-cafe', [
    { id: 'p_geisha', name: 'Café Boquete Geisha', description: 'Lote lavado de altura con notas florales de jazmín y bergamota. Tostado semanal en nuestro taller ficticio.', highlights: ['Origen: Boquete, Chiriquí (ficticio)', 'Proceso: lavado', 'Tueste: claro'], categoryIds: ['cat_beans'], collectionIds: ['col_origen'], assetIds: ['ast_beans', 'ast_beans_white'], skuBase: 'GEI',
      options: [{ name: 'Molienda', values: ['Grano entero', 'Espresso', 'Filtro'] }, { name: 'Peso', values: ['250 g', '500 g'] }],
      price: c => (c.Peso === '500 g' ? 3200 : 1800), stock: c => (c.Molienda === 'Filtro' ? 4 : 12), featured: true, threshold: 5 },
    { id: 'p_volcan', name: 'Café Volcán Barú Catuaí', description: 'Cuerpo medio, dulzor a panela y cacao. Ideal para coladas diarias.', highlights: ['Origen: Volcán (ficticio)', 'Tueste: medio'], categoryIds: ['cat_beans'], collectionIds: ['col_origen'], assetIds: ['ast_beans_pile', 'ast_sack'], skuBase: 'VOL',
      options: [{ name: 'Peso', values: ['340 g', '1 kg'] }], price: c => (c.Peso === '1 kg' ? 3200 : 1250), stock: () => 20, featured: true },
    { id: 'p_blend', name: 'Blend Casa Espresso', description: 'Mezcla equilibrada para espresso con crema persistente.', categoryIds: ['cat_beans'], assetIds: ['ast_bags'], skuBase: 'BLEND', price: () => 1100, stock: () => 30, featured: true },
    { id: 'p_mug', name: 'Taza de cerámica Studio', description: 'Taza esmaltada a mano de 300 ml. Apta para lavavajillas.', categoryIds: ['cat_acc'], collectionIds: ['col_regalo'], assetIds: ['ast_mug_red', 'ast_mug_sage'], skuBase: 'MUG',
      options: [{ name: 'Color', values: ['Terracota', 'Salvia'] }], price: () => 1500, stock: c => (c.Color === 'Salvia' ? 6 : 10), featured: true,
      variantAsset: c => (c.Color === 'Salvia' ? 'ast_mug_sage' : 'ast_mug_red') },
    { id: 'p_tumbler', name: 'Vaso térmico Studio 16 oz', description: 'Acero inoxidable de doble pared con tapa deslizante. Mantiene tu café caliente por horas. Personalízalo con grabado láser.', categoryIds: ['cat_acc'], collectionIds: ['col_regalo'], assetIds: ['ast_tumbler'], skuBase: 'TUM',
      options: [{ name: 'Color', values: ['Negro', 'Salvia', 'Arena'] }], price: () => 1899, stock: () => 25, featured: true },
    { id: 'p_press', name: 'Prensa francesa 600 ml', description: 'Vidrio borosilicato y filtro de acero inoxidable.', categoryIds: ['cat_acc'], collectionIds: ['col_regalo'], assetIds: ['ast_cup_top'], skuBase: 'PRESS', price: () => 2800, compareAt: 3400, stock: () => 8 },
    { id: 'p_coldbrew', name: 'Cold brew concentrado 1 L', description: 'Concentrado de extracción en frío. Mantener refrigerado.', categoryIds: ['cat_ready'], assetIds: ['ast_shelf'], skuBase: 'COLD', price: () => 950, stock: () => 0, taxCategory: 'food' },
    { id: 'p_filters', name: 'Filtros de papel V60 (100 u)', description: 'Filtros cónicos blanqueados con oxígeno.', categoryIds: ['cat_acc'], assetIds: ['ast_beans_white'], skuBase: 'FILT', price: () => 600, stock: () => 3, threshold: 5 },
    { id: 'p_kit', name: 'Kit de cata en casa', description: 'Borrador: tres orígenes de 100 g y guía de cata.', categoryIds: ['cat_beans'], assetIds: ['ast_bags'], skuBase: 'KIT', price: () => 2400, stock: () => 10, status: 'draft' },
  ], at)
  const db: DemoDataset = {
    schemaVersion: 1, seededAt: new Date(baseTime).toISOString(),
    config: {
      schemaVersion: 1, tenantId: 'tnt-studio', storeId: 'studio-demo-cafe', profile: 'commerce', name: 'Studio Demo Café', tagline: 'Café de especialidad tostado cada semana',
      canonicalOrigin: 'https://studio-demo-cafe.example', locale: 'es-PA', currency: 'USD', timeZone: 'America/Panama',
      brand: { logoText: 'Studio Demo Café', colors: { bg: '#F2F0ED', surface: '#FFFFFF', surfaceSubtle: '#F4F2EF', text: '#1A1A1A', muted: '#5F5750', border: '#E6E1DA', primary: '#2B1D16', primaryHover: '#1C130E', onPrimary: '#FFFFFF', accent: '#B8642F', success: '#2D6A4F', warning: '#9A4A07', danger: '#991B1B', focus: '#9A5226' }, headingFont: 'DM Sans', bodyFont: 'DM Sans', radius: 16, buttonStyle: 'pill', layoutPreset: 'minimal-retail' },
      announcements: ['Delivery local con tarifa fija en la provincia de Panamá (demo)', 'Café tostado esta semana en pequeños lotes', 'Retira gratis en Obarrio', 'Usa BIENVENIDA10 en tu primera compra'],
      capabilityOverrides: {}, paymentMethods: ['yappy'],
      publicMerchant: { legalName: 'Studio Demo Café, S.A. (ficticia)', tradeName: 'Studio Demo Café', address: 'Calle Ficticia 10, Obarrio, Ciudad de Panamá', email: 'hola@studio-demo-cafe.example', phone: '+507 200-0000', whatsapp: '+507 6000-0001', operationNoticeStatus: 'pendiente', privacyContact: 'privacidad@studio-demo-cafe.example' },
      policyVersions: { terms: 'T-2026.1', privacy: 'P-2026.1', returns: 'R-2026.1' },
      taxScheme: { mode: 'exclusive', label: 'Impuesto demo (0%, ficticio)', rates: { standard: 0, food: 0 } },
      quoteTtlMinutes: 15, reservationTtlMinutes: 15, cartTtlDays: 14,
    },
    brandDraft: undefined as never, brandPublishedAt: at,
    categories: [
      { id: 'cat_beans', slug: 'cafe-en-grano', name: 'Café en grano y molido', description: 'Orígenes de Panamá tostados en pequeños lotes.', coverAssetId: 'ast_beans', position: 1, active: true, seo: { indexable: true, title: 'Café en grano', description: 'Café de especialidad panameño.' } },
      { id: 'cat_acc', slug: 'accesorios', name: 'Accesorios', description: 'Tazas, prensas y filtros.', coverAssetId: 'ast_mug_red', position: 2, active: true, seo: { indexable: true, title: 'Accesorios de café', description: 'Todo para preparar en casa.' } },
      { id: 'cat_ready', slug: 'bebidas-listas', name: 'Bebidas listas', description: 'Para llevar y refrigerar.', coverAssetId: 'ast_shelf', position: 3, active: true, seo: { indexable: true, title: 'Bebidas listas', description: 'Cold brew y más.' } },
    ],
    collections: [
      { id: 'col_origen', slug: 'origen-panama', name: 'Origen Panamá', description: 'Cafés de fincas ficticias de Chiriquí.', coverAssetId: 'ast_sack', productIds: ['p_geisha', 'p_volcan'], position: 1, status: 'published', seo: { indexable: true, title: 'Origen Panamá', description: 'Cafés de altura.' } },
      { id: 'col_regalo', slug: 'para-regalar', name: 'Para regalar', description: 'Detalles para amantes del café.', coverAssetId: 'ast_mug_sage', productIds: ['p_mug', 'p_press'], position: 2, status: 'published', seo: { indexable: true, title: 'Para regalar', description: 'Ideas de regalo.' } },
    ],
    products, inventory, movements,
    promotions: [
      { id: 'promo_bienvenida', name: 'Bienvenida 10%', code: 'BIENVENIDA10', automatic: false, mode: 'percentage', value: 10, scope: { type: 'all' }, minimumMinor: 0, startAt: at, endAt: new Date(baseTime + 90 * 86_400_000).toISOString(), usageCount: 0, status: 'active', combinable: false },
      { id: 'promo_cafe3', name: '$3 de descuento desde $20', code: 'CAFE3', automatic: false, mode: 'fixed', value: 300, scope: { type: 'all' }, minimumMinor: 2000, startAt: at, endAt: new Date(baseTime + 60 * 86_400_000).toISOString(), usageCount: 0, status: 'active', combinable: false },
      { id: 'promo_vencido', name: 'Promo de lanzamiento', code: 'VENCIDO5', automatic: false, mode: 'percentage', value: 5, scope: { type: 'all' }, minimumMinor: 0, startAt: at, endAt: new Date(baseTime - 5 * 86_400_000).toISOString(), usageCount: 0, status: 'active', combinable: false },
      { id: 'promo_agotado', name: 'Cupón limitado', code: 'AGOTADO', automatic: false, mode: 'fixed', value: 200, scope: { type: 'all' }, minimumMinor: 0, startAt: at, endAt: new Date(baseTime + 30 * 86_400_000).toISOString(), usageLimit: 5, usageCount: 5, status: 'active', combinable: false },
    ],
    shippingMethods: [
      { id: 'ship_pickup', type: 'pickup', name: 'Retiro en tienda', feeMinor: 0, etaText: 'Listo en 2 a 4 horas hábiles (estimado)', enabled: true, pickupLocation: { name: 'Studio Demo Café – Obarrio', address: 'Calle Ficticia 10, Obarrio, Ciudad de Panamá', hours: 'Lun–Sáb 8:00–18:00', phone: '+507 200-0000' } },
      { id: 'ship_local', type: 'delivery', name: 'Delivery local (tarifa fija)', feeMinor: 400, etaText: 'Mismo día o siguiente día hábil (estimado)', enabled: true, coverageProvinces: ['Panamá'] },
    ],
    shippingZones: [],
    pages: [
      page('pg_home', 'inicio', 'home', 'Inicio', [
        { type: 'hero', id: 'h1', visible: true, eyebrow: 'Tueste de esta semana', heading: 'Café de Panamá, tostado en pequeño lote.', subheading: 'Orígenes de altura, molienda a tu gusto y retiro en Obarrio o delivery local.', ctaLabel: 'Ordenar ahora', ctaHref: '/catalogo', assetId: 'ast_sack' },
        { type: 'promoSplit', id: 'ps1', visible: true, eyebrow: 'Edición limitada', heading: 'Edición Geisha', subheading: 'Un lote. Tres moliendas.', highlight: 'Café Boquete Geisha de proceso lavado, con notas a jazmín y bergamota. Tostado cada semana en cantidades pequeñas.', ctaLabel: 'Compra ahora', ctaHref: '/producto/cafe-boquete-geisha', mainAssetId: 'ast_latte_pour', sideAssetId: 'ast_beans', accentAssetId: 'ast_pourover' },
        { type: 'productGrid', id: 'g1', visible: true, heading: 'Favoritos de la casa', source: 'featured', limit: 4 },
        { type: 'featuredCategories', id: 'c1', visible: true, heading: 'Explora por categoría' },
        { type: 'featureTabs', id: 'ft1', visible: true, tabs: [
          { label: 'Tueste semanal', eyebrow: 'Tostado en', accent: 'Obarrio', heading: 'Café fresco cada semana', text: 'Tostamos en lotes pequeños para que recibas el café en su mejor punto. Cada bolsa indica la fecha de tueste.', ctaLabel: 'ver cafés', ctaHref: '/categorias/cafe-en-grano', assetId: 'ast_pourover', statValue: '≤ 7', statLabel: 'días desde el tueste (objetivo)', quote: 'Se nota la diferencia cuando el café es reciente. El aroma al abrir la bolsa es otra cosa.', quoteName: 'Mariela (reseña demo)' },
          { label: 'Molienda a tu gusto', eyebrow: 'Preparado para', accent: 'tu método', heading: 'Grano entero, espresso o filtro', text: 'Elige la molienda al comprar y prepara en casa como en la barra: prensa, V60, moka o espresso.', ctaLabel: 'elegir molienda', ctaHref: '/producto/cafe-boquete-geisha', assetId: 'ast_latte_art', statValue: '3', statLabel: 'moliendas disponibles', quote: 'Pedí molienda para filtro y quedó perfecta para mi V60.', quoteName: 'Daniel (reseña demo)' },
          { label: 'Retiro o delivery', eyebrow: 'Listo en', accent: 'Ciudad de Panamá', heading: 'Retira en el local o recíbelo en casa', text: 'Retiro sin costo en Obarrio o delivery local con tarifa fija dentro de la provincia de Panamá.', ctaLabel: 'ver catálogo', ctaHref: '/catalogo', assetId: 'ast_sack', statValue: '$0', statLabel: 'costo de retiro en tienda', quote: 'Lo pedí en la mañana y lo retiré en la tarde camino a casa.', quoteName: 'Sofía (reseña demo)' },
          { label: 'Paga con Yappy', eyebrow: 'Pagos con', accent: 'Yappy', heading: 'Paga en segundos desde tu celular', text: 'Confirmas tu pedido y pagas con Yappy. En esta tienda demo el pago es simulado y no se cobra dinero real.', ctaLabel: 'empezar a comprar', ctaHref: '/catalogo', assetId: 'ast_beans_pile', statValue: '1', statLabel: 'paso para pagar', quote: 'Súper rápido, sin tener que escribir datos de tarjeta.', quoteName: 'Luis (reseña demo)' },
        ] },
        { type: 'testimonials', id: 'ts1', visible: true, heading: 'la confianza de nuestra comunidad', items: [
          { name: 'Andrea', rating: 5, text: 'El Geisha tiene un aroma floral increíble. Lo preparo en V60 cada mañana y no he vuelto a comprar café de supermercado.', assetId: 'ast_client_wall' },
          { name: 'Ricardo', rating: 5, text: 'La taza Terracota es preciosa y mantiene el café caliente. Llegó muy bien empacada.', assetId: 'ast_barista_cup' },
          { name: 'Valeria', rating: 4, text: 'Me encanta poder retirar en Obarrio. El blend para espresso salió con muy buena crema.', assetId: 'ast_client_cup' },
          { name: 'Jorge', rating: 5, text: 'Pedí molienda para filtro y quedó perfecta. Se nota que el tueste es reciente.', assetId: 'ast_chemex' },
        ] },
        { type: 'valueProps', id: 'v1', visible: true, items: [{ title: 'Retiro sin costo', text: 'Listo en pocas horas en nuestro local.' }, { title: 'Delivery local', text: 'Tarifa fija en la provincia de Panamá.' }, { title: 'Pago con Yappy', text: 'En esta demo el pago es simulado.' }] },
        { type: 'featuredCollections', id: 'k1', visible: true, heading: 'Colecciones' },
      ], at, 'Café de especialidad panameño tostado semanalmente. Tienda demo.'),
      page('pg_about', 'sobre-nosotros', 'info', 'Sobre nosotros', [{ type: 'richText', id: 'a1', visible: true, heading: 'Un taller de tueste ficticio', paragraphs: ['Studio Demo Café es una tienda de demostración del motor Cartref. Sus productos y personas son ficticios.'] }], at, 'Conoce Studio Demo Café.'),
      page('pg_faq', 'preguntas-frecuentes', 'info', 'Preguntas frecuentes', [{ type: 'faq', id: 'f1', visible: true, heading: 'Preguntas frecuentes', items: [{ q: '¿Hacen delivery?', a: 'Sí, delivery local con tarifa fija en la provincia de Panamá.' }, { q: '¿Cómo pago?', a: 'Con Yappy. En esta demo el pago es simulado y no se cobra dinero real.' }] }], at, 'Dudas frecuentes.'),
      ...legalPages('Studio Demo Café', 'privacidad@studio-demo-cafe.example', at),
    ],
    assets, templates: defaultTemplates(at), notificationLogs: [], customers: [], orders: [], payments: [],
    personalization: {
      rules: DEFAULT_RULES,
      templates: [
        { productId: 'p_mug', enabled: true, technique: 'print', shape: 'mug', fonts: FONT_CHOICES, leadTimeDays: 2, zones: [
          { id: 'front', name: 'Frente', widthMm: 70, heightMm: 60, maxChars: 14, allowed: ['text', 'initials', 'icon', 'logo'], u0: 0.38, u1: 0.62, v0: 0.2, v1: 0.8 },
          { id: 'back', name: 'Reverso', widthMm: 70, heightMm: 60, maxChars: 14, allowed: ['text', 'initials', 'icon'], u0: 0.88, u1: 1.12, v0: 0.2, v1: 0.8 } ] },
        { productId: 'p_tumbler', enabled: true, technique: 'laser', shape: 'tumbler', fonts: FONT_CHOICES, leadTimeDays: 1, zones: [
          { id: 'front', name: 'Frente', widthMm: 60, heightMm: 90, maxChars: 14, allowed: ['text', 'initials', 'icon', 'logo'], u0: 0.38, u1: 0.62, v0: 0.18, v1: 0.82 },
          { id: 'back', name: 'Reverso', widthMm: 60, heightMm: 90, maxChars: 14, allowed: ['text', 'initials', 'icon', 'logo'], u0: 0.88, u1: 1.12, v0: 0.18, v1: 0.82 } ] },
        ...['p_geisha', 'p_volcan', 'p_blend'].map(productId => ({ productId, enabled: true, technique: 'label' as const, shape: 'bag' as const, fonts: FONT_CHOICES, leadTimeDays: 2, zones: [
          { id: 'label', name: 'Etiqueta frontal', widthMm: 80, heightMm: 50, maxChars: 24, allowed: ['text', 'initials', 'icon', 'logo'] as ElementType[], u0: 0.15, u1: 0.85, v0: 0.18, v1: 0.48 } ] })),
      ],
    },
    designs: [], productionJobs: [], b2bQuotes: [],
    users: staffUsers('studio-demo-cafe.example', at), roles: defaultRoles(), audit: [], privacyRequests: [], redirects: [], counters: { order: 0 },
  }
  db.brandDraft = structuredClone(db.config.brand)
  const cust = (n: number) => ({ name: ['María Demo', 'José Demo', 'Elena Demo', 'Rubén Demo'][n % 4]!, email: `comprador${n}@example.test` })
  runHistory(db, baseTime, [
    { daysAgo: 24, lines: [['p_geisha-v0', 2]], methodId: 'ship_pickup', outcome: 'success', advance: ['process', 'mark_ready', 'complete'], customer: cust(1) },
    { daysAgo: 20, lines: [['p_volcan-v0', 1], ['p_mug-v0', 1]], methodId: 'ship_local', address: { province: 'Panamá', district: 'Panamá' }, outcome: 'success', advance: ['process', 'ship', 'deliver'], customer: cust(2) },
    { daysAgo: 16, lines: [['p_blend-v0', 3]], methodId: 'ship_pickup', coupon: 'BIENVENIDA10', outcome: 'success', advance: ['process', 'mark_ready', 'complete'], customer: cust(3) },
    { daysAgo: 12, lines: [['p_mug-v1', 2]], methodId: 'ship_local', coupon: 'CAFE3', address: { province: 'Panamá', district: 'San Miguelito' }, outcome: 'success', advance: ['process', 'ship'], customer: cust(4) },
    { daysAgo: 9, lines: [['p_geisha-v1', 1]], methodId: 'ship_pickup', outcome: 'rejected', customer: cust(5) },
    { daysAgo: 6, lines: [['p_press-v0', 1]], methodId: 'ship_pickup', outcome: 'none', cancel: true, customer: cust(6) },
    { daysAgo: 3, lines: [['p_volcan-v1', 1], ['p_filters-v0', 1]], methodId: 'ship_pickup', outcome: 'success', advance: ['process'], customer: cust(7) },
    { daysAgo: 1, lines: [['p_geisha-v2', 1]], methodId: 'ship_pickup', outcome: 'success', customer: cust(8) },
    { daysAgo: 0, lines: [['p_blend-v0', 1]], methodId: 'ship_pickup', outcome: 'pending', customer: cust(9) },
  ])
  return db
}
