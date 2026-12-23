import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { completeTask, formatTask, insertTask, parseOpenTasks, todayISO } from '../extensions/obsidian-quick-notes/tasks.js'

// Copia reducida de 00-Tareas.md
const TAREAS = [
  '# Tareas',
  '',
  '## Por hacer',
  '- [ ] Primera ➕ 2026-12-16',
  '- [x] Hecha ➕ 2026-12-16 ✅ 2026-12-16',
  '',
  '## Ideas para proyectos',
  '- [ ] Idea suelta',
  ''
].join('\n')

// Copia reducida de Por desglosar.md (lista con referencia de bloque al final)
const DESGLOSAR = ['# Por desglosar', '', '- [ ] LUNA ➕ 2026-12-16', '- [x] Series ✅ 2026-12-18', '', '^lista', ''].join('\n')

describe('formato', () => {
  it('fecha local AAAA-MM-DD', () => {
    assert.equal(todayISO(new Date(2026, 0, 5)), '2026-01-05')
  })
  it('tarea con fecha de creación y límite', () => {
    assert.equal(formatTask('  Comprar   pan ', { created: '2026-12-19', due: '2026-12-24' }), '- [ ] Comprar pan ➕ 2026-12-19 📅 2026-12-24')
    assert.equal(formatTask('Algo', { created: '2026-12-19' }), '- [ ] Algo ➕ 2026-12-19')
    assert.throws(() => formatTask('   '), { code: 'errEmptyTask' })
  })
})

describe('añadir tareas', () => {
  it('al final de la lista de «Por hacer», sin tocar otras secciones', () => {
    const lines = insertTask(TAREAS, '- [ ] Nueva', 'Por hacer').split('\n')
    assert.equal(lines[5], '- [ ] Nueva')
    assert.equal(lines[7], '## Ideas para proyectos')
    assert.equal(lines[8], '- [ ] Idea suelta')
  })
  it('sin sección: tras la última tarea, antes de ^lista', () => {
    const lines = insertTask(DESGLOSAR, '- [ ] Nueva').split('\n')
    assert.equal(lines[4], '- [ ] Nueva')
    assert.equal(lines[6], '^lista')
  })
  it('sección vacía: justo debajo del título', () => {
    const doc = '# T\n\n## Por hacer\n\n## Otra\n'
    assert.equal(insertTask(doc, '- [ ] Nueva', 'Por hacer').split('\n')[3], '- [ ] Nueva')
  })
  it('si la sección no existe, la crea al final', () => {
    const out = insertTask('# T\n', '- [ ] Nueva', 'Por hacer')
    assert.match(out, /## Por hacer\n- \[ \] Nueva\n$/)
  })
  it('respeta los saltos de línea de Windows', () => {
    const out = insertTask(TAREAS.replace(/\n/g, '\r\n'), '- [ ] Nueva', 'Por hacer')
    assert.equal(out.split('\r\n')[5], '- [ ] Nueva')
    assert.equal(out.includes('\n- [ ] Nueva\n'), false)
  })
})

describe('pendientes', () => {
  it('lista solo las abiertas con su línea', () => {
    const tasks = parseOpenTasks(TAREAS)
    assert.deepEqual(tasks.map(task => task.index), [3, 7])
    assert.equal(tasks[0].text, 'Primera ➕ 2026-12-16')
  })
  it('marcar como hecha añade ✅ y la fecha', () => {
    const [first] = parseOpenTasks(TAREAS)
    const lines = completeTask(TAREAS, first.index, first.line, '2026-12-20').split('\n')
    assert.equal(lines[3], '- [x] Primera ➕ 2026-12-16 ✅ 2026-12-20')
  })
  it('no marca nada si la línea cambió mientras tanto', () => {
    const [first] = parseOpenTasks(TAREAS)
    const changed = TAREAS.replace('Primera', 'Editada')
    assert.throws(() => completeTask(changed, first.index, first.line, '2026-12-20'), { code: 'errTaskChanged' })
  })
})
