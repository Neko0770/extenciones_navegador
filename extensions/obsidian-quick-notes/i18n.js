// Textos de la interfaz: chrome.i18n elige _locales/es o _locales/en según el idioma del navegador
// (inglés si no es ninguno de los dos). Al cargar, traduce los elementos marcados con data-i18n.
;(() => {
  const t = (key, substitutions = []) => chrome.i18n.getMessage(key, substitutions.map(String)) || key

  function localize (root = document) {
    for (const element of root.querySelectorAll('[data-i18n]')) element.textContent = t(element.dataset.i18n)
    for (const element of root.querySelectorAll('[data-i18n-placeholder]')) element.placeholder = t(element.dataset.i18nPlaceholder)
  }

  document.documentElement.lang = t('lang')
  localize()
  globalThis.__i18n = Object.freeze({ t, localize })
})()
