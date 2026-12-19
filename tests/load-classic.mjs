// Carga un script clásico (de los que usan las extensiones) en un contexto aislado
// y devuelve el objeto que deja en globalThis.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

export function loadClassic (relativePath, globalName) {
  const file = fileURLToPath(new URL(`../${relativePath}`, import.meta.url))
  const context = vm.createContext({ URL, URLSearchParams })
  vm.runInContext(readFileSync(file, 'utf8'), context, { filename: file })
  return context[globalName]
}
