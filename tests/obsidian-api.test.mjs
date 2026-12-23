import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { AccessDeniedError, createClient } from '../extensions/obsidian-quick-notes/api.js'
import { DEFAULT_POLICY } from '../extensions/obsidian-quick-notes/policy.js'

// fetch falso que guarda las peticiones y responde lo que se le diga
function fakeFetch (responder) {
  const calls = []
  const impl = async (url, init = {}) => {
    calls.push({ url, ...init })
    const { status = 200, body = '', headers = {} } = responder(url, init, calls.length) || {}
    return new Response(status === 204 || status === 412 ? null : body, { status, headers })
  }
  return { calls, impl }
}

const client = fetchImpl => createClient({ baseUrl: 'http://127.0.0.1:27123', apiKey: 'clave-de-prueba', policy: DEFAULT_POLICY, fetchImpl })

describe('cliente de Local REST API', () => {
  it('rechaza rutas fuera de la política sin llegar a hacer la petición', async () => {
    const fake = fakeFetch(() => ({}))
    await assert.rejects(client(fake.impl).readFile('003-Proyectos/00-Proyectos.md'), AccessDeniedError)
    await assert.rejects(client(fake.impl).readFile('003-Proyectos/00-Proyectos.md'), { code: 'errAccessDenied' })
    await assert.rejects(client(fake.impl).createNote('002-Tareas', 'x', 'y'), AccessDeniedError)
    assert.equal(fake.calls.length, 0)
  })
  it('crea la nota sin sobrescribir: si existe, prueba con (2)', async () => {
    const fake = fakeFetch((url, init, n) => ({ status: n === 1 ? 412 : 204 }))
    const path = await client(fake.impl).createNote('001-CosasRandom', 'Mi idea', 'texto')
    assert.equal(path, '001-CosasRandom/Mi idea (2).md')
    assert.equal(fake.calls[0].url, 'http://127.0.0.1:27123/vault/001-CosasRandom/Mi%20idea.md')
    assert.equal(fake.calls[0].headers['If-None-Match'], '*')
    assert.equal(fake.calls[0].headers.Authorization, 'Bearer clave-de-prueba')
  })
  it('al guardar tareas manda If-Match para no pisar cambios', async () => {
    const fake = fakeFetch(() => ({ status: 204 }))
    await client(fake.impl).writeFile('002-Tareas/00-Tareas.md', 'x', '"abc"')
    assert.equal(fake.calls[0].method, 'PUT')
    assert.equal(fake.calls[0].headers['If-Match'], '"abc"')
  })
  it('lista solo subcarpetas', async () => {
    const fake = fakeFetch(() => ({ body: JSON.stringify({ files: ['Leídos/', 'Pendientes/', '00-Libros.md', '.trash/'] }) }))
    assert.deepEqual(await client(fake.impl).listFolders('008-Libros'), ['Leídos', 'Pendientes'])
    assert.equal(fake.calls[0].url, 'http://127.0.0.1:27123/vault/008-Libros/')
  })
  it('avisa si la API key no vale', async () => {
    const fake = fakeFetch(() => ({ status: 401 }))
    await assert.rejects(client(fake.impl).readFile('002-Tareas/00-Tareas.md'), { code: 'errApiKey', status: 401 })
  })
})
