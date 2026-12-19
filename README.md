# Extensiones para navegadores

Extensiones propias, muy ligeras, para navegadores **Chromium** (Vivaldi, Chrome, Edge, Brave, Opera).
Sin librerías ni frameworks, con los permisos justos y sin enviar datos a ningún servidor.

| Extensión | Qué hace | Permisos |
| --- | --- | --- |
| [No Sponsor](no-sponsor/) | Oculta los resultados patrocinados de Google, Startpage y Amazon | Solo esas webs, y solo CSS |
| [Volume Boost](volume-boost/) | Sube el volumen de la pestaña hasta x5 sin distorsión | Ninguna web hasta que pulsas el botón |
| [YouTube Custom](youtube-custom/) | YouTube más limpio: sin Shorts en Inicio, títulos originales, idiomas a tu gusto | youtube.com |
| [Notas rápidas a Obsidian](obsidian-quick-notes/) | Notas y tareas en tu baúl de Obsidian, solo en las carpetas permitidas | Obsidian en tu propio equipo |

## Instalar
1. Descarga o clona el repo.
2. Abre `vivaldi://extensions` (o `chrome://extensions`, `edge://extensions`…).
3. Activa el **modo desarrollador**.
4. Pulsa **Cargar descomprimida** y elige la carpeta de la extensión (por ejemplo `youtube-custom`).

El navegador avisará de que la extensión no viene de la tienda: es normal en las extensiones cargadas así.
Para actualizar, descarga los cambios y pulsa el botón de recargar de la extensión.

## Desarrollo
Necesitas Node 22 o superior (no hay dependencias que instalar).

```bash
npm test        # pruebas de la lógica (node --test)
npm run check   # manifiestos, archivos referenciados, sintaxis y que no haya datos sensibles
```

Cada extensión vive en su carpeta, con su `manifest.json` y su `README.md`. La lógica que se puede probar
está separada del DOM (`logic.js`, `routing.js`, `policy.js`, `tasks.js`) y sus pruebas están en `tests/`.

## Licencia
[MIT](LICENSE) © 2026 Angel (Neko0770)
