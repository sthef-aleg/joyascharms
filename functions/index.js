// Catálogo automático para Meta y TikTok, servido por Firebase Hosting en
//   https://joyascharms.online/catalogo/meta.csv
//   https://joyascharms.online/catalogo/tiktok.csv
// La lógica está en catalogo.mjs (la misma que usaba Netlify).
import { onRequest } from 'firebase-functions/v2/https';
import { fetchProducts, buildRows, toCsv, META_COLUMNS, TIKTOK_COLUMNS } from './catalogo.mjs';

export const catalogo = onRequest(
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 60, maxInstances: 2 },
  async (req, res) => {
    const isTiktok = req.path.includes('tiktok');
    try {
      const rows = buildRows(await fetchProducts());
      const csv = toCsv(rows, isTiktok ? TIKTOK_COLUMNS : META_COLUMNS);
      res.set({
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'public, max-age=900, s-maxage=900',
        'X-Robots-Tag': 'noindex'
      });
      res.status(200).send(csv);
    } catch (error) {
      console.error('Error generando el catálogo', error);
      res.status(502).send('No se pudo generar el catálogo');
    }
  }
);

// Páginas por categoría para Google: /collares, /aros, /charms-italianos, ...
import { PATHS, renderCategory } from './paginas.mjs';

export const categorias = onRequest(
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 60, maxInstances: 3 },
  async (req, res) => {
    const key = PATHS[req.path.replace(/\/+$/, '') || '/'];
    if (!key) { res.status(404).send('No encontrado'); return; }
    try {
      const html = await renderCategory(key);
      res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=1800' });
      res.status(200).send(html);
    } catch (error) {
      console.error('Error generando la categoría', key, error);
      res.status(502).send('No se pudo cargar la categoría. Probá de nuevo en un momento.');
    }
  }
);
