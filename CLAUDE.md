# CLAUDE.md — Extensiones para navegadores

Reglas de código y estructura: ver `AGENTS.md`. Plan y estado: `docs/PLAN.md`.

## Flujo de trabajo
- Claude dirige; los pasos marcados `opencode` se delegan (skill `delegar-opencode`) y se validan (skill `validador`).
- Las tareas viven en `tasks/<FASE>-<NN>.md`; solo se generan las de la fase en curso.
- Antes de cualquier commit, Angel revisa los cambios. Los iconos necesitan su visto bueno.
- Sin deploy: las extensiones se cargan descomprimidas. Publicar en tiendas queda fuera de alcance.
