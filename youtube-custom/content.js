// YouTube Custom — mundo aislado. Lee las opciones, las marca en <html> para que styles.css
// actúe al momento y se encarga de lo que solo necesita el DOM: filtros de Inicio, sección «Tú»,
// canales directos a Vídeos, modo oscuro y títulos originales en las listas de vídeos.
;(() => {
  const L = globalThis.__ytcLogic
  const DEFAULTS = globalThis.__ytcDefaults
  const root = document.documentElement
  let options = { ...DEFAULTS }
  let started = false

  chrome.storage.sync.get(DEFAULTS, stored => {
    options = { ...DEFAULTS, ...stored }
    applyFlags()
    if (options.channelVideos && redirectChannelOnLoad()) return
    start()
  })

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return
    for (const [key, change] of Object.entries(changes)) {
      if (key in DEFAULTS) options[key] = change.newValue ?? DEFAULTS[key]
    }
    applyFlags()
    onNavigate()
  })

  function isOn (key) {
    return Boolean(options[key])
  }

  // data-ytc-off lista lo desactivado: así lo activado se aplica aunque las opciones tarden en leerse
  function applyFlags () {
    root.dataset.ytcOff = Object.keys(DEFAULTS).filter(key => !options[key]).join(' ')
    root.dataset.ytcReady = '1'
    if (isOn('dark')) forceDark()
    else stopDark()
  }

  function start () {
    if (started) return
    started = true
    // Al ir atrás o adelante no se fuerza la pestaña Vídeos (si no, el botón Atrás no saldría nunca del canal).
    // La Navigation API avisa antes que YouTube; los «replace» que hace YouTube después no cuentan.
    if ('navigation' in window) {
      navigation.addEventListener('navigate', event => {
        if (event.navigationType === 'traverse') fromHistory = true
        else if (event.navigationType === 'push') fromHistory = false
      })
    } else {
      window.addEventListener('popstate', () => { fromHistory = true })
    }
    document.addEventListener('yt-navigate-finish', () => {
      if (isOn('channelVideos') && !fromHistory) redirectChannelInApp()
      if (!('navigation' in window)) fromHistory = false
      onNavigate()
    })
    document.addEventListener('yt-page-data-updated', onNavigate)
  }

  function onNavigate () {
    if (!started) return
    if (isOn('chips')) setupChips()
    else releaseChips()
    if (isOn('you')) setupYouToggle()
    if (isOn('titles')) setupTitles()
    else releaseTitles()
  }

  // ---------- Modo oscuro ----------
  let darkObserver = null

  function forceDark () {
    if (!root.hasAttribute('dark')) root.setAttribute('dark', '')
    if (darkObserver) return
    darkObserver = new MutationObserver(() => {
      if (!root.hasAttribute('dark')) root.setAttribute('dark', '')
    })
    darkObserver.observe(root, { attributes: true, attributeFilter: ['dark'] })
  }

  function stopDark () {
    darkObserver?.disconnect()
    darkObserver = null
  }

  // ---------- Canales directos a Vídeos ----------
  let fromHistory = false

  // En una carga completa se cambia la URL antes de que YouTube pinte nada
  function redirectChannelOnLoad () {
    const target = L.channelVideosPath(location.pathname)
    if (!target) return false
    location.replace(target + location.search + location.hash)
    return true
  }

  // Dentro de YouTube (sin recargar) se pulsa la pestaña Vídeos
  let tabTimer = 0
  function redirectChannelInApp () {
    clearTimeout(tabTimer)
    if (!L.channelVideosPath(location.pathname)) return
    const path = location.pathname
    let tries = 0
    const tryClick = () => {
      if (location.pathname !== path) return
      const tab = [...document.querySelectorAll('yt-tab-shape')]
        .find(element => /^v[ií]deos$/i.test(element.getAttribute('tab-title') || ''))
      if (tab) {
        if (tab.getAttribute('aria-selected') !== 'true') (tab.querySelector('[role="tab"]') || tab).click()
        return
      }
      if (++tries < 30) tabTimer = setTimeout(tryClick, 100)
    }
    tryClick()
  }

  // ---------- Filtros de Inicio ----------
  let chipBar = null
  let chipObserver = null

  function setupChips () {
    if (!location.pathname.match(/^\/?$/)) return
    const bar = document.querySelector('ytd-browse[page-subtype="home"] ytd-feed-filter-chip-bar-renderer')
    if (!bar) return
    if (bar !== chipBar) {
      chipObserver?.disconnect()
      chipBar = bar
      chipObserver = new MutationObserver(() => filterChips(bar))
      chipObserver.observe(bar, { childList: true, subtree: true })
    }
    filterChips(bar)
  }

  function filterChips (bar) {
    for (const chip of bar.querySelectorAll('yt-chip-cloud-chip-renderer')) {
      const hide = !L.isAllowedChip(chip.textContent)
      if (hide !== chip.hasAttribute('data-ytc-hidden')) chip.toggleAttribute('data-ytc-hidden', hide)
    }
  }

  function releaseChips () {
    chipObserver?.disconnect()
    chipObserver = null
    chipBar = null
  }

  // ---------- Sección «Tú» plegada ----------
  const YOU_KEY = 'ytc-you-open'
  let youTimer = 0

  function setupYouToggle () {
    clearTimeout(youTimer)
    let tries = 0
    const attach = () => {
      const section = [...document.querySelectorAll('ytd-guide-collapsible-section-entry-renderer')]
        .find(element => element.querySelector('#header a[href="/feed/you"]'))
      if (!section) {
        if (++tries < 20) youTimer = setTimeout(attach, 300)
        return
      }
      const header = section.querySelector('#header')
      if (!header || header.querySelector('.ytc-you-toggle')) return
      const open = readYouOpen()
      section.toggleAttribute('data-ytc-open', open)
      const button = createYouButton()
      const label = button.lastChild
      const render = isOpen => {
        label.textContent = isOpen ? 'Ocultar' : 'Mostrar'
        button.setAttribute('aria-expanded', String(isOpen))
        button.setAttribute('aria-label', `${isOpen ? 'Ocultar' : 'Mostrar'} la sección «Tú»`)
      }
      render(open)
      button.addEventListener('click', event => {
        event.preventDefault()
        event.stopPropagation()
        const next = !section.hasAttribute('data-ytc-open')
        section.toggleAttribute('data-ytc-open', next)
        render(next)
        writeYouOpen(next)
      })
      header.append(button)
    }
    attach()
  }

  // Se crea con nodos (sin innerHTML) porque YouTube exige Trusted Types
  function createYouButton () {
    const ns = 'http://www.w3.org/2000/svg'
    const icon = document.createElementNS(ns, 'svg')
    icon.setAttribute('viewBox', '0 0 24 24')
    icon.setAttribute('aria-hidden', 'true')
    const path = document.createElementNS(ns, 'path')
    path.setAttribute('d', 'M12 15.7 5.6 9.4l1.1-1.1 5.3 5.3 5.3-5.3 1.1 1.1z')
    icon.append(path)
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'ytc-you-toggle'
    button.append(icon, document.createElement('span'))
    return button
  }

  function readYouOpen () {
    try {
      return localStorage.getItem(YOU_KEY) === '1'
    } catch {
      return false
    }
  }

  function writeYouOpen (open) {
    try {
      localStorage.setItem(YOU_KEY, open ? '1' : '0')
    } catch {
      // Sin almacenamiento la sección vuelve a salir plegada la próxima vez
    }
  }

  // ---------- Títulos originales en las listas ----------
  const TITLE_SELECTOR = 'a.ytLockupMetadataViewModelTitle, a#video-title, a#video-title-link'
  const CACHE_KEY = 'ytc-titles'
  const CACHE_LIMIT = 800
  const MAX_PARALLEL = 4
  const titleCache = loadCache()
  const pending = []
  const inFlight = new Set()
  let titleObserver = null
  let pageObserver = null
  let scanScheduled = false
  let saveTimer = 0

  function setupTitles () {
    if (!titleObserver) {
      titleObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          titleObserver.unobserve(entry.target)
          const id = entry.target.dataset.ytcT
          if (id && !titleCache.has(id) && !inFlight.has(id) && !pending.includes(id)) pending.push(id)
        }
        pump()
      }, { rootMargin: '400px 0px' })
    }
    const manager = document.querySelector('ytd-page-manager')
    if (manager && !pageObserver) {
      pageObserver = new MutationObserver(scheduleScan)
      pageObserver.observe(manager, { childList: true, subtree: true })
    }
    scheduleScan()
  }

  function releaseTitles () {
    pageObserver?.disconnect()
    pageObserver = null
    titleObserver?.disconnect()
    titleObserver = null
    pending.length = 0
  }

  // Las mutaciones llegan a ráfagas: se agrupan y se revisa cuando el navegador está libre
  function scheduleScan () {
    if (scanScheduled) return
    scanScheduled = true
    const run = () => {
      scanScheduled = false
      scanTitles()
    }
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 500 })
    else setTimeout(run, 200)
  }

  function scanTitles () {
    if (!titleObserver) return
    for (const link of document.querySelectorAll(TITLE_SELECTOR)) {
      const id = L.extractVideoId(link.getAttribute('href'))
      if (!id) continue
      if (link.dataset.ytcT === id) continue
      link.dataset.ytcT = id
      const title = titleCache.get(id)
      if (title) applyTitle(link, title)
      else titleObserver.observe(link)
    }
  }

  function pump () {
    while (inFlight.size < MAX_PARALLEL && pending.length > 0) {
      const id = pending.shift()
      inFlight.add(id)
      fetchTitle(id)
        .then(title => {
          if (!title) return
          remember(id, title)
          for (const link of document.querySelectorAll(`[data-ytc-t="${id}"]`)) applyTitle(link, title)
        })
        .catch(() => {
          // Sin red o con límite de peticiones: se queda el título que muestra YouTube
        })
        .finally(() => {
          inFlight.delete(id)
          pump()
        })
    }
  }

  // oEmbed devuelve el título con el que se subió el vídeo, sin traducir
  async function fetchTitle (id) {
    const target = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)
    const response = await fetch(`${location.origin}/oembed?format=json&url=${target}`, { credentials: 'omit' })
    if (!response.ok) return null
    const data = await response.json()
    return typeof data.title === 'string' && data.title.trim() !== '' ? data.title : null
  }

  function applyTitle (link, title) {
    const text = link.querySelector('.ytAttributedStringHost, yt-formatted-string') || link
    if (text.textContent.trim() !== title) text.textContent = title
    if (link.hasAttribute('title')) link.setAttribute('title', title)
    const heading = link.closest('h3')
    if (heading?.hasAttribute('title')) heading.setAttribute('title', title)
  }

  function loadCache () {
    try {
      return new Map(Object.entries(JSON.parse(sessionStorage.getItem(CACHE_KEY) || '{}')))
    } catch {
      return new Map()
    }
  }

  function remember (id, title) {
    titleCache.set(id, title)
    while (titleCache.size > CACHE_LIMIT) titleCache.delete(titleCache.keys().next().value)
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(titleCache)))
      } catch {
        // Si no cabe, la caché vive solo en memoria
      }
    }, 1000)
  }
})()
