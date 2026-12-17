// Píxeles de Meta (Facebook/Instagram) y TikTok para Sthefy Joyas.
// Para activarlos, pegá los ID entre las comillas. Si quedan vacíos, no se carga nada.
window.TRACKING_CONFIG = {
  metaPixelId: '1604149171516966',// Ej: '123456789012345' (Administrador de eventos de Meta)
  tiktokPixelId: 'DCBEHHBC77U0JHC47120',// Ej: 'C4AB12CD34EF56GH78IJ' (TikTok Ads Manager → Eventos web)
  ga4Id: 'G-JMYF81YVSF'// Google Analytics 4, flujo web joyascharms.online
};

(function () {
  var cfg = window.TRACKING_CONFIG || {};
  var metaId = String(cfg.metaPixelId || '').trim();
  var tiktokId = String(cfg.tiktokPixelId || '').trim();
  var ga4Id = String(cfg.ga4Id || '').trim();

  // Google Analytics 4: visitas, origen del tráfico y clics en WhatsApp.
  if (/^G-[A-Z0-9]{6,14}$/.test(ga4Id)) {
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + ga4Id;
    document.head.appendChild(ga);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
  }
  // Nombres de evento de Meta/TikTok → nombres recomendados de GA4.
  var GA4_EVENTS = { Contact: 'generate_lead', InitiateCheckout: 'begin_checkout', AddToCart: 'add_to_cart', ViewContent: 'view_item', Search: 'search' };

  if (/^\d{10,20}$/.test(metaId)) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', metaId);
    window.fbq('track', 'PageView');
  }

  if (/^[A-Z0-9]{10,30}$/i.test(tiktokId)) {
    !function (w, d, t) {
      w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=d.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=d.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
      ttq.load(tiktokId);
      ttq.page();
    }(window, document, 'ttq');
  }

  // Envía el mismo evento a los dos píxeles. items: [{id, name, price, quantity}]
  window.trackStoreEvent = function (eventName, items, value) {
    try {
      var list = Array.isArray(items) ? items : [];
      var total = typeof value === 'number' ? value
        : list.reduce(function (sum, it) { return sum + (Number(it.price) || 0) * (Number(it.quantity) || 1); }, 0);
      if (window.fbq && metaId) {
        var metaParams = { currency: 'PYG', value: total };
        if (list.length) {
          metaParams.content_ids = list.map(function (it) { return String(it.id); });
          metaParams.content_type = 'product';
          metaParams.contents = list.map(function (it) { return { id: String(it.id), quantity: Number(it.quantity) || 1 }; });
          if (list.length === 1) metaParams.content_name = list[0].name;
        }
        window.fbq('track', eventName, metaParams);
      }
      if (window.ttq && tiktokId) {
        var ttParams = { currency: 'PYG', value: total };
        if (list.length) {
          ttParams.content_type = 'product';
          ttParams.contents = list.map(function (it) {
            return { content_id: String(it.id), content_name: it.name, quantity: Number(it.quantity) || 1, price: Number(it.price) || 0 };
          });
        }
        window.ttq.track(eventName, ttParams);
      }
      if (window.gtag && ga4Id) {
        var gaParams = { currency: 'PYG', value: total };
        if (eventName === 'Contact') gaParams.method = 'whatsapp';
        if (list.length) {
          gaParams.items = list.map(function (it) {
            return { item_id: String(it.id), item_name: it.name, price: Number(it.price) || 0, quantity: Number(it.quantity) || 1 };
          });
        }
        window.gtag('event', GA4_EVENTS[eventName] || String(eventName).toLowerCase(), gaParams);
      }
    } catch (err) {
      console.warn('No se pudo registrar el evento', eventName, err);
    }
  };
})();
