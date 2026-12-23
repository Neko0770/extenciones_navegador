// Lectura y edición de tareas con el formato del plugin Tasks de Obsidian:
// - [ ] texto ➕ 2026-12-19 📅 2026-12-24   →   - [x] texto ➕ 2026-12-19 ✅ 2026-12-20

const TASK_LINE = /^\s*[-*] \[[ xX]\]/
const OPEN_TASK = /^\s*[-*] \[ \] (.*)$/
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/

// Error con código: la interfaz lo traduce con _locales
function taskError (code) {
  const error = new Error(code)
  error.code = code
  return error
}

export function todayISO (date = new Date()) {
  const pad = number => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function formatTask (text, { created, due } = {}) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (clean === '') throw taskError('errEmptyTask')
  let line = `- [ ] ${clean}`
  if (created) line += ` ➕ ${created}`
  if (due) line += ` 📅 ${due}`
  return line
}

function splitLines (doc) {
  const eol = doc.includes('\r\n') ? '\r\n' : '\n'
  return { eol, lines: doc.split(/\r?\n/) }
}

// Añade la tarea al final de la lista de la sección indicada (o del archivo si no hay sección).
// Si la sección no existe, la crea al final.
export function insertTask (doc, taskLine, heading = '') {
  const { eol, lines } = splitLines(String(doc ?? ''))
  let start = 0
  let end = lines.length
  if (heading) {
    start = lines.findIndex(line => {
      const match = HEADING.exec(line)
      return match && match[2].trim().toLowerCase() === heading.trim().toLowerCase()
    })
    if (start === -1) {
      while (lines.length > 0 && lines[lines.length - 1].trim() === '') lines.pop()
      lines.push('', `## ${heading}`, taskLine, '')
      return lines.join(eol)
    }
    const level = HEADING.exec(lines[start])[1].length
    end = lines.findIndex((line, index) => {
      if (index <= start) return false
      const match = HEADING.exec(line)
      return match && match[1].length <= level
    })
    if (end === -1) end = lines.length
  }
  let insertAt = -1
  for (let index = start; index < end; index++) {
    if (TASK_LINE.test(lines[index])) insertAt = index + 1
  }
  if (insertAt === -1) insertAt = heading ? start + 1 : lastContentLine(lines) + 1
  lines.splice(insertAt, 0, taskLine)
  return lines.join(eol)
}

function lastContentLine (lines) {
  for (let index = lines.length - 1; index >= 0; index--) {
    if (lines[index].trim() !== '') return index
  }
  return -1
}

export function parseOpenTasks (doc) {
  const { lines } = splitLines(String(doc ?? ''))
  const tasks = []
  lines.forEach((line, index) => {
    const match = OPEN_TASK.exec(line)
    if (match) tasks.push({ index, line, text: match[1].trim() })
  })
  return tasks
}

// Marca como hecha la tarea de la línea `index`, comprobando que no ha cambiado desde que se leyó
export function completeTask (doc, index, expectedLine, date) {
  const { eol, lines } = splitLines(String(doc ?? ''))
  if (lines[index] !== expectedLine || !OPEN_TASK.test(expectedLine)) {
    throw taskError('errTaskChanged')
  }
  lines[index] = `${expectedLine.replace(/\[ \]/, '[x]').trimEnd()} ✅ ${date}`
  return lines.join(eol)
}
