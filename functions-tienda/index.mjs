// Cloud Function que sirve el catálogo automático en Firebase Hosting:
//   https://joyascharms.online/catalogo/meta.csv
//   https://joyascharms.online/catalogo/tiktok.csv
// firebase.json redirige esas dos direcciones a esta función.
import { onRequest } from 'firebase-functions/v2/https';
import { generarCatalogo } from './catalogo.mjs';

export const catalogoTienda = onRequest(
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 60, maxInstances: 2 },
  async (req, res) => {
    const format = req.path.includes('tiktok') ? 'tiktok' : 'meta';
    try {
      const csv = await generarCatalogo(format);
      res.set('Content-Type', 'text/csv; charset=utf-8');
      // Firebase Hosting guarda la respuesta 15 minutos, así Meta y TikTok no disparan la función cada vez.
      res.set('Cache-Control', 'public, max-age=900, s-maxage=900');
      res.set('X-Robots-Tag', 'noindex');
      res.status(200).send(csv);
    } catch (error) {
      console.error('Error generando el catálogo', error);
      res.status(502).send('No se pudo generar el catálogo');
    }
  }
);
