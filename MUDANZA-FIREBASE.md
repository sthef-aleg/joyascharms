# Mudanza de joyascharms.online de Netlify a Firebase Hosting

La tienda pasa a Firebase Hosting, en el mismo proyecto `sthefyjoyasprod` que ya usa el sistema, como un **segundo sitio** llamado `joyascharms`. El dominio sigue siendo **joyascharms.online**. Publicar cambios en Firebase no gasta créditos.

La web actual en Netlify sigue funcionando hasta el paso 7, cuando se cambia el dominio.

## Qué cambia en el repositorio (rama `mudanza-firebase`)

- `firebase.json`: configuración del sitio `tienda`, las mismas cabeceras de seguridad que `_headers` y las direcciones del catálogo. Ya **no** publica reglas de Firestore desde este repositorio: esas reglas viven en SistemaJoyas, y publicarlas desde acá habría reemplazado las del sistema.
- `.firebaserc`: proyecto `sthefyjoyasprod` y sitio `joyascharms`.
- `functions-tienda/`: el catálogo automático para Meta y TikTok como Cloud Function (`catalogoTienda`), con la misma lógica que la de Netlify. Las direcciones no cambian: `/catalogo/meta.csv` y `/catalogo/tiktok.csv`.
- `.github/workflows/firebase-hosting.yml`: publica la web en Firebase cada vez que subís un cambio a `main`.
- `netlify/` y `_headers` quedan hasta terminar la mudanza (paso 9).

## Parte A: preparar el sitio nuevo (la web actual no se toca)

1. **Crear el sitio.** En la consola de Firebase, en el proyecto sthefyjoyasprod, entrá a Hosting y elegí "Agregar otro sitio". Usá el ID `joyascharms`. Si ese ID está ocupado, elegí otro y cambiá `joyascharms` por el tuyo en `.firebaserc`.

2. **Publicar el catálogo y la web.** En una terminal con Firebase CLI y la sesión iniciada (`firebase login`), dentro del repositorio en la rama `mudanza-firebase`:

   ```
   cd functions-tienda && npm install && cd ..
   firebase deploy --only functions:tienda
   firebase deploy --only hosting:tienda
   ```

   El catálogo va primero porque la web lo necesita. `functions:tienda` publica solo el catálogo y no toca las funciones del sistema (completeSale y las demás).

3. **Probar.** Abrí `https://joyascharms-tienda.web.app` y `https://joyascharms-tienda.web.app/catalogo/meta.csv`. Si las joyas no cargan o el inicio de sesión falla ahí, es porque esa dirección de prueba no está autorizada en Firebase. En el dominio real va a funcionar. Para probarlo también acá, agregá `joyascharms-tienda.web.app` en Authentication > Configuración > Dominios autorizados.

4. **Publicación automática desde GitHub.** En la terminal:

   ```
   firebase init hosting:github
   ```

   Elegí el repositorio `sthef-aleg/joyascharms`. Esto crea el secreto `FIREBASE_SERVICE_ACCOUNT_STHEFYJOYASPROD` en GitHub. Si te pregunta por un script de compilación, respondé que no. Si crea archivos nuevos en `.github/workflows/`, podés borrarlos: `firebase-hosting.yml` ya hace ese trabajo.

5. **Unir la rama.** Uní `mudanza-firebase` con `main`. Desde ahí cada cambio se publica en Firebase.

## Parte B: pasar el dominio sin cortar la web

6. **Agregar el dominio en Firebase.** En Hosting, sitio `joyascharms`, elegí "Agregar dominio personalizado" y escribí `joyascharms.online`. Después agregá `www.joyascharms.online` con redirección a `joyascharms.online`. Si Firebase ofrece una configuración avanzada para dominios que ya están en uso, elegila: te deja preparar el certificado antes de mover la web.

7. **Cambiar los registros DNS.** El dominio se maneja desde Namecheap. Ahí entrá a Domain List, después Manage en joyascharms.online, y mirá "Nameservers":
   - Si dice **Namecheap BasicDNS**, los registros se cambian en la pestaña **Advanced DNS** de Namecheap.
   - Si muestra servidores de Netlify (por ejemplo, terminados en `nsone.net`), los registros se cambian en Netlify, en Domains. Netlify no cobra créditos por el DNS.

   Orden para no cortar la web:
   1. Primero agregá solo los registros **TXT** que muestra Firebase y esperá a que diga que el dominio está verificado y el certificado listo.
   2. Después reemplazá el registro del dominio principal (`@`), que hoy apunta a Netlify (un A, ALIAS o ANAME), por el registro **A** que te da Firebase. Hacé lo mismo con `www` si Firebase lo pide.
   3. No borres otros registros, como los de correo (MX) o verificaciones de Meta y Google.

   El cambio tarda entre unos minutos y algunas horas.

8. **Revisar.** Cuando Firebase muestre el dominio como "Conectado", revisá joyascharms.online, el carrito, el armador de pulseras, el inicio de sesión y `https://joyascharms.online/catalogo/meta.csv`. Meta y TikTok siguen usando las mismas direcciones del catálogo y de los píxeles, así que ahí no hay que cambiar nada.

## Parte C: cerrar Netlify

9. Con la web andando en Firebase, en Netlify quitá el dominio del sitio y detené las publicaciones automáticas (Site configuration > Build & deploy > Stop builds), o borrá el sitio. Después se pueden borrar `netlify/` y `_headers` del repositorio.

## Costos

- Publicar cambios: gratis y sin límite.
- Hosting: 10 GB de almacenamiento y 360 MB de tráfico por día sin costo. La tienda ocupa unos 47 MB. Si un día pasa los 360 MB, el exceso cuesta US$0,15 por GB.
- Catálogo: Meta y TikTok lo leen pocas veces por día, muy por debajo de lo que Cloud Functions da sin costo.
