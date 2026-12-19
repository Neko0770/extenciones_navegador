// Cliente mínimo del plugin «Local REST API» de Obsidian.
// Cada operación pasa antes por la política de acceso (policy.js).
import { canAccess, noteFileName, normalizePath } from './policy.js'

export class AccessDeniedError extends Error {
  constructor (path) {
    super(`La extensión no tiene permiso para «${path}»`)
    this.name = 'AccessDeniedError'
  }
}

export class ObsidianError extends Error {
  constructor (message, status) {
    super(message)
    this.name = 'ObsidianError'
    this.status = status
  }
}

function encodePath (path) {
  return path.split('/').map(encodeURIComponent).join('/')
}

export function createClient ({ baseUrl, apiKey, policy, fetchImpl = globalThis.fetch.bind(globalThis) }) {
  async function call (op, path, { method = 'GET', body, headers = {}, dir = false } = {}) {
    const clean = normalizePath(path)
    if (!clean || !canAccess(clean, op, policy)) throw new AccessDeniedError(path)
    let response
    try {
      response = await fetchImpl(`${baseUrl}/vault/${encodePath(clean)}${dir ? '/' : ''}`, {
        method,
        body,
        headers: { Authorization: `Bearer ${apiKey}`, ...headers }
      })
    } catch {
      throw new ObsidianError('No se puede conectar con Obsidian. ¿Está abierto y con Local REST API activado?', 0)
    }
    if (response.status === 401 || response.status === 403) throw new ObsidianError('La API key no es correcta', response.status)
    return response
  }

  return {
    async ping () {
      try {
        const response = await fetchImpl(`${baseUrl}/`, { headers: { Authorization: `Bearer ${apiKey}` } })
        const data = await response.json().catch(() => ({}))
        return { ok: response.ok && data.authenticated !== false, authenticated: data.authenticated === true }
      } catch {
        return { ok: false, authenticated: false }
      }
    },

    async listFolders (folder) {
      const response = await call('list', folder, { dir: true, headers: { Accept: 'application/json' } })
      if (response.status === 404) return []
      if (!response.ok) throw new ObsidianError('No se pudo leer la carpeta', response.status)
      const data = await response.json()
      return (Array.isArray(data.files) ? data.files : [])
        .filter(name => typeof name === 'string' && name.endsWith('/') && !name.startsWith('.'))
        .map(name => name.slice(0, -1))
    },

    async readFile (path) {
      const response = await call('read', path, { headers: { Accept: 'text/markdown' } })
      if (!response.ok) throw new ObsidianError('No se pudo leer el archivo', response.status)
      return { text: await response.text(), etag: response.headers.get('ETag') }
    },

    // Con If-Match, si alguien cambió el archivo mientras tanto, Obsidian responde 412 y no se pisa nada
    async writeFile (path, text, etag) {
      const headers = { 'Content-Type': 'text/markdown' }
      if (etag) headers['If-Match'] = etag
      const response = await call('write', path, { method: 'PUT', body: text, headers })
      if (response.status === 412) throw new ObsidianError('El archivo cambió en Obsidian; vuelve a intentarlo', 412)
      if (!response.ok) throw new ObsidianError('No se pudo guardar', response.status)
    },

    // Crea la nota sin sobrescribir nunca: si existe, prueba «Título (2)», «Título (3)»…
    async createNote (folder, title, text) {
      const fileName = noteFileName(title)
      if (!fileName) throw new ObsidianError('Ponle un título a la nota', 0)
      const base = fileName.replace(/\.md$/, '')
      for (let attempt = 1; attempt <= 20; attempt++) {
        const name = attempt === 1 ? fileName : `${base} (${attempt}).md`
        const path = `${folder}/${name}`
        const response = await call('create', path, {
          method: 'PUT',
          body: text,
          headers: { 'Content-Type': 'text/markdown', 'If-None-Match': '*' }
        })
        if (response.ok) return path
        if (response.status !== 412) throw new ObsidianError('No se pudo crear la nota', response.status)
      }
      throw new ObsidianError('Ya hay demasiadas notas con ese título', 0)
    }
  }
}
