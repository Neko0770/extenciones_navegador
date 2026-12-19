# Notas rápidas a Obsidian

Crea notas y tareas en tu baúl de Obsidian desde el navegador, y marca como hechas las tareas pendientes.
**Solo puede tocar las carpetas y listas que permitas.**

## Qué hace
- **Nota**: título, texto y, si quieres, el enlace de la página que estás viendo. Se guarda como
  `Carpeta/Título.md`; si ya existe, como `Título (2).md` (nunca sobrescribe).
- **Tarea**: se añade al final de la lista con el formato del plugin Tasks:
  `- [ ] texto ➕ 2026-12-19` (y `📅 fecha` si le pones fecha límite).
- **Pendientes**: lista las tareas abiertas y, al marcarlas, las deja como `- [x] … ✅ fecha`.

## Acceso al baúl
Por defecto:
- Notas nuevas en `001-CosasRandom`, `006-SeriesYPeliculas`, `007-Animes` y `008-Libros` (y sus subcarpetas).
- En `002-Tareas`, solo `00-Tareas.md` (sección «Por hacer») y `Por desglosar.md`: ver, añadir y marcar tareas.
- Nada más: ni `Desglosadas/`, ni `Hechas/`, ni el resto del baúl. Tampoco lee ni cambia las notas que ya existen.

Se cambia en los ajustes de la extensión. El límite lo aplica la propia extensión antes de cada petición,
porque la API key del plugin da acceso a todo el baúl.

## Instalación
1. En Obsidian, instala y activa el plugin de la comunidad **Local REST API**.
2. Elige cómo conectarte:
   - **HTTP** (lo más sencillo): en los ajustes del plugin activa el servidor HTTP (puerto 27123).
     Solo escucha en tu propio equipo.
   - **HTTPS** (puerto 27124): instala el certificado del plugin como de confianza en Windows.
3. Carga la extensión descomprimida, abre sus **Ajustes**, pega la API key del plugin y pulsa **Probar conexión**.

Obsidian tiene que estar abierto para que funcione.

## Permisos
- `storage`: los ajustes, solo en este navegador (la API key no se sincroniza).
- `activeTab`: leer el título y la dirección de la pestaña actual al añadir el enlace.
- `127.0.0.1:27123` y `127.0.0.1:27124`: hablar con Obsidian en tu propio equipo. No habla con ningún otro sitio.
