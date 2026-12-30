import { DEFAULT_RULES } from '~/features/personalization/domain/personalization'
import type { DemoDataset } from '../dataset'
import { asset, buildProducts, defaultRoles, defaultTemplates, legalPages, page, pexels, runHistory, staffUsers, unsplash } from './builder'

export function seedAtelierHome(baseTime: number): DemoDataset {
  const at = new Date(baseTime - 45 * 86_400_000).toISOString()
  const assets = [
    asset('ast_vases_white', 'jarrones-blancos.jpg', unsplash('photo-1572853566597-b83cde546912'), 'Dos jarrones blancos de cerámica sobre lino', 'banners', at),
    asset('ast_living_bright', 'sala-luminosa.jpg', unsplash('photo-1723257132099-bf6b62b8a9e0'), 'Sala luminosa con muebles claros', 'banners', at),
    asset('ast_living_soft', 'sala-serena.jpg', unsplash('photo-1723257131566-c331ac692297'), 'Sala serena con sofá y jarrón', 'comunidad', at),
    asset('ast_clay_hands', 'vasija-manos.jpg', unsplash('photo-1631125915732-b98f8774f675'), 'Manos sosteniendo una vasija de barro', 'comunidad', at),
    asset('ast_bed_linen', 'cama-lino.jpg', unsplash('photo-1762199904138-d163fe89540a'), 'Cama tendida con ropa de lino blanca', 'comunidad', at),
    asset('ast_arch_room', 'sala-arco.jpg', unsplash('photo-1567016376408-0226e4d0c1ea'), 'Sala minimalista con arco y sofá oscuro', 'comunidad', at),
    asset('ast_vases_linen', 'jarrones-lino.jpg', unsplash('photo-1677761640321-b80251be00ca'), 'Dos jarrones de cerámica sobre tela de lino iluminada', 'banners', at),
    asset('ast_ring_vase', 'jarron-luna.jpg', unsplash('photo-1643569556871-91ec60671ed7'), 'Jarrón circular color arena', 'productos', at),
    asset('ast_ring_blue', 'jarron-luna-azul.jpg', pexels('15791100'), 'Jarrón circular blanco sobre fondo azul con hierbas secas', 'productos', at),
    asset('ast_clay_trio', 'vasijas-barro.jpg', unsplash('photo-1631125915902-d8abe9225ff2'), 'Tres vasijas de barro sobre bloque de concreto', 'productos', at),
    asset('ast_bowls', 'cuencos-gres.jpg', unsplash('photo-1660721671073-e139688fa3cf'), 'Cuencos y jarrones de gres en colores tierra', 'productos', at),
    asset('ast_dried', 'vasijas-flores-secas.jpg', pexels('27180805'), 'Vasijas de cerámica con flores secas en tonos neutros', 'productos', at),
    asset('ast_cushion', 'cojin-lino.jpg', unsplash('photo-1577189777960-799f0283d2c2'), 'Cojín de lino crudo sobre sofá junto a la ventana', 'productos', at),
    asset('ast_cushion_stack', 'cojines-oxido.jpg', unsplash('photo-1611490135455-3a02bb9eb653'), 'Cojines de lino crudo y óxido apilados sobre taburete', 'productos', at),
    asset('ast_cushion_room', 'cojines-estudio.jpg', unsplash('photo-1611489704164-6f73c62bd810'), 'Cojines de lino en un estudio luminoso', 'banners', at),
  ]
  const { products, inventory, movements } = buildProducts('atelier-demo-home', [
    { id: 'p_luna', name: 'Jarrón Luna', description: 'Jarrón escultórico de gres cocido a alta temperatura, acabado mate. Pieza decorativa, no apta para agua.', highlights: ['Material: gres', 'Alto: 24 cm', 'Hecho a mano (ficticio)'], categoryIds: ['cat_ceramica'], collectionIds: ['col_arena', 'col_esencial'], assetIds: ['ast_ring_vase', 'ast_ring_blue'], skuBase: 'LUNA',
      options: [{ name: 'Color', values: ['Alabastro', 'Arena'] }], price: c => (c.Color === 'Arena' ? 7200 : 6800), stock: () => 7, featured: true, variantAsset: c => (c.Color === 'Arena' ? 'ast_ring_vase' : 'ast_ring_blue') },
    { id: 'p_bowls', name: 'Set de cuencos de gres (3 piezas)', description: 'Tres cuencos apilables de distintos tamaños en esmalte tierra.', categoryIds: ['cat_ceramica'], collectionIds: ['col_esencial'], assetIds: ['ast_bowls'], skuBase: 'BOWL', price: () => 5400, stock: () => 12, featured: true },
    { id: 'p_cushion', name: 'Cojín de lino lavado', description: 'Funda de lino 100% con relleno de fibra. Cierre oculto.', highlights: ['Lino lavado a la piedra', 'Funda removible'], categoryIds: ['cat_textil'], collectionIds: ['col_esencial'], assetIds: ['ast_cushion', 'ast_cushion_stack'], skuBase: 'COJ',
      options: [{ name: 'Tamaño', values: ['45 × 45', '50 × 50'] }, { name: 'Color', values: ['Lino crudo', 'Óxido'] }], price: c => (c['Tamaño'] === '50 × 50' ? 4200 : 3800), stock: c => (c.Color === 'Óxido' ? 3 : 9), featured: true,
      variantAsset: c => (c.Color === 'Óxido' ? 'ast_cushion_stack' : 'ast_cushion') },
    { id: 'p_sculpt', name: 'Jarrón Escultura Arena', description: 'Pieza de gran formato con textura de arena volcánica.', categoryIds: ['cat_ceramica'], collectionIds: ['col_arena'], assetIds: ['ast_dried'], skuBase: 'SCULPT', price: () => 12000, compareAt: 14000, stock: () => 4, featured: true },
    { id: 'p_throw', name: 'Manta de lino', description: 'Manta ligera de lino para sofá o cama, 130 × 170 cm.', categoryIds: ['cat_textil'], assetIds: ['ast_cushion_room'], skuBase: 'THROW', price: () => 9500, stock: () => 6 },
    { id: 'p_trio', name: 'Trío de vasijas de barro', description: 'Tres vasijas de barro sin esmaltar con forma orgánica.', categoryIds: ['cat_ceramica'], collectionIds: ['col_arena'], assetIds: ['ast_clay_trio'], skuBase: 'TRIO', price: () => 8500, stock: () => 2, threshold: 3 },
    { id: 'p_lamp', name: 'Lámpara de mesa cerámica', description: 'Base cerámica y pantalla de lino. Bombillo no incluido.', categoryIds: ['cat_luz'], assetIds: ['ast_vases_linen'], skuBase: 'LAMP', price: () => 16000, stock: () => 0 },
    { id: 'p_tray', name: 'Bandeja de roble ahumado', description: 'Producto archivado: se conserva para historial.', categoryIds: ['cat_textil'], assetIds: ['ast_cushion_room'], skuBase: 'TRAY', price: () => 4500, stock: () => 0, status: 'archived' },
  ], at)
  const db: DemoDataset = {
    schemaVersion: 1, seededAt: new Date(baseTime).toISOString(),
    config: {
      schemaVersion: 1, tenantId: 'tnt-atelier', storeId: 'atelier-demo-home', profile: 'ecommerce', name: 'Atelier Demo Home', tagline: 'Objetos serenos para habitar',
      canonicalOrigin: 'https://atelier-demo-home.example', locale: 'es-PA', currency: 'USD', timeZone: 'America/Panama',
      brand: { logoText: 'Atelier Demo Home', colors: { bg: '#F0F1EE', surface: '#FFFFFF', surfaceSubtle: '#F3F4F1', text: '#1A1C19', muted: '#575C55', border: '#E1E3DD', primary: '#1F2A23', primaryHover: '#121A15', onPrimary: '#FFFFFF', accent: '#6E8466', success: '#2E6B48', warning: '#8F5106', danger: '#A22222', focus: '#4F6548' }, headingFont: 'DM Sans', bodyFont: 'DM Sans', radius: 16, buttonStyle: 'pill', layoutPreset: 'editorial-boutique' },
      announcements: ['Envíos a todo Panamá (demo)', 'Semana del lino: −10% automático en textiles', 'Piezas hechas a mano en lotes pequeños', 'ATELIER15: 15% en cerámica desde $50'],
      capabilityOverrides: {}, paymentMethods: ['yappy'],
      publicMerchant: { legalName: 'Atelier Demo Home, S.A. (ficticia)', tradeName: 'Atelier Demo Home', address: 'Avenida Ficticia 45, San Francisco, Ciudad de Panamá', email: 'hola@atelier-demo-home.example', phone: '+507 300-0000', whatsapp: '+507 6000-0002', operationNoticeStatus: 'registrado_demo', privacyContact: 'privacidad@atelier-demo-home.example' },
      policyVersions: { terms: 'T-2026.2', privacy: 'P-2026.2', returns: 'R-2026.1' },
      taxScheme: { mode: 'exclusive', label: 'Impuesto demo 5% (ficticio, no es ITBMS)', rates: { standard: 500 } },
      quoteTtlMinutes: 15, reservationTtlMinutes: 20, cartTtlDays: 30,
    },
    brandDraft: undefined as never, brandPublishedAt: at,
    categories: [
      { id: 'cat_ceramica', slug: 'ceramica', name: 'Cerámica', description: 'Jarrones, cuencos y vasijas de gres y barro.', coverAssetId: 'ast_clay_trio', position: 1, active: true, seo: { indexable: true, title: 'Cerámica', description: 'Cerámica de autor (ficticia).' } },
      { id: 'cat_textil', slug: 'textiles', name: 'Textiles', description: 'Lino lavado para el hogar.', coverAssetId: 'ast_cushion_stack', position: 2, active: true, seo: { indexable: true, title: 'Textiles de lino', description: 'Cojines y mantas.' } },
      { id: 'cat_luz', slug: 'iluminacion', name: 'Iluminación', description: 'Luz cálida y materiales nobles.', coverAssetId: 'ast_vases_linen', position: 3, active: true, seo: { indexable: true, title: 'Iluminación', description: 'Lámparas.' } },
    ],
    collections: [
      { id: 'col_arena', slug: 'coleccion-arena', name: 'Colección Arena', description: 'Texturas minerales y tonos de playa del Pacífico.', coverAssetId: 'ast_dried', productIds: ['p_luna', 'p_sculpt', 'p_trio'], position: 1, status: 'published', seo: { indexable: true, title: 'Colección Arena', description: 'Texturas minerales.' } },
      { id: 'col_esencial', slug: 'lo-esencial', name: 'Lo esencial', description: 'Piezas para empezar.', coverAssetId: 'ast_bowls', productIds: ['p_bowls', 'p_cushion', 'p_luna'], position: 2, status: 'published', seo: { indexable: true, title: 'Lo esencial', description: 'Piezas básicas.' } },
    ],
    products, inventory, movements,
    promotions: [
      { id: 'promo_atelier15', name: '15% en cerámica desde $50', code: 'ATELIER15', automatic: false, mode: 'percentage', value: 15, scope: { type: 'categories', ids: ['cat_ceramica'] }, minimumMinor: 5000, startAt: at, endAt: new Date(baseTime + 60 * 86_400_000).toISOString(), usageLimit: 100, usageCount: 0, status: 'active', combinable: false },
      { id: 'promo_lino_auto', name: 'Semana del lino −10% automático', automatic: true, mode: 'percentage', value: 10, scope: { type: 'categories', ids: ['cat_textil'] }, minimumMinor: 0, startAt: at, endAt: new Date(baseTime + 20 * 86_400_000).toISOString(), usageCount: 0, status: 'active', combinable: false },
      { id: 'promo_future', name: 'Navidad (programada)', code: 'NAVIDAD20', automatic: false, mode: 'percentage', value: 20, scope: { type: 'all' }, minimumMinor: 0, startAt: new Date(baseTime + 10 * 86_400_000).toISOString(), endAt: new Date(baseTime + 40 * 86_400_000).toISOString(), usageCount: 0, status: 'active', combinable: false },
    ],
    shippingMethods: [
      { id: 'ship_pickup', type: 'pickup', name: 'Retiro en showroom', feeMinor: 0, etaText: 'Disponible en 1 día hábil (estimado)', enabled: true, pickupLocation: { name: 'Showroom Atelier – San Francisco', address: 'Avenida Ficticia 45, San Francisco', hours: 'Mar–Sáb 10:00–19:00', phone: '+507 300-0000' } },
      { id: 'ship_standard', type: 'delivery', name: 'Entrega estándar', feeMinor: 900, etaText: '2 a 4 días hábiles (estimado)', enabled: true, zoneIds: ['zone_city', 'zone_west', 'zone_interior'] },
      { id: 'ship_express', type: 'delivery', name: 'Entrega express ciudad', feeMinor: 1200, etaText: 'Siguiente día hábil (estimado)', enabled: true, zoneIds: ['zone_city'] },
    ],
    shippingZones: [
      { id: 'zone_city', name: 'Ciudad de Panamá', areas: [{ province: 'Panamá', district: 'Panamá' }, { province: 'Panamá', district: 'San Miguelito' }], priority: 1, feeMinor: 500, freeThresholdMinor: 15000, enabled: true },
      { id: 'zone_west', name: 'Panamá Oeste', areas: [{ province: 'Panamá Oeste' }], priority: 2, feeMinor: 900, enabled: true },
      { id: 'zone_interior', name: 'Interior (Chiriquí y Coclé)', areas: [{ province: 'Chiriquí' }, { province: 'Coclé' }], priority: 3, feeMinor: 1500, enabled: true },
    ],
    pages: [
      page('pg_home', 'inicio', 'home', 'Inicio', [
        { type: 'hero', id: 'h1', visible: true, eyebrow: 'Colección Arena', heading: 'Objetos serenos para habitar despacio.', subheading: 'Cerámica de gres, lino lavado y luz cálida, pensados para hogares tropicales.', ctaLabel: 'Explorar la colección', ctaHref: '/colecciones/coleccion-arena', assetId: 'ast_vases_linen' },
        { type: 'promoSplit', id: 'ps1', visible: true, eyebrow: 'Edición de temporada', heading: 'Colección Arena', subheading: 'Tres piezas. Un mismo barro.', highlight: 'Jarrón Luna, cuencos de gres y vasijas en tonos arena, cocidos a alta temperatura en lotes pequeños.', ctaLabel: 'Compra ahora', ctaHref: '/colecciones/coleccion-arena', mainAssetId: 'ast_vases_white', sideAssetId: 'ast_living_bright', accentAssetId: 'ast_ring_vase' },
        { type: 'featuredCollections', id: 'k1', visible: true, heading: 'Colecciones editoriales' },
        { type: 'productGrid', id: 'g1', visible: true, heading: 'Piezas destacadas', source: 'featured', limit: 4 },
        { type: 'featureTabs', id: 'ft1', visible: true, tabs: [
          { label: 'Hecho a mano', eyebrow: 'Modelado por', accent: 'artesanos', heading: 'Cerámica de gres en lotes pequeños', text: 'Cada pieza se modela y esmalta a mano, por eso ninguna es idéntica a otra. Las variaciones son parte de su carácter.', ctaLabel: 'ver cerámica', ctaHref: '/categorias/ceramica', assetId: 'ast_clay_hands', statValue: '1.200°', statLabel: 'temperatura de cocción', quote: 'El jarrón se siente sólido y el acabado mate es todavía más bonito en persona.', quoteName: 'Gabriela (reseña demo)' },
          { label: 'Lino lavado', eyebrow: 'Tejido en', accent: 'lino 100%', heading: 'Textiles que mejoran con cada lavado', text: 'Cojines y ropa de cama en lino lavado a la piedra: frescos para el clima tropical y suaves desde el primer uso.', ctaLabel: 'ver textiles', ctaHref: '/categorias/textiles', assetId: 'ast_bed_linen', statValue: '100%', statLabel: 'lino natural', quote: 'Perfecto para el calor de Panamá, no se siente pesado.', quoteName: 'Paola (reseña demo)' },
          { label: 'Entrega por zonas', eyebrow: 'Enviamos a', accent: 'zonas de Panamá', heading: 'Tarifas claras según tu zona', text: 'Calculamos el envío según la zona configurada: ciudad, Panamá Oeste e interior seleccionado. Verás el costo antes de pagar.', ctaLabel: 'ver catálogo', ctaHref: '/catalogo', assetId: 'ast_living_soft', statValue: '3', statLabel: 'zonas de entrega', quote: 'Me mostró el costo del envío antes de pagar, sin sorpresas.', quoteName: 'Ernesto (reseña demo)' },
          { label: 'Cuidado de piezas', eyebrow: 'Pensado para', accent: 'durar', heading: 'Objetos para habitar despacio', text: 'Cada producto incluye recomendaciones de cuidado para que la cerámica y el lino te acompañen por años.', ctaLabel: 'lo esencial', ctaHref: '/colecciones/lo-esencial', assetId: 'ast_bowls', statValue: '5', statLabel: 'consejos de cuidado por pieza', quote: 'Las instrucciones de cuidado vienen muy claras en cada pieza.', quoteName: 'Inés (reseña demo)' },
        ] },
        { type: 'richText', id: 't1', visible: true, heading: 'Hecho con calma', paragraphs: ['Cada pieza de esta tienda demo es ficticia, pero el motor que la sirve es real: un único código, dos identidades.'] },
        { type: 'featuredCategories', id: 'c1', visible: true, heading: 'Categorías' },
        { type: 'testimonials', id: 'ts1', visible: true, heading: 'la confianza de nuestra comunidad', items: [
          { name: 'Camila', rating: 5, text: 'El Jarrón Luna es el centro de mi sala. Llegó perfectamente protegido y el color arena es precioso.', assetId: 'ast_living_soft' },
          { name: 'Martín', rating: 5, text: 'Los cuencos de gres son resistentes y se ven increíbles en la mesa. Ya pedí otro set para regalar.', assetId: 'ast_clay_hands' },
          { name: 'Lucía', rating: 4, text: 'El lino es suave y fresco. Ideal para el clima de aquí, aunque tardé en decidir el color.', assetId: 'ast_bed_linen' },
          { name: 'Fernando', rating: 5, text: 'Todo el catálogo tiene una estética muy cuidada. Fácil de combinar con muebles oscuros.', assetId: 'ast_arch_room' },
        ] },
        { type: 'valueProps', id: 'v1', visible: true, items: [{ title: 'Entrega por zonas', text: 'Ciudad, Panamá Oeste e interior con tarifas claras.' }, { title: 'Envío gratis en ciudad', text: 'Desde $150 después de descuentos.' }, { title: 'Pago con Yappy', text: 'Simulado en esta demo.' }] },
      ], at, 'Cerámica, lino e iluminación para el hogar. Tienda demo.'),
      page('pg_about', 'sobre-nosotros', 'info', 'Sobre nosotros', [{ type: 'richText', id: 'a1', visible: true, heading: 'Un estudio ficticio', paragraphs: ['Atelier Demo Home demuestra el perfil E-commerce de Cartref Engine con datos sintéticos.'] }], at, 'Conoce Atelier Demo Home.'),
      page('pg_faq', 'preguntas-frecuentes', 'info', 'Preguntas frecuentes', [{ type: 'faq', id: 'f1', visible: true, heading: 'Preguntas frecuentes', items: [{ q: '¿Entregan en el interior?', a: 'Sí, en Chiriquí y Coclé según la zona configurada.' }, { q: '¿Puedo crear una cuenta?', a: 'En esta demo puedes entrar como persona ficticia, sin contraseña real.' }] }], at, 'Dudas frecuentes.'),
      ...legalPages('Atelier Demo Home', 'privacidad@atelier-demo-home.example', at),
    ],
    assets, templates: defaultTemplates(at), notificationLogs: [], orders: [], payments: [],
    customers: [
      { id: 'cus_ana', name: 'Ana Demo Pérez', email: 'ana.demo@example.test', phone: '+507 6000-1111', hasAccount: true, orderIds: [], addresses: [{ id: 'adr_ana1', label: 'Casa', province: 'Panamá', district: 'Panamá', corregimiento: 'Bella Vista', line1: 'Calle Ficticia 12, PH Demo, apto 4B', reference: 'Frente a la farmacia demo' }], preferences: { marketingEmail: false, orderUpdates: true }, notes: '', createdAt: at, updatedAt: at },
      { id: 'cus_luis', name: 'Luis Demo Castillo', email: 'luis.demo@example.test', hasAccount: true, orderIds: [], addresses: [], preferences: { marketingEmail: true, orderUpdates: true }, notes: '', createdAt: at, updatedAt: at },
    ],
    personalization: { rules: DEFAULT_RULES, templates: [] }, designs: [], productionJobs: [], b2bQuotes: [],
    users: staffUsers('atelier-demo-home.example', at), roles: defaultRoles(), audit: [], privacyRequests: [], redirects: [], counters: { order: 0 },
  }
  db.brandDraft = structuredClone(db.config.brand)
  const city = { province: 'Panamá', district: 'Panamá' }
  runHistory(db, baseTime, [
    { daysAgo: 27, lines: [['p_luna-v0', 1], ['p_bowls-v0', 1]], methodId: 'ship_standard', address: city, coupon: 'ATELIER15', outcome: 'success', advance: ['process', 'ship', 'deliver'], customer: { name: 'Ana Demo Pérez', email: 'ana.demo@example.test' }, accountCustomerId: 'cus_ana' },
    { daysAgo: 21, lines: [['p_cushion-v0', 2]], methodId: 'ship_pickup', outcome: 'success', advance: ['process', 'mark_ready', 'complete'], customer: { name: 'Sofía Demo', email: 'sofia.demo@example.test' } },
    { daysAgo: 15, lines: [['p_sculpt-v0', 1]], methodId: 'ship_express', address: city, outcome: 'success', advance: ['process', 'ship'], customer: { name: 'Luis Demo Castillo', email: 'luis.demo@example.test' }, accountCustomerId: 'cus_luis' },
    { daysAgo: 10, lines: [['p_throw-v0', 1]], methodId: 'ship_standard', address: { province: 'Chiriquí', district: 'David' }, outcome: 'success', advance: ['process'], customer: { name: 'Marco Demo', email: 'marco.demo@example.test' } },
    { daysAgo: 7, lines: [['p_bowls-v0', 2]], methodId: 'ship_pickup', outcome: 'rejected', customer: { name: 'Lucía Demo', email: 'lucia.demo@example.test' } },
    { daysAgo: 4, lines: [['p_luna-v1', 1]], methodId: 'ship_standard', address: { province: 'Panamá Oeste', district: 'Arraiján' }, outcome: 'none', cancel: true, customer: { name: 'Pedro Demo', email: 'pedro.demo@example.test' } },
    { daysAgo: 2, lines: [['p_cushion-v3', 1], ['p_luna-v0', 1]], methodId: 'ship_standard', address: city, outcome: 'success', customer: { name: 'Ana Demo Pérez', email: 'ana.demo@example.test' }, accountCustomerId: 'cus_ana' },
    { daysAgo: 0, lines: [['p_trio-v0', 1]], methodId: 'ship_pickup', outcome: 'pending', customer: { name: 'Irene Demo', email: 'irene.demo@example.test' } },
  ])
  return db
}
