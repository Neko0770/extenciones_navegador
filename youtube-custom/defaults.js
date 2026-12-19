// Opciones de YouTube Custom y su valor por defecto (todo activado).
// Lo comparten content.js y la página de opciones.
;(() => {
  if (globalThis.__ytcDefaults) return
  globalThis.__ytcDefaults = Object.freeze({
    shorts: true,
    guide: true,
    you: true,
    chips: true,
    titles: true,
    audio: true,
    captions: true,
    menus: true,
    dark: true,
    channelVideos: true
  })
})()
