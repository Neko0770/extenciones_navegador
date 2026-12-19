import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_POLICY, canAccess, noteFileName, normalizePath, parsePolicy } from '../extensions/obsidian-quick-notes/policy.js'

describe('rutas', () => {
  it('limpia barras y quita las de los extremos', () => {
    assert.equal(normalizePath('/001-CosasRandom/nota.md'), '001-CosasRandom/nota.md')
    assert.equal(normalizePath('008-Libros\\Pendientes\\x.md'), '008-Libros/Pendientes/x.md')
  })
  it('rechaza rutas peligrosas', () => {
    for (const path of ['', '/', '..', '001-CosasRandom/../003-Proyectos/x.md', '001-CosasRandom/./x.md',
      '.obsidian/app.json', '001-CosasRandom//x.md', '001-CosasRandom/ x.md', 'a/b:c.md', null, 42]) {
      assert.equal(normalizePath(path), null, String(path))
    }
  })
})

describe('acceso al baúl', () => {
  it('crea notas solo dentro de 001, 006, 007 y 008 (y subcarpetas)', () => {
    assert.equal(canAccess('001-CosasRandom/Idea.md', 'create'), true)
    assert.equal(canAccess('008-Libros/Pendientes/Dune/Dune.md', 'create'), true)
    assert.equal(canAccess('007-Animes', 'list'), true)
    assert.equal(canAccess('007-Animes', 'create'), false)
    assert.equal(canAccess('001-CosasRandom/imagen.png', 'create'), false)
  })
  it('en 002 solo las listas de tareas de la raíz', () => {
    assert.equal(canAccess('002-Tareas/00-Tareas.md', 'read'), true)
    assert.equal(canAccess('002-Tareas/Por desglosar.md', 'write'), true)
    assert.equal(canAccess('002-Tareas/00-Tareas.md', 'create'), false)
    assert.equal(canAccess('002-Tareas/Nueva.md', 'create'), false)
    assert.equal(canAccess('002-Tareas', 'list'), false)
    assert.equal(canAccess('002-Tareas/Desglosadas/Personalizar Vivaldi.md', 'read'), false)
    assert.equal(canAccess('002-Tareas/Desglosadas/Hechas/00-Hechas.md', 'write'), false)
    assert.equal(canAccess('002-Tareas/Aprender/00-Aprender.md', 'read'), false)
  })
  it('nada fuera de lo permitido, aunque la ruta lo intente', () => {
    for (const path of ['003-Proyectos/00-Proyectos.md', '004-ias/notas/x.md', '005-Insti/x.md', 'Welcome.md',
      '001-CosasRandom/../005-Insti/x.md', '001-CosasRandomX/x.md', '001-cosasrandom/x.md']) {
      assert.equal(canAccess(path, 'create'), false, path)
      assert.equal(canAccess(path, 'read'), false, path)
    }
  })
  it('no lee ni reescribe notas de las carpetas de notas', () => {
    assert.equal(canAccess('001-CosasRandom/Idea.md', 'read'), false)
    assert.equal(canAccess('001-CosasRandom/Idea.md', 'write'), false)
  })
})

describe('nombres de nota', () => {
  it('quita los caracteres que rompen Windows u Obsidian', () => {
    assert.equal(noteFileName('Idea: app [nueva] #1?'), 'Idea app nueva 1.md')
    assert.equal(noteFileName('  ..oculta  '), 'oculta.md')
    assert.equal(noteFileName('   '), null)
  })
})

describe('política de las opciones', () => {
  it('descarta entradas no válidas', () => {
    const policy = parsePolicy({
      folders: ['001-CosasRandom', '../fuera', '', '.obsidian'],
      taskFiles: [{ path: '002-Tareas/00-Tareas.md', heading: 'Por hacer' }, { path: 'x.txt' }, { path: '../a.md' }]
    })
    assert.deepEqual([...policy.folders], ['001-CosasRandom'])
    assert.equal(policy.taskFiles.length, 1)
    assert.equal(policy.taskFiles[0].label, '00-Tareas')
  })
  it('la política por defecto sale entera', () => {
    const policy = parsePolicy(DEFAULT_POLICY)
    assert.deepEqual(policy.folders, [...DEFAULT_POLICY.folders])
    assert.equal(policy.taskFiles.length, 2)
  })
})
