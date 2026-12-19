# Volume Boost

Sube el volumen de la pestaña **hasta x5** con un clic. Otro clic lo deja como estaba.

## Cómo funciona
- Al pulsar el botón, la extensión inyecta un pequeño script en la pestaña y pasa el audio de los
  `<video>` y `<audio>` por Web Audio: ganancia x5 y un limitador para que los picos no distorsionen.
- Al quitarlo, la ganancia vuelve a x1 sin procesar el sonido.
- La insignia del botón muestra **x5** mientras está activo. Al recargar la página vuelve todo a la normalidad.
- Puedes ponerle un atajo de teclado en `vivaldi://extensions/shortcuts`.

## Permisos
- `activeTab` + `scripting`: la extensión **no puede leer ninguna web** hasta que pulsas su botón,
  y solo en esa pestaña.

## Limitaciones
- Solo amplifica el vídeo o audio de la página principal, no el de los iframes (por ejemplo, un vídeo de YouTube incrustado en otra web).
- Los vídeos servidos desde otro dominio sin permiso CORS no se tocan: Web Audio los dejaría mudos.
- Si la página aún no ha recibido ningún clic, el navegador no deja arrancar el audio: la insignia muestra «…»
  y se activa al primer clic en la página.
- No funciona en páginas internas del navegador ni en la tienda de extensiones (insignia «!»).
