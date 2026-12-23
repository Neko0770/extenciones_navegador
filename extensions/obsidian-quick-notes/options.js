// Ajustes: API key, conexión y qué partes del baúl se pueden tocar
import { createClient } from './api.js'
import { parsePolicy } from './policy.js'
import { baseUrl, loadSettings, saveSettings } from './settings.js'

const { t } = globalThis.__i18n
const form = document.getElementById('settings')
const status = document.getElementById('status')

function say (message, kind = 'info') {
  status.textContent = message
  status.dataset.kind = kind
}

function readForm () {
  const data = new FormData(form)
  const protocol = data.get('protocol') === 'https' ? 'https' : 'http'
  const port = Number.parseInt(String(data.get('port')), 10)
  const policy = parsePolicy({
    folders: String(data.get('folders')).split('\n'),
    taskFiles: String(data.get('taskFiles')).split('\n').filter(line => line.trim() !== '').map(line => {
      const [path, heading = '', label = ''] = line.split('|').map(part => part.trim())
      return { path, heading, label }
    })
  })
  return { apiKey: String(data.get('apiKey')).trim(), protocol, port, policy }
}

async function init () {
  const settings = await loadSettings()
  form.elements.namedItem('apiKey').value = settings.apiKey
  form.elements.namedItem('protocol').value = settings.protocol
  form.elements.namedItem('port').value = String(settings.port)
  form.elements.namedItem('folders').value = settings.policy.folders.join('\n')
  form.elements.namedItem('taskFiles').value = settings.policy.taskFiles
    .map(file => [file.path, file.heading, file.label].join(' | '))
    .join('\n')
}

// Al cambiar de protocolo se propone su puerto por defecto
form.elements.namedItem('protocol').addEventListener('change', event => {
  form.elements.namedItem('port').value = event.target.value === 'https' ? '27124' : '27123'
})

form.addEventListener('submit', async event => {
  event.preventDefault()
  const settings = readForm()
  if (!Number.isInteger(settings.port) || settings.port < 1 || settings.port > 65535) {
    say(t('invalidPort'), 'error')
    return
  }
  await saveSettings(settings)
  say(t('saved'), 'ok')
  init()
})

document.getElementById('test').addEventListener('click', async () => {
  const settings = readForm()
  say(t('testing'))
  const result = await createClient({ baseUrl: baseUrl(settings), apiKey: settings.apiKey, policy: settings.policy }).ping()
  if (result.ok && result.authenticated) say(t('connected'), 'ok')
  else if (result.ok) say(t('wrongKey'), 'error')
  else say(t('noAnswer'), 'error')
})

init()
