// Ajustes: API key, conexión y qué partes del baúl se pueden tocar
import { createClient } from './api.js'
import { parsePolicy } from './policy.js'
import { baseUrl, loadSettings, saveSettings } from './settings.js'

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
    say('El puerto no es válido', 'error')
    return
  }
  await saveSettings(settings)
  say('Guardado', 'ok')
  init()
})

document.getElementById('test').addEventListener('click', async () => {
  const settings = readForm()
  say('Probando…')
  const result = await createClient({ baseUrl: baseUrl(settings), apiKey: settings.apiKey, policy: settings.policy }).ping()
  if (result.ok && result.authenticated) say('Conectado con Obsidian', 'ok')
  else if (result.ok) say('Obsidian responde, pero la API key no es correcta', 'error')
  else say('No responde. Abre Obsidian y revisa que «Local REST API» esté activado (y el servidor HTTP si usas HTTP).', 'error')
})

init()
