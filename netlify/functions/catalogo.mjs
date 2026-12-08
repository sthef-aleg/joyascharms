// Catálogo automático de Sthefy Joyas para Meta (Facebook / Instagram / WhatsApp) y TikTok.
// Lee los productos en vivo de Firestore (colección pública "products") y devuelve un CSV.
//   https://joyascharms.online/catalogo/meta.csv
//   https://joyascharms.online/catalogo/tiktok.csv
// Meta y TikTok descargan estos archivos solos cada día (feed programado).

const PROJECT_ID = 'sthefyjoyasprod';
// Clave web pública de Firebase (la misma que usa la tienda en firebase-config.js).
const API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyDnhRNcnIb0DTg-U5Tj_TZ7SfJ8lFye8Y8';
const SITE = 'https://joyascharms.online';
const BRAND = 'Sthefy Joyas';
const CURRENCY = 'PYG';

const CATEGORY_LABELS = {
  anillos: 'Anillos', collares: 'Collares y cadenas', aros: 'Aros y argollas',
  pulseras: 'Pulseras y esclavas', pulseras_italianos: 'Pulseras Italian Charms',
  tobilleras: 'Tobilleras', dijes: 'Dijes y medallas', charms_italianos: 'Charms',
  sets: 'Sets y conjuntos', relojes: 'Relojes', accesorios: 'Accesorios'
};

// Google product category (lo usan Meta y TikTok para clasificar).
const GOOGLE_CATEGORY = {
  anillos: '200', collares: '196', aros: '194', pulseras: '191', pulseras_italianos: '191',
  tobilleras: '189', dijes: '192', charms_italianos: '192', sets: '6463', relojes: '201',
  accesorios: '188'
};

const MATERIAL_LABELS = {
  acero_quirurgico_316l: 'Acero quirúrgico 316L', acero_dorado_pvd: 'Acero dorado PVD',
  acero_rose_gold: 'Acero rose gold', bijouterie_fina: 'Bijouterie fina',
  cristal_strass: 'Cristal strass', perlas_fantasia: 'Perlas fantasía'
};

function decode(value) {
  if (!value || typeof value !== 'object') return undefined;
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('booleanValue' in value) return value.booleanValue;
  if ('nullValue' in value) return null;
  if ('timestampValue' in value) return value.timestampValue;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decode);
  if ('mapValue' in value) {
    const out = {};
    for (const [key, inner] of Object.entries(value.mapValue.fields || {})) out[key] = decode(inner);
    return out;
  }
  return undefined;
}

