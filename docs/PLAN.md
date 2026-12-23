# PLAN — Extensiones para navegadores

## Objetivo
Extensiones propias y ligeras para Vivaldi (y el resto de navegadores Chromium) que sustituyen a las de la tienda:
No Sponsor, Volume Boost, YouTube Custom y Notas rápidas a Obsidian (Ambient light, aparcada: se usa la original). Terminado = las cuatro
funcionando en Vivaldi, con `.validar` y la CI en verde.

## Entorno y restricciones
- Entorno: Windows (Vivaldi).
- Stack: Manifest V3, JavaScript sin compilación, `node:test` para la lógica.
- Restricciones: sin dependencias, permisos mínimos, nada sale del navegador, repo público sin datos sensibles.

## Fuera de alcance
- Firefox y Safari (solo Chromium).
- Publicar en la Chrome Web Store.
- Roblox Stats (se queda fuera del repo de momento).

## Fases

### F1 — Base, No Sponsor y Volume Boost (estado: en curso)
| Paso | Título | Ejecutor | Estado | Criterio de aceptación |
|------|--------|----------|--------|------------------------|
| F1-01 | Estructura del repo, `.validar`, CI y `scripts/check.mjs` | director | hecho | `npm test` y `npm run check` en verde |
| F1-02 | No Sponsor (CSS para Google, Startpage y Amazon) | director | hecho | Sin bloques patrocinados en google.es, startpage.com ni en las búsquedas de amazon.es |
| F1-03 | Volume Boost (activeTab + Web Audio con limitador) | director | hecho | x5 en YouTube y Twitch; el segundo clic vuelve a x1 |
| F1-04 | Iconos | Angel | hecho | Los 4 iconos son de Angel y están aprobados |
| F1-99 | Prueba manual de la fase | Angel | pendiente | Probado en Vivaldi |

### F2 — YouTube Custom (estado: en curso)
| Paso | Título | Ejecutor | Estado | Criterio de aceptación |
|------|--------|----------|--------|------------------------|
| F2-01 | Lógica pura: filtros, canales, pistas de audio y subtítulos | director | hecho | Tests de `tests/youtube-custom.test.mjs` en verde |
| F2-02 | CSS: Shorts, menú lateral, sección «Tú» | director | hecho | Sin Shorts en Inicio ni en el menú; sin «Explorar», «Más de YouTube», «Historial de denuncias» ni pie del menú |
| F2-03 | Mundo aislado: filtros de Inicio, «Tú» plegada, canales → Vídeos, modo oscuro, títulos originales | director | hecho | Comportamiento descrito en `extensions/youtube-custom/README.md` |
| F2-04 | Mundo de la página: audio, subtítulos, título del vídeo y menús del reproductor | director | hecho | Inglés original / español según el vídeo; subtítulos en español |
| F2-05 | Página de opciones | director | hecho | Cada opción se puede desactivar |
| F2-99 | Prueba manual de la fase | Angel | pendiente | Probado en Vivaldi con vídeos en inglés, español y otro idioma |

### F3 — Notas rápidas a Obsidian (estado: en curso)
| Paso | Título | Ejecutor | Estado | Criterio de aceptación |
|------|--------|----------|--------|------------------------|
| F3-01 | Política de acceso (carpetas permitidas y listas de tareas) | director | hecho | Tests de `tests/obsidian-policy.test.mjs` en verde |
| F3-02 | Tareas con el formato del plugin Tasks | director | hecho | Tests de `tests/obsidian-tasks.test.mjs` en verde |
| F3-03 | Cliente de Local REST API | director | hecho | Tests de `tests/obsidian-api.test.mjs` en verde |
| F3-04 | Popup (nota, tarea, pendientes) y ajustes | director | hecho | Se crea una nota y una tarea en el baúl |
| F3-99 | Prueba manual de la fase | Angel | pendiente | Probado con Obsidian abierto y Local REST API |

### F4 — Ambient light (estado: aparcada; Angel usa la original de la Chrome Web Store)
| Paso | Título | Ejecutor | Estado | Criterio de aceptación |
|------|--------|----------|--------|------------------------|
| F4-01 | Medir el consumo de la original y probar sus ajustes de calidad | Angel | pendiente | Cifras de CPU/RAM con el Administrador de tareas de Vivaldi |
| F4-02 | Decidir: ajustes de la original o versión recortada (MIT, citando el original) | director | pendiente | Decisión registrada en el baúl |
| F4-99 | Prueba manual de la fase | Angel | pendiente | Mismo efecto, menos consumo |

## Registro
- 2026-12-19: plan creado; F1, F2 y F3 escritas a la vez, pendientes de la revisión de Angel antes del primer commit.
- 2026-12-19: repo creado en GitHub (`Neko0770/extenciones_navegador`, vacío, remoto `origin`); iconos de Angel para No Sponsor, Volume Boost y YouTube Custom.
- 2026-12-19: icono de Angel para Notas rápidas a Obsidian; los 4 iconos aprobados. Primer commit preparado (autor Angel, coautor Claude).
- 2026-12-19: YouTube Custom quita también «Historial de denuncias» y el pie del menú; el desplegable de «Tú» pasa a ser un botón «Mostrar/Ocultar» visible junto al título.
- 2026-12-19: No Sponsor 1.1.0 añade Startpage (el buscador de Angel). Ambient light: Angel vuelve a usar la original de la Chrome Web Store, así que la F4 queda aparcada.
- 2026-12-19: las extensiones pasan a `extensions/<extensión>/` y los README se escriben en inglés (los textos de las extensiones siguen en español).
- 2026-12-22: YouTube cambia su menú lateral (todo en una sección; «Explorar» y «Más de YouTube» juntos en «Más»; «Tú» con flecha propia). YouTube Custom 1.1.0: oculta «Más» sin vaciar el menú y pliega «Tú» con la flecha de YouTube (sin botón propio).
- 2026-12-22: textos de las extensiones en inglés y español con `chrome.i18n` (`_locales/en` por defecto); `npm run check` revisa las claves.
