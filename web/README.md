# Sitio público de Codalea

Sitio de `www.codalea.com.co`: presenta los dos productos de Codalea, AstraSystems (flotas y alquiler de vehículos) y el producto de talleres y comercios, cuyo nombre (hoy Merx) no se escribe en las páginas: se usa `{{producto}}` y se llena al publicar. HTML, CSS y JavaScript sin build; el contenido está escrito en las páginas, así que se lee completo aunque JavaScript no cargue.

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
├── assets/img/gen/         Imágenes generadas: mostrador, moto, camioneta, asfalto-a, asfalto-b, cortina, repuestos, lector, llaves, patio, taller (webp)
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

Cada producto tiene tres tokens juntos al inicio de `css/sitio.css`: `--prod-x` (el color), `--sobre-x` (el texto encima: tinta si el contraste con tinta es de 4,5 o más, hueso si no) y `--prod-x-tinta` (para texto pequeño sobre papel). El color solo se usa como campo a sangre, subrayado, borde izquierdo o sello; nunca en botones ni en texto de cuerpo. Cambiar la marca es cambiar esos valores.

## Recortes de capturas

Los recortes se hacen por CSS con `.recorte` y las variables `--x --y --w --h --W` (origen, tamaño del recorte y ancho original de la imagen). Se descarta la barra lateral, que trae el nombre del producto.

| Archivo | Recorte (x, y, ancho, alto) | Uso |
|---|---|---|
| `recepcion.jpg` | 396, 110, 1092, 860 | Portada, «Recibe» |
| `cotizacion.jpg` | 396, 120, 1250, 984 | Portada, «Cotiza» |
| `cotizacion.jpg` | 396, 120, 1500, 1071 / 800, 900, 532, 180 | Recorrido, parada 2 (general y detalle del total) |
| `orden.jpg` | 396, 120, 1484, 1060 / 420, 584, 912, 568 | Recorrido, parada 1 (general y repuestos) |
| `caja.jpg` | 420, 503, 890, 700 | Portada, «Cobra» |
| `caja.jpg` | 420, 503, 912, 651 / 912, 697 | Recorrido, parada 3 |
| `caja.jpg` | 420, 290, 1156, 910 / 1274, 910 / 1452, 182 | «Cuadra» y recorrido, parada 4 |
| `inventario.jpg` | 396, 120, 1500, 1060 | Bodega |
| Astra (las 4) | 228, 60, 1052, 740 | Carril de pantallas (ancho 1280) |

El visor abre la imagen completa; en las capturas de 1920 px abre el recorte general para no mostrar el nombre. `venta.jpg` está vacía y no se usa: falta recapturarla con tres productos y pago mixto.

## Desarrollo local

```bash
python -m http.server 8090 --directory web
```

El formulario necesita la función; en local responde error y muestra las alternativas de contacto.

## Publicación

`.github/workflows/sitio-web.yml` publica en Azure Static Web Apps (`codalea-sitio`) cada push a `main` que toque `web/`. Solo se publican los archivos del sitio; esta guía y los documentos internos quedan fuera.

## Nombre del producto

El nombre vive en un solo lugar: el parámetro `nombreProducto` del Bicep del producto (repositorio gestion-comercial-mvp), que la app publica en `https://app.codalea.com.co/marca.json`. `node web/herramientas/marca.mjs [carpeta]` copia el sitio a `publicar/` reemplazando `{{producto}}` y `{{consola}}`, y genera `web/api/src/marca.json` para el formulario. Si la app no responde usa `web/marca.json` como respaldo; `MARCA_PRODUCTO` lo fuerza. El workflow lo corre en cada publicación y una vez al día, así que un cambio de nombre en el producto llega solo al sitio. Para ver el sitio en local, abre `publicar/` después de correr el script.
