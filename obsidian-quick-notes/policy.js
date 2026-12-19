// Qué partes del baúl puede tocar la extensión. Todo lo que no esté aquí se rechaza
// antes de hacer ninguna petición, aunque la API key de Obsidian dé acceso a todo.

export const DEFAULT_POLICY = Object.freeze({
  // Carpetas donde se pueden crear notas (y sus subcarpetas)
  folders: ['001-CosasRandom', '006-SeriesYPeliculas', '007-Animes', '008-Libros'],
  // Archivos de tareas: solo se leen sus tareas y se añaden o marcan líneas
  taskFiles: [
    { path: '002-Tareas/00-Tareas.md', heading: 'Por hacer', label: 'Tareas' },
    { path: '002-Tareas/Por desglosar.md', heading: '', label: 'Por desglosar' }
  ]
})

const FORBIDDEN_CHARS = /[<>:"|?*\u0000-\u001f]/

// Devuelve la ruta limpia ('carpeta/nota.md') o null si es peligrosa o no válida
export function normalizePath (path) {
  if (typeof path !== 'string') return null
  const segments = path.trim().replace(/\\/g, '/').split('/').filter((segment, index, all) =>
    !(segment === '' && (index === 0 || index === all.length - 1)))
  if (segments.length === 0) return null
  for (const segment of segments) {
    const clean = segment.trim()
    if (clean === '' || clean !== segment) return null
    if (clean === '.' || clean === '..' || clean.startsWith('.')) return null
    if (FORBIDDEN_CHARS.test(clean)) return null
  }
  return segments.join('/')
}

function insideFolder (path, folder) {
  return path === folder || path.startsWith(`${folder}/`)
}

// op: 'list' (ver subcarpetas), 'create' (nota nueva), 'read' y 'write' (archivos de tareas)
export function canAccess (path, op, policy = DEFAULT_POLICY) {
  const clean = normalizePath(path)
  if (!clean) return false
  if (policy.taskFiles.some(file => file.path === clean)) return op === 'read' || op === 'write'
  const folder = policy.folders.find(name => insideFolder(clean, name))
  if (!folder) return false
  if (op === 'list') return true
  if (op === 'create') return clean !== folder && clean.toLowerCase().endsWith('.md')
  return false
}

// Convierte un título en un nombre de archivo válido en Windows y en Obsidian
export function noteFileName (title) {
  const clean = String(title ?? '')
    .replace(/[<>:"/\\|?*#^[\]\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .slice(0, 120)
    .trim()
  return clean === '' ? null : `${clean}.md`
}

// Lee la política guardada en las opciones, descartando lo que no sea válido
export function parsePolicy (raw) {
  const folders = (Array.isArray(raw?.folders) ? raw.folders : [])
    .map(normalizePath)
    .filter(Boolean)
  const taskFiles = (Array.isArray(raw?.taskFiles) ? raw.taskFiles : [])
    .map(file => ({
      path: normalizePath(file?.path),
      heading: String(file?.heading ?? '').trim(),
      label: String(file?.label ?? '').trim()
    }))
    .filter(file => file.path && file.path.toLowerCase().endsWith('.md'))
    .map(file => ({ ...file, label: file.label || file.path.split('/').pop().replace(/\.md$/i, '') }))
  return { folders, taskFiles }
}
