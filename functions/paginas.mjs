// Páginas por categoría para Google (joyascharms.online/collares, /aros, ...).
// Se generan en vivo desde Firestore con el mismo lector que el catálogo de Meta/TikTok.
// Regla de marca: el material se nombra solo como "acero" / "acero dorado".
import { fetchProducts } from './catalogo.mjs';
import { cleanName, THIRD_PARTY } from './marca.mjs';

const SITE = 'https://joyascharms.online';
const WHATSAPP = '595973779707';

export const CATEGORIES = {
  collares: {
    path: '/collares', name: 'Collares y cadenas',
    title: 'Collares y cadenas de acero en Paraguay | Sthefy Joyas',
    description: 'Collares y cadenas de acero y acero dorado en Paraguay. Mirá precios y stock en vivo y pedí por WhatsApp con envío a todo el país.',
    intro: 'Collares y cadenas de acero y acero dorado para todos los días o para regalar. Elegí tu modelo, consultá el stock en vivo y hacé tu pedido por WhatsApp.'
  },
  aros: {
    path: '/aros', name: 'Aros y argollas',
    title: 'Aros y argollas de acero en Paraguay | Sthefy Joyas',
    description: 'Aros y argollas de acero y acero dorado en Paraguay. Precios y stock en vivo, pedidos por WhatsApp y envíos a todo el país.',
    intro: 'Aros, argollas y pendientes de acero y acero dorado, desde modelos mini hasta diseños llamativos. Precios y stock actualizados en vivo.'
  },
  charms_italianos: {
    path: '/charms-italianos', name: 'Charms italianos',
    title: 'Charms italianos en Paraguay | Sthefy Joyas',
    description: 'Charms estilo italiano para armar tu pulsera Italian Charms en Paraguay. Más de 100 modelos con stock en vivo y pedidos por WhatsApp.',
    intro: 'Charms estilo italiano para armar o completar tu pulsera Italian Charms. Combiná iniciales, colores y motivos a tu gusto y pedí por WhatsApp.'
  },
  pulseras_italianos: {
    path: '/pulseras-italian-charms', name: 'Pulseras Italian Charms',
    title: 'Pulseras Italian Charms en Paraguay | Sthefy Joyas',
    description: 'Pulseras Italian Charms en Paraguay para personalizar con tus charms favoritos. Stock en vivo, pedidos por WhatsApp y envíos a todo el país.',
    intro: 'Pulseras Italian Charms listas para personalizar con los charms que elijas. Armá la tuya o regalala a alguien especial.'
  },
  pulseras: {
    path: '/pulseras', name: 'Pulseras y esclavas',
    title: 'Pulseras y esclavas de acero en Paraguay | Sthefy Joyas',
    description: 'Pulseras y esclavas de acero y acero dorado en Paraguay. Precios y stock en vivo, pedidos por WhatsApp y envíos a todo el país.',
    intro: 'Pulseras y esclavas de acero y acero dorado para usar solas o combinadas. Consultá precios y stock en vivo.'
  },
  anillos: {
    path: '/anillos', name: 'Anillos',
    title: 'Anillos de acero en Paraguay | Sthefy Joyas',
    description: 'Anillos de acero y acero dorado en Paraguay. Mirá modelos, precios y stock en vivo y pedí por WhatsApp con envío a todo el país.',
    intro: 'Anillos de acero y acero dorado, finos o con más presencia. Elegí tu favorito y consultá tu talle por WhatsApp.'
  },
  sets: {
    path: '/sets-de-joyas', name: 'Sets y conjuntos',
    title: 'Sets y conjuntos de joyas en Paraguay | Sthefy Joyas',
    description: 'Sets y conjuntos de joyas de acero en Paraguay, ideales para regalar. Precios y stock en vivo y pedidos por WhatsApp.',
    intro: 'Sets y conjuntos de joyas listos para regalar o para combinar tu look. Precios y stock en vivo.'
  },
  relojes: {
    path: '/relojes', name: 'Relojes',
    title: 'Relojes en Paraguay | Sthefy Joyas',
    description: 'Relojes en Paraguay con precios y stock en vivo. Pedí por WhatsApp y recibí en todo el país.',
    intro: 'Relojes para el día a día o para regalar. Consultá precios y stock en vivo y pedí por WhatsApp.'
  }
};

