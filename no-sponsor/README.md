# No Sponsor

Oculta los resultados patrocinados de **Google**, **Startpage** y **Amazon**.

## Cómo funciona
Solo con CSS: el navegador aplica las reglas antes de pintar la página y la extensión no ejecuta
ni una línea de JavaScript, así que no gasta CPU ni memoria.

- **Google** (`google.es` y `google.com`): el bloque «Resultados patrocinados» entero (anuncios de texto
  de arriba y de abajo y el carrusel de productos de Shopping).
- **Startpage**: los anuncios de arriba y de abajo de los resultados (Startpage los recibe de Google).
- **Amazon** (`.es`, `.com`, `.co.uk`, `.de`, `.fr`, `.it`): productos patrocinados en las búsquedas,
  vídeos y banners de marcas, y los carruseles de anuncios de la ficha de producto.

## Permisos
Solo puede actuar en esas webs y únicamente añade estilos: no lee ni envía nada.

## Añadir otra web
1. Crea `sites/<web>.css` con los selectores de lo que quieres ocultar (`display: none !important`).
2. Añade un bloque en `content_scripts` de `manifest.json` con sus `matches` y el CSS.
3. Recarga la extensión en `vivaldi://extensions`.

## Limitaciones
Si Google, Startpage o Amazon cambian su página, algún anuncio puede volver a aparecer hasta que se ajusten los selectores.
