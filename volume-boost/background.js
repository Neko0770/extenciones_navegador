// Volume Boost — service worker. Al pulsar el botón inyecta boost.js en la pestaña activa
// (solo con activeTab: la extensión no puede leer ninguna web hasta que la pulsas).
const LEVEL = 5

chrome.action.onClicked.addListener(async tab => {
  if (tab.id === undefined) return
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['routing.js', 'boost.js'] })
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: level => globalThis.__volumeBoost.toggle(level),
      args: [LEVEL]
    })
    await showState(tab.id, injection?.result)
  } catch {
    // Páginas internas del navegador o la tienda de extensiones: ahí no se puede inyectar
    await showState(tab.id, { state: 'error' })
  }
})

// Al recargar o cambiar de página el audio vuelve a la normalidad: se quita la marca
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') showState(tabId, { state: 'off' })
})

const BADGES = {
  on: { text: `x${LEVEL}`, color: '#1b8a5a', title: `Volume Boost: x${LEVEL} (pulsa para quitarlo)` },
  pending: { text: '…', color: '#b7791f', title: 'Volume Boost: haz clic en la página para activarlo' },
  error: { text: '!', color: '#c53030', title: 'Volume Boost: no funciona en esta página' },
  off: { text: '', color: '#1b8a5a', title: `Volume Boost: activar x${LEVEL}` }
}

async function showState (tabId, result) {
  const badge = BADGES[result?.state] || BADGES.off
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: badge.color })
    await chrome.action.setBadgeText({ tabId, text: badge.text })
    await chrome.action.setTitle({ tabId, title: badge.title })
  } catch {
    // La pestaña se cerró mientras tanto
  }
}
