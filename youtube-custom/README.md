# YouTube Custom

YouTube más limpio y con los idiomas a tu gusto. Todo se puede desactivar desde el botón de la extensión
(o desde sus opciones).

## Qué cambia
**Páginas**
- Quita **Shorts** del menú lateral y de la página de Inicio. En la búsqueda se quedan (filtro Shorts incluido).
- Menú lateral sin **Explorar**, **Más de YouTube**, **Historial de denuncias** ni el pie de enlaces y copyright.
- La sección **Tú** sale plegada; se abre con el botón **Mostrar** que hay junto a su título y recuerda cómo la dejaste.
- Filtros de Inicio: solo **Todo, Música, Mixes, Podcasts, Videojuegos, En directo y Shorts** (los que YouTube ofrezca).
- Los canales se abren directamente en la pestaña **Vídeos**.
- Modo oscuro forzado.
- Se mantienen el modo ambiente (iluminación cinemática), el botón **Crear** y la búsqueda por voz.

**Idiomas**
- **Títulos** en su idioma original, sin traducción automática: en la página del vídeo y en las listas.
- **Audio**: la pista en inglés por defecto; si el vídeo es originalmente en español, en español.
  Si el original es de otro idioma, sigue disponible para elegirlo.
- **Subtítulos**: en español; desactivados en los vídeos en español. Si no hay subtítulos en español,
  usa la traducción automática al español.
- Los menús de **Pista de audio** y **Subtítulos** solo enseñan inglés, español y la pista original.

## Cómo funciona (y por qué es ligera)
- Lo que se puede hacer con CSS (Shorts, menú lateral, sección Tú) se aplica antes de pintar la página.
- `content.js` (mundo aislado) solo actúa al navegar dentro de YouTube y agrupa los cambios de la página
  antes de revisarlos.
- Los títulos originales se piden a `youtube.com/oembed` solo para los vídeos que llegan a la pantalla,
  4 a la vez como mucho, y se guardan durante la sesión para no repetir peticiones.
- `main.js` (mundo de la página) usa la API del reproductor para el audio y los subtítulos, una sola vez
  por vídeo: si después los cambias a mano, no los vuelve a tocar.

## Permisos
- `storage` (las opciones) y acceso a `www.youtube.com`. No habla con ningún otro sitio.

## Limitaciones
- Depende de cómo está hecho YouTube por dentro: si cambia su página, alguna parte puede dejar de funcionar
  hasta que se ajuste.
- Las miniaturas traducidas por el autor del vídeo no se cambian.
- Si un vídeo solo tiene una pista de audio y no tiene subtítulos automáticos, no se puede saber su idioma
  y los subtítulos se dejan como estén.
