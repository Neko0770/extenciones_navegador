// Página de opciones: cada casilla se guarda al momento en chrome.storage.sync
const DEFAULTS = globalThis.__ytcDefaults
const { t } = globalThis.__i18n
const form = document.getElementById('options')
const status = document.getElementById('status')
let statusTimer = 0

chrome.storage.sync.get(DEFAULTS, stored => {
  for (const [key, value] of Object.entries({ ...DEFAULTS, ...stored })) {
    const input = form.elements.namedItem(key)
    if (input) input.checked = Boolean(value)
  }
})

form.addEventListener('change', event => {
  const input = event.target
  if (!(input instanceof HTMLInputElement) || !(input.name in DEFAULTS)) return
  chrome.storage.sync.set({ [input.name]: input.checked }, () => {
    status.textContent = t('saved')
    clearTimeout(statusTimer)
    statusTimer = setTimeout(() => { status.textContent = '' }, 2500)
  })
})
