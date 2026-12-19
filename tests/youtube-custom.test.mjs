import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { loadClassic } from './load-classic.mjs'

const L = loadClassic('extensions/youtube-custom/logic.js', '__ytcLogic')

// Las pistas reales de YouTube llevan los datos en una clave con nombre ofuscado
const track = (id, name, extra = {}) => ({ id: `251;${id}`, Vb: { id, name, isDefault: false, isAutoDubbed: false, ...extra } })
const infos = tracks => tracks.map(L.findTrackInfo)

describe('filtros de Inicio', () => {
  it('deja solo los permitidos, sin importar tildes ni mayúsculas', () => {
    for (const chip of ['Todo', 'Música', 'Mixes', 'Pódcasts', 'Videojuegos', 'En directo', 'Shorts', 'Gaming']) {
      assert.equal(L.isAllowedChip(chip), true, chip)
    }
    for (const chip of ['Reggaeton', 'Visto', 'Novedad para ti', 'Música pop', '']) {
      assert.equal(L.isAllowedChip(chip), false, chip)
    }
  })
})

describe('canales directos a Vídeos', () => {
  it('reconoce la portada del canal', () => {
    assert.equal(L.channelVideosPath('/@rickyedit'), '/@rickyedit/videos')
    assert.equal(L.channelVideosPath('/@rickyedit/'), '/@rickyedit/videos')
    assert.equal(L.channelVideosPath('/@rickyedit/featured'), '/@rickyedit/videos')
    assert.equal(L.channelVideosPath('/channel/UC-9-kyTW8ZkZNDHQJ6FgpwQ'), '/channel/UC-9-kyTW8ZkZNDHQJ6FgpwQ/videos')
    assert.equal(L.channelVideosPath('/c/algo'), '/c/algo/videos')
  })
  it('no toca otras pestañas ni otras páginas', () => {
    for (const path of ['/@rickyedit/videos', '/@rickyedit/shorts', '/watch', '/', '/feed/you', '/channel/abc']) {
      assert.equal(L.channelVideosPath(path), null, path)
    }
  })
})

describe('id de vídeo', () => {
  it('sale de /watch y de /shorts', () => {
    assert.equal(L.extractVideoId('/watch?v=hUYP14z7zOQ&pp=abc'), 'hUYP14z7zOQ')
    assert.equal(L.extractVideoId('/shorts/hYVMgZsjn-o'), 'hYVMgZsjn-o')
    assert.equal(L.extractVideoId('https://www.youtube.com/watch?v=L0JSiX-aRd4'), 'L0JSiX-aRd4')
  })
  it('ignora el resto', () => {
    for (const href of [null, '', '/@canal', '/playlist?list=WL', '/watch?v=corto', 'javascript:alert(1)']) {
      assert.equal(L.extractVideoId(href), null, String(href))
    }
  })
})

describe('pista de audio', () => {
  it('encuentra los datos aunque la clave cambie de nombre', () => {
    assert.equal(L.findTrackInfo({ id: 'x', Qz: { id: 'en.4', name: 'Inglés original' } }).name, 'Inglés original')
    assert.equal(L.findTrackInfo({ id: '251;abc' }), null)
    assert.equal(L.findTrackInfo(null), null)
  })
  it('vídeo en inglés con doblajes → inglés original', () => {
    const list = infos([track('de.3', 'Alemán'), track('es.3', 'Español', { isDefault: true }), track('en.4', 'Inglés original')])
    assert.equal(L.pickAudioTrack(list), 2)
  })
  it('vídeo en español → español original', () => {
    const list = infos([track('en.3', 'Inglés'), track('es.4', 'Español original')])
    assert.equal(L.pickAudioTrack(list), 1)
  })
  it('vídeo en otro idioma → inglés, mejor si no es doblaje automático', () => {
    const list = infos([track('ja.4', 'Japonés original'), track('en.3', 'Inglés (auto)', { isAutoDubbed: true }), track('en-US.3', 'Inglés')])
    assert.equal(L.pickAudioTrack(list), 2)
  })
  it('vídeo en otro idioma sin inglés → original', () => {
    const list = infos([track('es.3', 'Español'), track('fr.4', 'Francés original')])
    assert.equal(L.pickAudioTrack(list), 1)
  })
  it('sin pista original (una sola pista) → no toca nada', () => {
    assert.equal(L.pickAudioTrack(infos([track('es.3', 'Español')])), -1)
    assert.equal(L.pickAudioTrack([]), -1)
  })
})

