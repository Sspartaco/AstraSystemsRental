# Sitio público de Codalea

Sitio de `www.codalea.com.co`: presenta los dos productos de Codalea, AstraSystems (flotas y alquiler de vehículos) y el producto de talleres y comercios, cuyo nombre (hoy Orverk) no se escribe en las páginas: se usa `{{producto}}` y se llena al publicar. HTML, CSS y JavaScript sin build; el contenido está escrito en las páginas, así que se lee completo aunque JavaScript no cargue.

## Estructura

```
web/
├── index.html              Portada, {{producto}}, AstraSystems, cómo trabajamos, contacto y cierre
├── privacidad.html         Política de tratamiento de datos (Ley 1581 de 2012)
├── terminos.html           Términos de uso del sitio
├── 404.html                Página no encontrada
├── css/sitio.css           Estilos del sitio (tokens al inicio)
├── css/app-preview.css     Simulador de la app de AstraSystems
├── js/sitio.js             Menú, portada, recorrido, carril, odómetro, visor de capturas y formulario
├── js/app-preview.js       Simulador de la app (datos de ejemplo)
├── assets/fonts/           Archivo, Atkinson Hyperlegible Next y Mono, Inter 600 (woff2, subconjunto latin)
├── assets/img/gen/         Imágenes generadas: orverk-taller (foto de la portada de apertura, 2400×1600), cortina y taller (webp)
├── assets/                 Logos, favicon, capturas reales e imagen para compartir (og.jpg)
├── api/                    Función que recibe el formulario y lo envía por correo
├── staticwebapp.config.json  Rutas, 404 y encabezados de seguridad
├── robots.txt, sitemap.xml
```

## Formulario de contacto

`api/src/functions/solicitud.js` recibe `POST /api/solicitud`, valida los datos, exige la autorización de tratamiento de datos, descarta envíos del campo trampa, limita a 5 envíos por conexión cada 10 minutos y manda el correo a `contacto@codalea.com.co` por SMTP de Azure Communication Services. El sitio solo muestra «Recibido» cuando la función confirma el envío; si falla, ofrece WhatsApp y correo.

Configuración de la función (Static Web Apps → Variables de entorno):

| Variable | Valor |
|---|---|
| `SMTP_USUARIO` | Usuario SMTP de Communication Services |
| `SMTP_CLAVE` | Secreto de la aplicación de Entra `appmvp-smtp` |
| `CORREO_DESTINO` | Opcional; por defecto `contacto@codalea.com.co` |

Pruebas: `cd web/api && npm install && npm test`.

## Capturas

Las capturas del producto de talleres (`assets/img/comercio/`) se toman del ambiente local con el negocio de demostración, en tema oscuro. Las de AstraSystems están en `assets/img/product/`. No usar datos de clientes reales.

## Color por producto

Fondo oscuro (`--fondo`, `--fondo-2`, `--marino`, `--panel`) y texto `--texto`. Orverk usa el cian `--prod-a` (`#00d7ff`) en botones, punto del verbo, subrayados y elipse; sobre papel va `--prod-a-fuerte`. AstraSystems usa `--prod-b` (`#6b8fff`) solo en línea (contorno, borde izquierdo, chip) dentro de su bloque, que lleva la clase `.secundario`. Los dos acentos no se mezclan en una misma pantalla. Tirillas, etiqueta y «Recibido» son objetos de papel (`--papel`, `--tinta-papel`). No hay amarillo ni naranja.

## Recortes de capturas

Los recortes se hacen por CSS con `.recorte` y las variables `--x --y --w --h --W` (origen, tamaño del recorte y ancho original de la imagen). Se descarta la barra lateral, que trae el nombre del producto.

| Archivo | Recorte (x, y, ancho, alto) | Uso |
|---|---|---|
| `recepcion.jpg` | 396, 110, 1092, 860 | Portada, «Recibe» |
| `cotizacion.jpg` | 396, 120, 1250, 984 | Portada, «Cotiza» |
| `cotizacion.jpg` | 396, 120, 1500, 1071 / 800, 710, 532, 180 | Recorrido, parada 2 (general y detalle del total) |
| `orden.jpg` | 396, 120, 1484, 1060 / 420, 584, 912, 568 | Recorrido, parada 1 (general y repuestos) |
| `venta.jpg` | 396, 19, 1500, 1181 | Portada, «Cobra» |
| `venta.jpg` | 396, 120, 1500, 1071 / 1302, 226, 570, 634 | Recorrido, parada 3 (general y panel de cobro) |
| `caja.jpg` | 396, 19, 1500, 1181 | Portada, «Cuadra» |
| `caja.jpg` | 396, 120, 1500, 1071 / 420, 290, 1452, 182 | Recorrido, parada 4 (general y efectivo esperado) |
| `inventario.jpg` | 396, 120, 1500, 1060 | Bodega |
| Astra (las 4) | 228, 60, 1052, 740 | Carril de pantallas (ancho 1280) |

Las capturas se revisaron una por una: ninguna muestra el nombre del producto (el recorte parte en x=396, después de la barra lateral) ni datos de clientes reales. Las cifras de la tirilla del recorrido salen de ellas (OT-0001, ABC12D, COT-0001 y base de caja de $200.000).

El visor abre la imagen completa; en las capturas de 1920 px abre el recorte general para no mostrar el nombre.

## Desarrollo local

```bash
python -m http.server 8090 --directory web
```

El formulario necesita la función; en local responde error y muestra las alternativas de contacto.

## Publicación

`.github/workflows/sitio-web.yml` publica en Azure Static Web Apps (`codalea-sitio`) cada push a `main` que toque `web/`. Solo se publican los archivos del sitio; esta guía y los documentos internos quedan fuera.

## Nombre del producto

El nombre vive en un solo lugar: el parámetro `nombreProducto` del Bicep del producto (repositorio gestion-comercial-mvp), que la app publica en `https://app.codalea.com.co/marca.json`. `node web/herramientas/marca.mjs [carpeta]` copia el sitio a `publicar/` reemplazando `{{producto}}` y `{{consola}}`, y genera `web/api/src/marca.json` para el formulario. Si la app no responde usa `web/marca.json` como respaldo; `MARCA_PRODUCTO` lo fuerza. El workflow lo corre en cada publicación y una vez al día, así que un cambio de nombre en el producto llega solo al sitio. Para ver el sitio en local, abre `publicar/` después de correr el script.
