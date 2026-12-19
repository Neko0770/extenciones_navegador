// Volume Boost — lógica pura: ¿se puede pasar este audio por Web Audio sin dejarlo mudo?
// Si el vídeo viene de otro dominio sin permiso CORS, el navegador entrega silencio a Web Audio,
// así que esos elementos no se tocan.
;(() => {
  if (globalThis.__volumeBoostRouting) return

  function canRoute ({ src, pageOrigin, crossOrigin, hasSrcObject }) {
    if (hasSrcObject) return true
    if (typeof src !== 'string' || src === '') return false
    if (src.startsWith('blob:') || src.startsWith('data:')) return true
    let url
    try {
      url = new URL(src, pageOrigin)
    } catch {
      return false
    }
    if (url.origin === pageOrigin) return true
    return crossOrigin === 'anonymous' || crossOrigin === 'use-credentials'
  }

  globalThis.__volumeBoostRouting = Object.freeze({ canRoute })
})()
