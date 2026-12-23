# AGENTS.md — Extensiones para navegadores

Monorepo de extensiones Manifest V3 para navegadores Chromium; cada carpeta de `extensions/` es una extensión que se carga descomprimida.

## Stack
- JavaScript sin compilación, HTML y CSS. Sin frameworks ni librerías.
- Tests: `node:test` + `node:assert/strict` (sin dependencias). Los scripts clásicos se cargan en `tests/load-classic.mjs`.
- Comandos: `npm test` y `npm run check`.

## Estructura
- `extensions/<extensión>/manifest.json`, `README.md`, `icons/` (`icon.png` de 512 px como origen + PNG 16/32/48/128). Los iconos los aprueba Angel.
- Lógica pura en archivos aparte (`logic.js`, `routing.js`, `policy.js`, `tasks.js`): sin DOM ni `chrome.*`, con tests en `tests/`.
- Los content scripts son scripts clásicos que dejan su API en `globalThis.__<nombre>`; las páginas de la extensión (popup, opciones) pueden usar módulos ES.
- Una extensión no puede importar archivos de otra carpeta: cada una es autocontenida.
- Los `README.md` (el de la raíz y el de cada extensión) se escriben en **inglés**.
- Textos que ve el usuario: nunca escritos en el código, sino en `_locales/en` y `_locales/es` (`chrome.i18n`, `default_locale: "en"`). En las páginas, `data-i18n` / `data-i18n-placeholder` y `i18n.js`; en el código puro, errores con `code` (`err…`) que traduce la interfaz. `npm run check` comprueba que las claves existen en los dos idiomas.

## Rendimiento (prioridad)
- Si algo se puede hacer con CSS, se hace con CSS (`run_at: document_start`).
- Nada de `MutationObserver` sobre todo el documento sin agrupar los cambios (`requestIdleCallback`/microtareas).
- Permisos mínimos: `activeTab` antes que permisos de host; nada de `<all_urls>`.
- Sin peticiones a servidores propios ni de terceros, salvo la web en la que actúa la extensión.

## Reglas
1. Haz **solo** lo que pide la tarea y toca **solo** los archivos de "Archivos a modificar".
   Si necesitas tocar otro, para y devuelve `ESTADO: bloqueado` explicando por qué.
2. **No instales ni quites dependencias** salvo que la tarea lo diga.
3. Estilo existente: comillas simples, sin punto y coma, 2 espacios. Código en inglés; comentarios en español; textos visibles en `_locales`.
4. Nada de `console.log` de depuración, tests desactivados ni código muerto.
5. Antes de terminar ejecuta `npm test` y `npm run check` una sola vez; si fallan, corrige y repite.
6. No hagas commits (los hace el director tras validar).
7. No hagas peticiones a internet.
8. Nada sensible en el repo: rutas locales, nombres de máquina o de usuario del sistema, credenciales (`.env`, claves, tokens), documentos personales ni logs. Sí se permite la autoría (nombre del autor y créditos).

## Respuesta final
Termina SIEMPRE con este bloque exacto:

```
ESTADO: hecho | bloqueado
ARCHIVOS: <lista de archivos creados/modificados>
TESTS: <resultado de npm test y npm run check>
NOTAS: <dudas, decisiones tomadas o motivo del bloqueo; "ninguna" si no hay>
```