export const PATHS = Object.fromEntries(Object.entries(CATEGORIES).map(([key, c]) => [c.path, key]));

const esc = text => String(text ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const validImages = list => (Array.isArray(list) ? list : []).filter(url => typeof url === 'string' && /^https:\/\//.test(url));
const money = n => '₲ ' + Math.round(n).toLocaleString('es-PY');

function toCard(product) {
  const variants = Array.isArray(product.colorVariants) ? product.colorVariants.filter(v => v && v.id) : [];
  const images = [...validImages(product.imageUrls), ...validImages([product.imageUrl]), ...variants.flatMap(v => validImages(v.photos))];
  const prices = [Number(product.sellingPrice), ...variants.map(v => Number(v.sellingPrice))].filter(n => n > 0);
  // Precio anterior del mismo ítem que da el precio mostrado; solo si es un descuento real.
  const price = Math.min(...prices);
  const before = Math.max(0, ...[product, ...variants]
    .filter(item => Number(item.sellingPrice) === price).map(item => Number(item.previousPrice) || 0));
  const stock = variants.length ? variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0) : Number(product.stock) || 0;
  const name = cleanName(product.name);
  if (!name || THIRD_PARTY.test(name) || !images.length || !prices.length || stock <= 0) return null;
  return {
    id: product.id, name, image: images[0], price, before: before > price ? before : 0,
    url: `${SITE}/?pieza=${encodeURIComponent(product.id)}`
  };
}

export async function renderCategory(key) {
  const cat = CATEGORIES[key];
  const products = (await fetchProducts()).filter(p => p.category === key).map(toCard).filter(Boolean)
    .sort((a, b) => a.price - b.price);
  const pageUrl = SITE + cat.path;
  const minPrice = products.length ? money(products[0].price) : '';

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Sthefy Joyas', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: cat.name, item: pageUrl }
      ]
    },
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: cat.name, url: pageUrl,
      description: cat.description, inLanguage: 'es-PY',
      mainEntity: {
        '@type': 'ItemList', numberOfItems: products.length,
        itemListElement: products.slice(0, 60).map((p, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': 'Product', name: p.name, image: p.image, url: p.url, brand: { '@type': 'Brand', name: 'Sthefy Joyas' },
            offers: { '@type': 'Offer', price: Math.round(p.price), priceCurrency: 'PYG', availability: 'https://schema.org/InStock', url: p.url }
          }
        }))
      }
    }
  ];

  const nav = Object.entries(CATEGORIES).map(([k, c]) =>
    `<a href="${c.path}"${k === key ? ' aria-current="page"' : ''}>${esc(c.name)}</a>`).join('');

  const cards = products.map(p => `
      <li class="card">
        <a href="${esc(p.url)}">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" width="400" height="400">
          <h2>${esc(p.name)}</h2>
          <p class="price">${p.before ? `<s><span class="sr">Precio anterior: </span>${money(p.before)}</s> ` : ''}${money(p.price)}${p.before ? ` <b>-${Math.round((1 - p.price / p.before) * 100)}%</b>` : ''}</p>
          <span class="btn">Ver y pedir</span>
        </a>
      </li>`).join('');

  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola, vengo de la página de ${cat.name} en joyascharms.online`)}`;

  return `<!DOCTYPE html>
<html lang="es-PY">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(cat.title)}</title>
  <meta name="description" content="${esc(cat.description)}">
  <link rel="canonical" href="${pageUrl}">
  <meta name="robots" content="index,follow">
  <link rel="icon" type="image/png" href="/assets/sthefy-joyas-logo.png">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_PY">
  <meta property="og:site_name" content="Sthefy Joyas">
  <meta property="og:title" content="${esc(cat.title)}">
  <meta property="og:description" content="${esc(cat.description)}">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:image" content="${esc(products[0]?.image || SITE + '/assets/sthefy-joyas-logo.png')}">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
  <style>
    *{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#f5f7f1;color:#2d3d27}
    a{color:inherit}header{background:#3b4d33;color:#f5f5f4;padding:14px 16px}
    .wrap{max-width:1200px;margin:0 auto;padding:0 16px}header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0}
    .brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-family:Georgia,serif;font-weight:700;font-size:20px;color:#fef3c7}
    .brand img{width:38px;height:38px;border-radius:50%}.top-wa{background:#059669;color:#fff;text-decoration:none;padding:8px 14px;border-radius:999px;font-weight:700;font-size:14px}
    .crumbs{font-size:13px;margin:18px 0 6px;color:#57534e}.crumbs a{text-decoration:none}
    h1{font-family:Georgia,serif;font-size:clamp(26px,4vw,40px);margin:4px 0 10px}.intro{max-width:760px;line-height:1.6;color:#44403c;margin:0 0 6px}
    .meta{font-size:14px;color:#57534e;margin:0 0 18px}
    nav.cats{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}nav.cats a{text-decoration:none;border:1px solid #d6d3d1;background:#fff;padding:7px 12px;border-radius:999px;font-size:14px}
    nav.cats a[aria-current]{background:#3b4d33;color:#fef3c7;border-color:#3b4d33}
    ul.grid{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}
    .card a{display:flex;flex-direction:column;height:100%;background:#fff;border:1px solid #e7e5e4;border-radius:16px;overflow:hidden;text-decoration:none}
    .card img{width:100%;aspect-ratio:1;object-fit:cover;background:#f5f5f4}.card h2{font-size:14px;font-weight:600;margin:10px 12px 4px;line-height:1.35;flex:1}
    .price{margin:0 12px 8px;font-weight:700}.price s{font-weight:400;font-size:13px;color:#57534e}.price b{font-size:12px;background:#be123c;color:#fff;border-radius:6px;padding:1px 6px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.btn{margin:0 12px 12px;text-align:center;background:#3b4d33;color:#fff;border-radius:10px;padding:8px;font-size:13px;font-weight:700}
    .cta{text-align:center;padding:40px 16px;margin-top:32px;border-top:1px solid #e7e5e4}.cta a{display:inline-block;background:#059669;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:12px}
    footer{background:#26331f;color:#a8a29e;font-size:13px;padding:24px 16px;text-align:center}footer a{color:#fde68a}
  </style>
  <script src="/pixels.js"></script>
</head>
<body>
  <header><div class="wrap">
    <a class="brand" href="/"><img src="/assets/sthefy-joyas-logo.png" alt="Sthefy Joyas">Sthefy Joyas</a>
    <a class="top-wa" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
  </div></header>
  <main class="wrap">
    <p class="crumbs"><a href="/">Inicio</a> › ${esc(cat.name)}</p>
    <h1>${esc(cat.name)} en Paraguay</h1>
    <p class="intro">${esc(cat.intro)}</p>
    <p class="meta">${products.length} modelos disponibles${minPrice ? ` · desde ${minPrice}` : ''} · Envíos a todo Paraguay</p>
    <nav class="cats" aria-label="Categorías">${nav}</nav>
    <ul class="grid">${cards}
    </ul>
    <section class="cta">
      <h2>¿Te gustó alguna?</h2>
      <p>Escribinos y te ayudamos con tu pedido, precios y envíos.</p>
      <a href="${esc(wa)}" target="_blank" rel="noopener noreferrer">Escribinos al 0973 779 707</a>
    </section>
  </main>
  <footer>Sthefy Joyas · Asunción, Paraguay · <a href="/">Ver todo el catálogo</a></footer>
<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me"]');if(a&&window.trackStoreEvent)window.trackStoreEvent('Contact',[]);},true);</script>
</body>
</html>`;
}
