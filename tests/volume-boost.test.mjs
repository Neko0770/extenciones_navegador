import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { loadClassic } from './load-classic.mjs'

const { canRoute } = loadClassic('extensions/volume-boost/routing.js', '__volumeBoostRouting')
const page = 'https://www.youtube.com'

describe('qué audio se puede amplificar', () => {
  it('vídeos de la propia página, blob: (YouTube, Twitch) y streams', () => {
    assert.equal(canRoute({ src: 'blob:https://www.youtube.com/abc', pageOrigin: page }), true)
    assert.equal(canRoute({ src: '/media/clip.mp4', pageOrigin: page }), true)
    assert.equal(canRoute({ src: 'https://www.youtube.com/a.mp4', pageOrigin: page }), true)
    assert.equal(canRoute({ src: '', pageOrigin: page, hasSrcObject: true }), true)
  })
  it('de otro dominio solo con CORS (si no, Web Audio lo dejaría mudo)', () => {
    assert.equal(canRoute({ src: 'https://cdn.otro.com/a.mp4', pageOrigin: page }), false)
    assert.equal(canRoute({ src: 'https://cdn.otro.com/a.mp4', pageOrigin: page, crossOrigin: 'anonymous' }), true)
  })
  it('sin fuente todavía, se espera a que empiece a sonar', () => {
    assert.equal(canRoute({ src: '', pageOrigin: page }), false)
    assert.equal(canRoute({ src: undefined, pageOrigin: page }), false)
  })
})
