// Ajustes guardados en este navegador (chrome.storage.local: la API key no se sincroniza)
import { DEFAULT_POLICY, parsePolicy } from './policy.js'

export const DEFAULT_SETTINGS = Object.freeze({
  apiKey: '',
  protocol: 'http',
  port: 27123,
  policy: DEFAULT_POLICY
})

export async function loadSettings () {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS)
  const port = Number.parseInt(stored.port, 10)
  return {
    apiKey: String(stored.apiKey || ''),
    protocol: stored.protocol === 'https' ? 'https' : 'http',
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : DEFAULT_SETTINGS.port,
    policy: parsePolicy(stored.policy)
  }
}

export function saveSettings (settings) {
  return chrome.storage.local.set(settings)
}

export function baseUrl ({ protocol, port }) {
  return `${protocol}://127.0.0.1:${port}`
}
