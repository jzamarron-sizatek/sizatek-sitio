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
