// YouTube Custom — mundo de la página (MAIN). Aquí se puede usar la API del reproductor:
// pista de audio, subtítulos, título original en la página del vídeo y menús del reproductor.
// Las opciones llegan por <html data-ytc-off> desde content.js.
;(() => {
  const L = globalThis.__ytcLogic
  const root = document.documentElement
  const MAX_TRIES = 40
  let handledVideo = null
  let menuRules = { audio: null, captions: null }
  let observedMenu = null
  let timer = 0
  let tries = 0

  function isReady () {
    return root.dataset.ytcReady === '1'
  }

  function isOn (key) {
    return isReady() && !(root.dataset.ytcOff || '').split(' ').includes(key)
  }

  function safe (fn, fallback) {
    try {
      return fn()
    } catch {
      return fallback
    }
  }

  document.addEventListener('yt-navigate-finish', schedule)
  document.addEventListener('yt-page-data-updated', reapplyTitle)
  document.addEventListener('DOMContentLoaded', schedule)

  function schedule () {
    clearTimeout(timer)
    tries = 0
    timer = setTimeout(apply, 200)
  }

  // Espera a que el reproductor tenga cargado el vídeo de la URL y lo ajusta una sola vez,
  // para no pisar lo que el usuario cambie a mano después.
  function apply () {
    if (location.pathname !== '/watch') return
    const wanted = new URLSearchParams(location.search).get('v')
    const player = document.getElementById('movie_player')
    const loaded = isReady() && player && typeof player.getVideoData === 'function' &&
      safe(() => player.getVideoData().video_id, null) === wanted
    if (!loaded) {
      if (++tries < MAX_TRIES) timer = setTimeout(apply, 250)
      return
    }
    if (handledVideo === wanted) return
    handledVideo = wanted

    const tracks = safe(() => player.getAvailableAudioTracks(), []) || []
    const audioInfos = tracks.map(L.findTrackInfo)
    const captionTracks = responseCaptionTracks(player)

    if (isOn('audio')) applyAudio(player, tracks, audioInfos)
    if (isOn('captions')) applyCaptions(player, audioInfos, captionTracks)
    if (isOn('titles')) applyWatchTitle(player)
    menuRules = {
      audio: L.audioMenuRules(audioInfos),
      captions: L.captionMenuRules(captionTracks)
    }
    watchMenu(player)
  }

  function applyAudio (player, tracks, infos) {
    const index = L.pickAudioTrack(infos)
    if (index === -1) return
    const current = L.findTrackInfo(safe(() => player.getAudioTrack(), null))
    if (current?.id !== infos[index].id) safe(() => player.setAudioTrack(tracks[index]))
  }

  // Lista de subtítulos del vídeo (está aunque el módulo de subtítulos no esté cargado)
  function responseCaptionTracks (player) {
    const response = safe(() => player.getPlayerResponse(), null)
    const list = response?.captions?.playerCaptionsTracklistRenderer?.captionTracks || []
    return list.map(track => ({
      languageCode: track.languageCode,
      kind: track.kind || '',
      displayName: track.name?.simpleText || track.name?.runs?.map(run => run.text).join('') || '',
      is_translateable: track.isTranslatable !== false
    }))
  }

  function applyCaptions (player, audioInfos, captionTracks) {
    const spoken = L.spokenLanguage(audioInfos, captionTracks)
    const decision = L.pickCaptionAction(spoken, captionTracks)
    if (decision.action === 'none') return
    const video = handledVideo
    setCaptions(player, decision)
    // YouTube puede activar sus subtítulos recomendados un poco después: se comprueba una vez más
    setTimeout(() => {
      if (handledVideo === video && !captionsMatch(player, decision)) setCaptions(player, decision)
    }, 1500)
  }

  function setCaptions (player, decision) {
    if (decision.action === 'off') {
      safe(() => player.setOption('captions', 'track', {}))
      return
    }
    safe(() => player.loadModule('captions'))
    // El módulo tarda un momento en estar listo tras cargarlo
    setTimeout(() => {
      const live = safe(() => player.getOption('captions', 'tracklist'), null) || []
      const match = live.find(track =>
        track.languageCode === decision.track.languageCode && (track.kind || '') === (decision.track.kind || ''))
      const target = decision.track.translationLanguage
        ? { ...(match || decision.track), translationLanguage: decision.track.translationLanguage }
        : (match || { languageCode: decision.track.languageCode })
      safe(() => player.setOption('captions', 'track', target))
    }, 400)
  }

  function captionsMatch (player, decision) {
    const current = safe(() => player.getOption('captions', 'track'), null) || {}
    if (decision.action === 'off') return !current.languageCode
    const wanted = decision.track.translationLanguage?.languageCode || decision.track.languageCode
    const shown = current.translationLanguage?.languageCode || current.languageCode
    return L.baseLang(shown) === L.baseLang(wanted)
  }

  // El título que trae el reproductor es el original; el de la página puede venir traducido
  function applyWatchTitle (player) {
    const title = safe(() => player.getPlayerResponse().videoDetails.title, null)
    const heading = document.querySelector('ytd-watch-metadata h1 yt-formatted-string')
    if (title && heading && heading.textContent !== title) heading.textContent = title
  }

  function reapplyTitle () {
    if (location.pathname !== '/watch' || !isOn('titles')) return
    const player = document.getElementById('movie_player')
    if (player && handledVideo === new URLSearchParams(location.search).get('v')) applyWatchTitle(player)
  }

  // ---------- Menús de audio y subtítulos ----------
  function watchMenu (player) {
    const menu = player.querySelector('.ytp-settings-menu')
    if (!menu || menu === observedMenu) return
    observedMenu = menu
    let queued = false
    new MutationObserver(() => {
      if (queued) return
      queued = true
      queueMicrotask(() => {
        queued = false
        filterMenu(menu)
      })
    }).observe(menu, { childList: true, subtree: true })
  }

  function filterMenu (menu) {
    const title = L.normalize(menu.querySelector('.ytp-panel-title')?.textContent)
    let rules = null
    if (isOn('menus')) {
      if (title.startsWith('pista de audio') || title.startsWith('audio track')) rules = menuRules.audio
      else if (title.startsWith('subtitulos') || title.startsWith('subtitles')) rules = menuRules.captions
    }
    let hidden = false
    for (const item of menu.querySelectorAll('.ytp-panel-menu .ytp-menuitem')) {
      const label = item.querySelector('.ytp-menuitem-label')?.textContent || ''
      const hide = L.shouldHideMenuLabel(label, rules)
      hidden ||= hide
      if (hide !== item.hasAttribute('data-ytc-hidden')) item.toggleAttribute('data-ytc-hidden', hide)
    }
    menu.toggleAttribute('data-ytc-trimmed', hidden)
    if (hidden) requestAnimationFrame(() => fitMenu(menu))
  }

  // YouTube fija la altura del menú para la lista completa: se ajusta a las entradas que quedan
  function fitMenu (menu) {
    const panel = menu.querySelector('.ytp-panel')
    const list = panel?.querySelector('.ytp-panel-menu')
    if (!panel || !list) return
    const height = (panel.querySelector('.ytp-panel-header')?.offsetHeight || 0) + list.offsetHeight
    if (height > 0 && height < panel.offsetHeight) {
      panel.style.height = `${height}px`
      menu.style.height = `${height}px`
    }
  }
})()
