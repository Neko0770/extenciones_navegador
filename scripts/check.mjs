// Comprobaciones sin dependencias: manifiestos válidos, archivos referenciados que existen,
// JavaScript que compila y nada sensible (rutas locales, claves) en el repo.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const EXTENSIONS_DIR = join(ROOT, 'extensions')
const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', '.superpowers'])
const TEXT_EXTENSIONS = new Set(['.js', '.mjs', '.json', '.css', '.html', '.md', '.yml', '.yaml', '.txt', ''])
const problems = []

function walk (dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) files.push(...walk(join(dir, entry.name)))
    } else {
      files.push(join(dir, entry.name))
    }
  }
  return files
}

function expectFile (extension, file, from) {
  if (!existsSync(join(EXTENSIONS_DIR, extension, file))) problems.push(`${extension}: falta ${file} (lo usa ${from})`)
}

// ---------- Extensiones (una carpeta por extensión dentro de extensions/) ----------
const extensions = readdirSync(EXTENSIONS_DIR, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(join(EXTENSIONS_DIR, entry.name, 'manifest.json')))
  .map(entry => entry.name)

for (const extension of extensions) {
  let manifest
  try {
    manifest = JSON.parse(readFileSync(join(EXTENSIONS_DIR, extension, 'manifest.json'), 'utf8'))
  } catch (error) {
    problems.push(`${extension}: manifest.json no es JSON válido (${error.message})`)
    continue
  }
  if (manifest.manifest_version !== 3) problems.push(`${extension}: manifest_version debe ser 3`)
  for (const key of ['name', 'version', 'description']) {
    if (!manifest[key]) problems.push(`${extension}: falta "${key}" en manifest.json`)
  }
  if (!existsSync(join(EXTENSIONS_DIR, extension, 'README.md'))) problems.push(`${extension}: falta README.md`)

  const referenced = []
  if (manifest.background?.service_worker) referenced.push([manifest.background.service_worker, 'background'])
  for (const script of manifest.content_scripts || []) {
    for (const file of [...(script.js || []), ...(script.css || [])]) referenced.push([file, 'content_scripts'])
  }
  for (const [size, file] of Object.entries(manifest.icons || {})) referenced.push([file, `icons.${size}`])
  for (const [size, file] of Object.entries(manifest.action?.default_icon || {})) referenced.push([file, `action.default_icon.${size}`])
  for (const page of [manifest.action?.default_popup, manifest.options_ui?.page, manifest.options_page]) {
    if (!page) continue
    referenced.push([page, 'manifest'])
    const html = existsSync(join(EXTENSIONS_DIR, extension, page)) ? readFileSync(join(EXTENSIONS_DIR, extension, page), 'utf8') : ''
    for (const match of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) referenced.push([match[1], page])
  }
  for (const [file, from] of referenced) expectFile(extension, file, from)
}

// ---------- JavaScript que compila ----------
const allFiles = walk(ROOT)
for (const file of allFiles.filter(name => ['.js', '.mjs'].includes(extname(name)))) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' })
  } catch (error) {
    problems.push(`${relative(ROOT, file)}: no compila\n${String(error.stderr).trim()}`)
  }
}

// ---------- Nada sensible ----------
const SENSITIVE = [
  [/[A-Za-z]:\\+Users\\+/i, 'ruta local de Windows'],
  [/\/(?:home|Users)\/[A-Za-z0-9._-]+\//, 'ruta local de Linux o macOS'],
  [/Bearer\s+[A-Za-z0-9._-]{20,}/, 'token Bearer'],
  [/api[_-]?key["']?\s*[:=]\s*["'][A-Za-z0-9._-]{16,}["']/i, 'API key'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'clave privada'],
  [/\b\d{8}[A-HJ-NP-TV-Z]\b/, 'posible DNI']
]
for (const file of allFiles) {
  if (file === fileURLToPath(import.meta.url)) continue
  if (!TEXT_EXTENSIONS.has(extname(file)) || statSync(file).size > 1_000_000) continue
  const text = readFileSync(file, 'utf8')
  for (const [pattern, what] of SENSITIVE) {
    if (pattern.test(text)) problems.push(`${relative(ROOT, file)}: parece contener ${what}`)
  }
}

if (problems.length > 0) {
  console.error(`✗ ${problems.length} problema(s):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`✓ ${extensions.length} extensiones correctas: ${extensions.join(', ')}`)
