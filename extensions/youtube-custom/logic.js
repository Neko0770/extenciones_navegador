// Lógica pura de YouTube Custom (sin DOM) para poder probarla con node --test.
// Se carga tanto en el mundo aislado (content.js) como en el de la página (main.js).
;(() => {
  if (globalThis.__ytcLogic) return

  // Filtros de Inicio que se quedan (en español y en inglés, sin tildes ni mayúsculas)
  const CHIP_ALLOWLIST = [
    'todo', 'musica', 'mixes', 'podcasts', 'videojuegos', 'en directo', 'shorts',
    'all', 'music', 'gaming', 'live'
  ]

  // Entradas de los menús del reproductor que se ocultan siempre
  const CAPTION_ALWAYS_HIDE = ['traducir automaticamente', 'auto-translate']

  // Portada de un canal: /@nombre, /channel/UC…, /c/nombre o /user/nombre (con /featured opcional)
  const CHANNEL_ROOT = /^\/(@[^/]+|channel\/UC[\w-]+|c\/[^/]+|user\/[^/]+)(?:\/featured)?\/?$/

  // Ids de pista de audio de YouTube: 'en.4', 'es.3', 'zh-Hans.3'… (.4 = original)
  const TRACK_ID = /^[a-z]{2,3}(?:-[A-Za-z0-9]+)*\.\d+$/

  const VIDEO_ID = /^[\w-]{11}$/

  function normalize (text) {
    return String(text ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  }

  function isAllowedChip (text) {
    return CHIP_ALLOWLIST.includes(normalize(text))
  }

  function channelVideosPath (pathname) {
    const match = CHANNEL_ROOT.exec(String(pathname ?? ''))
    return match ? `/${match[1]}/videos` : null
  }

  function extractVideoId (href) {
    if (typeof href !== 'string' || href === '') return null
    let url
    try {
      url = new URL(href, 'https://www.youtube.com')
    } catch {
      return null
    }
    let id = null
    if (url.pathname === '/watch') id = url.searchParams.get('v')
    else if (url.pathname.startsWith('/shorts/')) id = url.pathname.split('/')[2]
    return id && VIDEO_ID.test(id) ? id : null
  }

  function baseLang (code) {
    return String(code ?? '').split(/[-_.]/)[0].toLowerCase()
  }

  // El objeto de pista del reproductor guarda {id, name, isAutoDubbed…} en una clave
  // que cambia de nombre entre versiones de YouTube: se busca por su forma.
  function findTrackInfo (track) {
    if (!track || typeof track !== 'object') return null
    for (const key of Object.keys(track)) {
      const value = track[key]
      if (value && typeof value === 'object' && typeof value.id === 'string' && TRACK_ID.test(value.id)) {
        return value
      }
    }
    return null
  }

  function isOriginalTrack (info) {
    return Boolean(info) && /\.4$/.test(info.id)
  }

  function originalLanguage (infos) {
    const original = (infos || []).find(isOriginalTrack)
    return original ? baseLang(original.id) : null
  }

  // Índice de la pista de audio que hay que poner, o -1 si no hay que tocar nada.
  // Original en español o inglés → la original. Otro idioma → inglés si existe; si no, la original.
  function pickAudioTrack (infos) {
    const list = infos || []
    const original = list.findIndex(isOriginalTrack)
    if (original === -1) return -1
    const lang = baseLang(list[original].id)
    if (lang === 'es' || lang === 'en') return original
    const english = list
      .map((info, index) => ({ info, index }))
      .filter(({ info }) => info && baseLang(info.id) === 'en')
    const best = english.find(({ info }) => !info.isAutoDubbed) || english[0]
    return best ? best.index : original
  }

  // Idioma hablado: el de la pista original y, si no hay varias pistas, el de los subtítulos automáticos.
  function spokenLanguage (audioInfos, captionTracks) {
    const fromAudio = originalLanguage(audioInfos)
    if (fromAudio) return fromAudio
    const asr = (captionTracks || []).find(track => track && track.kind === 'asr')
    return asr ? baseLang(asr.languageCode) : null
  }

  // Qué hacer con los subtítulos: vídeo en español → desactivados; si no → en español
  // (pista en español, la automática en español o una traducción automática al español).
  function pickCaptionAction (spoken, tracks) {
    if (!spoken) return { action: 'none' }
    if (baseLang(spoken) === 'es') return { action: 'off' }
    const list = (tracks || []).filter(Boolean)
    const spanish = list.filter(track => baseLang(track.languageCode) === 'es')
    const manualSpanish = spanish.find(track => track.kind !== 'asr')
    if (manualSpanish || spanish[0]) return { action: 'track', track: manualSpanish || spanish[0] }
    const translatable = list.filter(track => track.is_translateable !== false)
    const source =
      translatable.find(track => baseLang(track.languageCode) === 'en' && track.kind !== 'asr') ||
      translatable.find(track => track.kind !== 'asr') ||
      translatable[0]
    if (!source) return { action: 'none' }
    return {
      action: 'track',
      track: { ...source, translationLanguage: { languageCode: 'es', languageName: 'Español' } }
    }
  }

  // Reglas para filtrar los menús del reproductor: solo inglés, español y la pista original.
  function audioMenuRules (infos) {
    const list = (infos || []).filter(Boolean)
    const allowed = list.filter(info => isOriginalTrack(info) || ['en', 'es'].includes(baseLang(info.id)))
    return {
      known: list.map(info => info.name).filter(Boolean),
      allowed: allowed.map(info => info.name).filter(Boolean),
      alwaysHide: []
    }
  }

  function captionMenuRules (tracks) {
    const list = (tracks || []).filter(Boolean)
    const nameOf = track => track.displayName || track.name || ''
    return {
      known: list.map(nameOf).filter(Boolean),
      allowed: list.filter(track => ['en', 'es'].includes(baseLang(track.languageCode))).map(nameOf).filter(Boolean),
      alwaysHide: CAPTION_ALWAYS_HIDE
    }
  }

  function shouldHideMenuLabel (label, rules) {
    if (!rules) return false
    const text = String(label ?? '').trim()
    if (rules.alwaysHide.includes(normalize(text))) return true
    return rules.known.includes(text) && !rules.allowed.includes(text)
  }

  globalThis.__ytcLogic = Object.freeze({
    normalize,
    isAllowedChip,
    channelVideosPath,
    extractVideoId,
    baseLang,
    findTrackInfo,
    originalLanguage,
    pickAudioTrack,
    spokenLanguage,
    pickCaptionAction,
    audioMenuRules,
    captionMenuRules,
    shouldHideMenuLabel
  })
})()
