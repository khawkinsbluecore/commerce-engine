# Plan: sistema de personalización de productos (Cartref "Studio Lab")

Referencia analizada: https://cubitt.com.pa/pages/art-lab (dic. 2026)
- Técnica: grabado láser permanente (retira pintura, deja el acero plateado).
- 4 formas: nombre, iniciales, frase (máx. 14 caracteres), ícono (12 diseños).
- Precio "producto + grabado", el monto del grabado se muestra en cada producto antes de añadir al carrito.
- Productos con "zona de grabado" y variantes de color (18+).
- Vista previa antes de pagar con aviso "el resultado final puede variar un poco".
- Logo de empresa: solo por volumen y cotización vía WhatsApp.
- Personalizados no admiten devolución estándar.

## 1. Experiencia del comprador
1. Insignia "Personalizable" en tarjetas y ficha; precio "desde $X + personalización".
2. Botón "Personalizar" abre el estudio (pantalla completa en móvil):
   - Visor 3D: girar 360°, zoom, vistas rápidas (frente / atrás / lateral), cambio de color del producto en vivo.
   - Selector de zona (frente, reverso, tapa, asa...) con el área permitida resaltada.
   - Elementos: Texto, Iniciales/monograma, Ícono de galería, Logo propio.
   - Por elemento: fuente (lista cerrada), tamaño, rotación, posición arrastrable dentro de la zona, alineación, color (si la técnica lo permite; láser = tono fijo).
   - Validación en vivo: caracteres máximos, fuera de zona, contraste, palabras no permitidas, resolución del logo.
   - Desglose de precio en vivo (producto + cada zona/elemento + impuesto).
   - Captura de vista previa (imagen) y casilla "acepto que el resultado puede variar y que no aplica devolución".
3. Carrito: la línea muestra miniatura del diseño, resumen y "Editar diseño". Dos diseños distintos del mismo producto = dos líneas.
4. Checkout/confirmación: diseño congelado (snapshot), tiempo de producción añadido a la fecha estimada.
5. Cuenta: ver diseño del pedido, aprobar prueba de arte (logos), "volver a pedir con este diseño".

## 2. Backoffice
- Plantillas de personalización por producto: zonas (nombre, cara del modelo, medidas en mm, área en el UV), técnicas permitidas, tipos de elemento, fuentes, máximo de caracteres, colores.
- Galería de íconos (SVG) y fuentes habilitadas.
- Reglas de precio (ver sección 4) con vista previa de cálculo.
- Cola de producción: pendientes de arte → prueba enviada → aprobada → en producción → lista; hoja de producción imprimible con medidas, posición, fuente y archivo vectorial.
- Revisión de logos: aprobar/rechazar con comentario, solicitar nuevo archivo.
- Cotizaciones B2B por volumen (logo de empresa) con vencimiento.
- Métricas: % de pedidos personalizados, ingreso por personalización, tiempo de producción.

## 3. Modelo de datos (contratos para el backend futuro)
- PersonalizationTemplate { productId, enabled, model3d { url GLB | paramétrico }, zones[], techniques[], fonts[], iconSetId, leadTimeDays, returnable:false }
- Zone { id, name, face, widthMm, heightMm, uvRect, maxElements, allowed: text|initials|icon|logo, maxChars }
- Design { id, productId, variantId, elements[], previewAssetId, priceSnapshot, version }
- Element { type, zoneId, x, y, scale, rotation, text?, font?, iconId?, logoAssetId?, color? }
- CartLine pasa a tener lineId + designId (hoy se identifica solo por variantId).
- OrderLine guarda design congelado + estado de producción + prueba de arte.

## 4. Precio de personalización (propuesta editable, USD, + ITBMS)
| Concepto | Precio sugerido |
|---|---|
| Texto, nombre o iniciales (hasta 14 caracteres, 1 zona) | $5.00 |
| Ícono de la galería (1 zona) | $5.00 |
| Texto + ícono en la misma zona | $7.00 |
| Cada zona adicional | +$4.00 |
| Logo propio (por unidad) | $8.00 |
| Revisión y preparación de arte del logo (una vez por pedido) | $10.00 (gratis desde 12 unidades) |
| Volumen 12–49 u / 50–99 u / 100+ | −15% / −25% / cotización |
| Café: etiqueta personalizada en bolsa (Studio) | $3.00 |
Reglas: precio congelado al cotizar; descuentos de cupón aplican o no según configuración; personalización no reembolsable salvo defecto; tiempo de producción 1–3 días hábiles (configurable).

## 5. Tecnología propuesta
- 3D: Three.js con TresJS (Vue 3) + OrbitControls; diseño dibujado en un canvas 2D que se aplica como textura en el área UV de la zona (o calcomanía proyectada). Captura PNG para miniatura.
- Modelos: GLB por producto (lo ideal, del fabricante) o modelos paramétricos generados en código (vasos, tazas, botellas por perfil de torno; cojines como caja suave) para la demo.
- Alternativa sin WebGL / equipos lentos: maqueta 2D por cara.
- Logos: SVG/PNG/PDF hasta 10 MB, SVG sanitizado, mínimo 300 ppp al tamaño real; en producción se guardan en almacenamiento de archivos del servidor (en la demo actual quedan temporales en el navegador).
- Producción: exportar SVG vectorial por zona en mm para la máquina láser/impresora.

## 6. Fases
1. Fase 1: plantillas y zonas en el panel, precios, estudio 2D (texto, iniciales, íconos), carrito/checkout con líneas personalizadas, cola de producción.
2. Fase 2: visor 3D (girar, zoom, color en vivo, vistas), arrastrar en la zona, captura de vista previa.
3. Fase 3: logo propio con validación y prueba de arte, cotización B2B por volumen.
4. Fase 4 (con backend): almacenamiento real de archivos, render de producción en servidor, archivos para máquina.

## 7. Riesgos y decisiones
- Calidad del 3D depende de los modelos; sin GLB reales se usan formas paramétricas.
- Peso: el visor 3D se carga solo al abrir "Personalizar".
- Legal: el comprador declara tener derechos sobre el logo; personalizados sin devolución (alinear con Ley 45 de protección al consumidor).
- La línea de carrito debe migrar a lineId sin romper carritos guardados.
