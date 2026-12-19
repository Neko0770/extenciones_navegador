// Volume Boost — se inyecta en la pestaña solo cuando pulsas el botón de la extensión.
// Pasa el audio de los <video> y <audio> por una ganancia x5 con un limitador para que no distorsione.
;(() => {
  if (globalThis.__volumeBoost) return
  const { canRoute } = globalThis.__volumeBoostRouting

  const state = {
    context: null,
    gain: null,
    limiter: null,
    level: 1,
    on: false,
    waitingGesture: false,
    sources: new WeakMap()
  }

  function routable (media) {
    return canRoute({
      src: media.currentSrc || media.src,
      pageOrigin: location.origin,
      crossOrigin: media.crossOrigin,
      hasSrcObject: Boolean(media.srcObject)
    })
  }

  function connect (media) {
    if (state.sources.has(media) || !routable(media)) return false
    try {
      const source = state.context.createMediaElementSource(media)
      source.connect(state.gain)
      state.sources.set(media, source)
      return true
    } catch {
      // Ya conectado por otra extensión o la página: se deja como está
      return false
    }
  }

  function connectAll () {
    let count = 0
    for (const media of document.querySelectorAll('video, audio')) {
      if (state.sources.has(media) || connect(media)) count++
    }
    return count
  }

  // Los vídeos que empiecen después (p. ej., al cambiar de vídeo) se conectan al reproducirse
  function onPlay (event) {
    if (state.on && event.target instanceof HTMLMediaElement) connect(event.target)
  }

  function buildGraph () {
    const context = new AudioContext({ latencyHint: 'playback' })
    const gain = context.createGain()
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -1
    limiter.knee.value = 0
    limiter.ratio.value = 20
    limiter.attack.value = 0.003
    limiter.release.value = 0.25
    limiter.connect(context.destination)
    gain.connect(context.destination)
    Object.assign(state, { context, gain, limiter })
    document.addEventListener('play', onPlay, true)
  }

  // Encendido: ganancia → limitador → altavoces. Apagado: ganancia x1 directa (sin procesar).
  function setLevel (level) {
    const boosted = level > 1
    state.gain.disconnect()
    state.gain.connect(boosted ? state.limiter : state.context.destination)
    state.gain.gain.value = level
    state.level = level
    state.on = boosted
  }

  async function turnOn (level) {
    if (!state.context) buildGraph()
    if (state.context.state !== 'running') {
      try {
        await state.context.resume()
      } catch {
        // Sin interacción previa con la página el navegador no deja arrancar el audio
      }
    }
    // Si el audio no puede arrancar todavía, no se conecta nada (si no, la página se quedaría muda)
    if (state.context.state !== 'running') {
      waitForGesture(level)
      return { state: 'pending' }
    }
    const count = connectAll()
    setLevel(level)
    return { state: 'on', count }
  }

  function waitForGesture (level) {
    if (state.waitingGesture) return
    state.waitingGesture = true
    const resume = async () => {
      state.waitingGesture = false
      await state.context.resume().catch(() => {})
      if (state.context.state === 'running') {
        connectAll()
        setLevel(level)
      }
    }
    document.addEventListener('pointerdown', resume, { once: true, capture: true })
    document.addEventListener('keydown', resume, { once: true, capture: true })
  }

  function turnOff () {
    if (state.context) setLevel(1)
    state.on = false
    return { state: 'off' }
  }

  globalThis.__volumeBoost = Object.freeze({
    toggle (level) {
      return state.on ? turnOff() : turnOn(level)
    }
  })
})()