describe('subtítulos', () => {
  const es = { languageCode: 'es', kind: '', displayName: 'Español' }
  const esAsr = { languageCode: 'es', kind: 'asr', displayName: 'Español (generados automáticamente)' }
  const en = { languageCode: 'en', kind: '', displayName: 'Inglés' }
  const enAsr = { languageCode: 'en', kind: 'asr', displayName: 'Inglés (generados automáticamente)' }

  it('el idioma hablado sale de la pista original o de los automáticos', () => {
    assert.equal(L.spokenLanguage(infos([track('en.4', 'Inglés original')]), []), 'en')
    assert.equal(L.spokenLanguage([], [en, esAsr]), 'es')
    assert.equal(L.spokenLanguage([], [en]), null)
  })
  it('vídeo en español → desactivados', () => {
    assert.equal(L.pickCaptionAction('es', [es, en]).action, 'off')
    assert.equal(L.pickCaptionAction('es-419', [en]).action, 'off')
  })
  it('otro idioma → español manual antes que el automático', () => {
    assert.equal(L.pickCaptionAction('en', [enAsr, esAsr, es]).track, es)
    assert.equal(L.pickCaptionAction('en', [enAsr, esAsr]).track, esAsr)
  })
  it('sin español → traducción automática desde el inglés', () => {
    const result = L.pickCaptionAction('ja', [enAsr, en])
    assert.equal(result.action, 'track')
    assert.equal(result.track.languageCode, 'en')
    assert.equal(result.track.kind, '')
    assert.equal(result.track.translationLanguage.languageCode, 'es')
  })
  it('sin subtítulos o sin idioma conocido → no toca nada', () => {
    assert.equal(L.pickCaptionAction('en', []).action, 'none')
    assert.equal(L.pickCaptionAction(null, [es]).action, 'none')
  })
})

describe('menús del reproductor', () => {
  it('audio: solo original, inglés y español', () => {
    const rules = L.audioMenuRules(infos([track('de.3', 'Alemán'), track('es.3', 'Español'), track('en.4', 'Inglés original'), track('ja.3', 'Japonés')]))
    assert.equal(L.shouldHideMenuLabel('Alemán', rules), true)
    assert.equal(L.shouldHideMenuLabel('Japonés', rules), true)
    assert.equal(L.shouldHideMenuLabel('Español', rules), false)
    assert.equal(L.shouldHideMenuLabel('Inglés original', rules), false)
  })
  it('audio de un vídeo en japonés: la original se queda', () => {
    const rules = L.audioMenuRules(infos([track('ja.4', 'Japonés original'), track('fr.3', 'Francés')]))
    assert.equal(L.shouldHideMenuLabel('Japonés original', rules), false)
    assert.equal(L.shouldHideMenuLabel('Francés', rules), true)
  })
  it('subtítulos: inglés y español; fuera la traducción automática', () => {
    const rules = L.captionMenuRules([
      { languageCode: 'de', displayName: 'Alemán' },
      { languageCode: 'es', displayName: 'Español' },
      { languageCode: 'en', kind: 'asr', displayName: 'Inglés (generados automáticamente)' }
    ])
    assert.equal(L.shouldHideMenuLabel('Alemán', rules), true)
    assert.equal(L.shouldHideMenuLabel('Inglés (generados automáticamente)', rules), false)
    assert.equal(L.shouldHideMenuLabel('Traducir automáticamente', rules), true)
    assert.equal(L.shouldHideMenuLabel('Desactivados', rules), false)
  })
  it('sin reglas no oculta nada', () => {
    assert.equal(L.shouldHideMenuLabel('Alemán', null), false)
  })
})
