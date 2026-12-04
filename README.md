# sizatek.com · sitio estático

Carpeta `site/` = raíz web (`public_html`) de sizatek.com. Se publica automáticamente en HostPapa
(cPanel Git Version Control + cron cada 5 min con rsync). No se sincronizan: `.well-known`, `cgi-bin`,
`nidix`, `wordpress`, `_wp-anterior`, `geofeed.csv`, `geoFeed.json.txt`, ni `wp-content/uploads/2024|2025`.

Regla editorial: ningún texto nuevo que no exista en el sitio original, flyers o formatos IFT (Profeco).

Regla de caché: el servidor manda `max-age` de **7 días** para CSS y JS. Cada vez que cambies un archivo
de `site/assets/` (`.css` o `.js`), **sube su `?v=N` en todas las páginas que lo cargan**. Si no, quien ya
visitó el sitio sigue viendo la versión vieja una semana (pasó el 4-oct-2026: `site.css` cambió cuatro veces
con `?v=15` y en Safari la portada del Duo salía sin estilos).

## Contratar en línea (`/contratar/`, nov-2026)

Pre-registro de contrato: localidad, casa o negocio, cuestionario, paquete sugerido, datos, documentos y
ubicación opcional en mapa (satélite). Lo pinta `assets/contratar.js` (+ `contratar.css`) y lo **manda a la app
de Sizatek** (`data-api` del `#wiz`: `https://app.sizatek.online/api/sitio/preregistro`), que guarda el folio y
lo pasa a MikroWisp como pre-registro. Aquí no se guarda nada (el sitio no corre PHP).

- **La tabla de planes, localidades y costos de instalación vive en dos lados:** `assets/contratar.js` y
  `backend/src/services/preregistroWebReglas.js` del repo `modem-provisioning-app`. Si cambia un precio, un
  folio IFT o una localidad (p. ej. Janos: $900 y solo 120/200 megas), se cambia en los dos. La app vuelve a
  revisar todo y no le cree al navegador.
- **Primero se despliega la app y luego se publica el sitio**: sin la ruta en la app, el formulario no tiene a
  dónde mandar.
- El mapa es Leaflet servido desde `assets/vendor/leaflet/` (el mismo de la app). Imágenes satelitales de Esri;
  con una llave de ArcGIS se pone su dirección en `data-satelite` del `#wiz`.
- Ver `docs/claude/preregistro-web.md` en `modem-provisioning-app`.

## Documentos legales (razón social SIZATEK SPECTRUM, S.A. DE C.V., dic-2026)

- **`site/legales/documentos/`**: los PDF propios de Sizatek (términos y condiciones, gestión de tráfico,
  especificaciones, lineamientos de información transparente, características residenciales y comerciales,
  código de prácticas comerciales, colaboración en seguridad y justicia, índice de tarifas). Se publican desde
  git y el pie de todas las páginas apunta aquí. El 4-dic-2026 se corrigió en ellos «S.A.S.» → «S.A.» sin
  rehacerlos: mismo texto, mismas páginas, misma letra (se quitó la «S.» y se recorrió el resto del renglón).
- **Las ligas viejas** (`wp-content/uploads/2024/07|10/...`, más las copias aún más viejas, sin liga, de términos y
  de lineamientos) mandan aquí con un 301 del `.htaccess`, exista o no el PDF viejo en el servidor. Igual el aviso
  de 2024. **OJO:** van con `RedirectMatch`, no con `RewriteRule`. Dentro de `wp-content/uploads/` el servidor de
  HostPapa no corre ninguna `RewriteRule` del `.htaccess` principal (ni la de https/www). Ahí no hay `.htaccess`:
  viene de su configuración. El resto del `.htaccess` sí aplica, y `RedirectMatch` también. Se comprobó en un
  Apache local (dic-2026): con `RewriteRule` salía lo mismo que en el servidor (404 en los PDF borrados, 200 en
  las copias viejas). Toda redirección nueva dentro de `wp-content/uploads/` va con `RedirectMatch`.
- **Aviso de privacidad**: la página `legales/aviso-de-privacidad/` es la fuente. Su PDF se imprime de ella con
  `python3 herramientas/aviso-pdf.py` (toma la razón social y la fecha de «Fecha de última actualización…» de la
  página). `herramientas/` no se publica.
- **No se editan los documentos oficiales**: título de concesión (lo emite el regulador), contrato de adhesión
  602 (registrado en Profeco), acuerdo del Distintivo Digital Profeco, carta de derechos de los usuarios y los
  formatos de información simplificada de cada tarifa (`wp-content/uploads/2026/09/`, los genera el registro de
  tarifas). Esos se reemplazan con la versión nueva que dé la autoridad.
- **Distintivo Digital Profeco: QUITADO del sitio el 4-dic-2026** (estaba a nombre de la S.A.S.; Jose lo está
  actualizando en Profeco). Estaba en el pie de todas las páginas (sello con `assets/distintivo-profeco.png`,
  que se conserva, y una liga en «Mi Portal Sizatek» y otra en «Legales») y en la página Legales. Liga de
  consulta vieja: `distintivodigital.profeco.gob.mx/consulta/DA25MW83091124`. Al tener el nuevo, se ponen de
  nuevo con la liga y el acuerdo nuevos (ver el commit que lo quitó).