async function fetchProducts() {
  const products = [];
  let pageToken = '';
  for (let page = 0; page < 50; page++) {
    const url = new URL(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/products`);
    url.searchParams.set('pageSize', '300');
    url.searchParams.set('key', API_KEY);
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Firestore respondió ${response.status}`);
    const data = await response.json();
    for (const doc of data.documents || []) {
      const fields = {};
      for (const [key, value] of Object.entries(doc.fields || {})) fields[key] = decode(value);
      if (!fields.id) fields.id = doc.name.split('/').pop();
      products.push(fields);
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return products;
}

const cleanText = (text, max) => String(text || '').replace(/\s+/g, ' ').trim().slice(0, max);
const csvCell = value => {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const validImages = list => (Array.isArray(list) ? list : []).filter(url => typeof url === 'string' && /^https:\/\//.test(url));

function productImages(product) {
  return [...new Set([...validImages(product.imageUrls), ...validImages([product.imageUrl])])];
}

// Si el nombre o la descripción contradicen el material cargado (acero 304, chapado,
// aleación…), el catálogo no afirma 316L ni promete "hipoalergénico" o "resistente al agua".
const CONTRADICE_MATERIAL = /\b304\b|\b18 ?k\b|chapad|enchapad|ba[ñn]o|recubrimiento|aleaci|titanio|lat[oó]n|bronce|zamak|cobre/i;

function materialInfo(product) {
  const text = `${product.name || ''} ${product.description || ''}`;
  const contradice = CONTRADICE_MATERIAL.test(text);
  let label = MATERIAL_LABELS[product.material] || '';
  if (/aleaci/i.test(text)) label = 'Aleación metálica';
  else if (contradice && product.material === 'acero_quirurgico_316l') {
    if (/chapad|enchapad|ba[ñn]o|recubrimiento|\b18 ?k\b/i.test(text)) label = 'Acero inoxidable con baño dorado';
    else label = 'Acero inoxidable';
  }
  // Piezas doradas cargadas como 316L plateado: se describen como acero dorado, sin prometer agua.
  const dorada = /dorad|\boro\b|gold/i.test(text);
  if (!contradice && dorada && product.material === 'acero_quirurgico_316l') label = 'Acero inoxidable dorado';
  const fiable = !contradice && ['acero_quirurgico_316l', 'acero_dorado_pvd'].includes(product.material);
  return {
    label,
    hipoalergenico: fiable && product.hypoallergenic === true,
    resistenteAgua: fiable && !dorada && product.material === 'acero_quirurgico_316l' && product.waterproof === true
  };
}

// "18K" solo, sin "baño"/"chapado", se lee como oro macizo: se aclara que es baño.
function title(name) {
  const text = cleanText(name, 150);
  if (/\b18 ?k\b/i.test(text) && !/ba[ñn]o|chapad|enchapad/i.test(text)) {
    return cleanText(text.replace(/\b18 ?k\b/i, 'baño 18K'), 150);
  }
  return text;
}

function description(product) {
  const own = cleanText(product.description, 4000);
  if (own) return own;
  const info = materialInfo(product);
  const parts = [
    `${title(product.name)}.`,
    info.label ? `${info.label}.` : '',
    info.hipoalergenico ? 'Hipoalergénico.' : '',
    info.resistenteAgua ? 'Resistente al agua.' : '',
    'Envíos a todo Paraguay. Pedidos por WhatsApp.'
  ];
  return parts.filter(Boolean).join(' ');
}

// Una fila por producto, o una por color si el producto tiene colores.
function buildRows(products) {
  const rows = [];
  // Si dos productos comparten SKU, se usa el ID interno para que cada fila sea única.
  const skuCount = new Map();
  products.forEach(p => p.sku && skuCount.set(p.sku, (skuCount.get(p.sku) || 0) + 1));
  for (const product of products) {
    const baseId = String(product.sku && skuCount.get(product.sku) === 1 ? product.sku : product.id);
    const baseImages = productImages(product);
    const variants = Array.isArray(product.colorVariants) ? product.colorVariants.filter(v => v && v.id) : [];
    const common = {
      title: title(product.name),
      description: description(product),
      condition: 'new',
      brand: BRAND,
      google_product_category: GOOGLE_CATEGORY[product.category] || '188',
      product_type: CATEGORY_LABELS[product.category] || 'Joyas',
      material: materialInfo(product).label
    };
    if (!common.title) continue;

    if (variants.length) {
      for (const variant of variants) {
        const images = [...validImages(variant.photos), ...baseImages];
        const price = Number(variant.sellingPrice ?? product.sellingPrice) || 0;
        if (!images.length || price <= 0) continue;
        rows.push({
          ...common,
          id: `${baseId}-${variant.id}`.slice(0, 100),
          item_group_id: baseId.slice(0, 100),
          title: title(`${product.name} - ${variant.color || ''}`),
          color: cleanText(variant.color, 100),
          availability: Number(variant.stock) > 0 ? 'in stock' : 'out of stock',
          quantity: Math.max(0, Number(variant.stock) || 0),
          price: `${Math.round(price)} ${CURRENCY}`,
          link: `${SITE}/?foto=${encodeURIComponent(product.id)}&color=${encodeURIComponent(variant.id)}`,
          image_link: images[0],
          additional_image_link: images.slice(1, 10).join(',')
        });
      }
      continue;
    }

    const price = Number(product.sellingPrice) || 0;
    if (!baseImages.length || price <= 0) continue;
    rows.push({
      ...common,
      id: baseId.slice(0, 100),
      item_group_id: '',
      color: '',
      availability: Number(product.stock) > 0 ? 'in stock' : 'out of stock',
      quantity: Math.max(0, Number(product.stock) || 0),
      price: `${Math.round(price)} ${CURRENCY}`,
      link: `${SITE}/?pieza=${encodeURIComponent(product.id)}`,
      image_link: baseImages[0],
      additional_image_link: baseImages.slice(1, 10).join(',')
    });
  }
  return rows;
}

const META_COLUMNS = [
  ['id', 'id'], ['item_group_id', 'item_group_id'], ['title', 'title'], ['description', 'description'],
  ['availability', 'availability'], ['quantity_to_sell_on_facebook', 'quantity'], ['condition', 'condition'],
  ['price', 'price'], ['link', 'link'], ['image_link', 'image_link'],
  ['additional_image_link', 'additional_image_link'], ['brand', 'brand'], ['color', 'color'],
  ['material', 'material'], ['google_product_category', 'google_product_category'],
  ['product_type', 'product_type']
];

const TIKTOK_COLUMNS = [
  ['sku_id', 'id'], ['item_group_id', 'item_group_id'], ['title', 'title'], ['description', 'description'],
  ['availability', 'availability'], ['condition', 'condition'], ['price', 'price'], ['link', 'link'],
  ['image_link', 'image_link'], ['additional_image_link', 'additional_image_link'], ['brand', 'brand'],
  ['color', 'color'], ['material', 'material'], ['google_product_category', 'google_product_category'],
  ['product_type', 'product_type']
];

export function toCsv(rows, columns) {
  const header = columns.map(([name]) => name).join(',');
  const lines = rows.map(row => columns.map(([, key]) => csvCell(row[key])).join(','));
  return [header, ...lines].join('\n') + '\n';
}

export { fetchProducts, buildRows, META_COLUMNS, TIKTOK_COLUMNS };

export default async (request) => {
  const format = new URL(request.url).pathname.includes('tiktok') ? 'tiktok' : 'meta';
  try {
    const rows = buildRows(await fetchProducts());
    const csv = toCsv(rows, format === 'tiktok' ? TIKTOK_COLUMNS : META_COLUMNS);
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'public, max-age=900',
        'X-Robots-Tag': 'noindex'
      }
    });
  } catch (error) {
    console.error('Error generando el catálogo', error);
    return new Response('No se pudo generar el catálogo', { status: 502 });
  }
};

export const config = {
  path: ['/catalogo/meta.csv', '/catalogo/tiktok.csv']
};
