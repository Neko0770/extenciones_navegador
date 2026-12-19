# Notas rápidas a Obsidian (Obsidian quick notes)

Creates notes and tasks in your Obsidian vault from the browser, and marks open tasks as done.
**It can only touch the folders and lists you allow.**

## What it does
- **Note** (Nota): title, text and, if you want, the link of the page you're on. It's saved as
  `Folder/Title.md`; if that file already exists, as `Title (2).md` (it never overwrites).
- **Task** (Tarea): added at the end of the list in the Tasks plugin format:
  `- [ ] text ➕ 2026-12-19` (plus `📅 date` if you give it a due date).
- **Open tasks** (Pendientes): lists the open tasks and, when you tick them, leaves them as `- [x] … ✅ date`.

## Vault access
By default:
- New notes in `001-CosasRandom`, `006-SeriesYPeliculas`, `007-Animes` and `008-Libros` (and their subfolders).
- In `002-Tareas`, only `00-Tareas.md` (section "Por hacer") and `Por desglosar.md`: view, add and tick tasks.
- Nothing else: not `Desglosadas/`, not `Hechas/`, not the rest of the vault. It doesn't read or change existing notes either.

You can change this in the extension's settings. The extension itself enforces the limit before every request,
because the plugin's API key gives access to the whole vault.

## Installation
1. In Obsidian, install and enable the **Local REST API** community plugin.
2. Choose how to connect:
   - **HTTP** (simplest): turn on the HTTP server in the plugin's settings (port 27123).
     It only listens on your own computer.
   - **HTTPS** (port 27124): install the plugin's certificate as trusted in Windows.
3. Load the extension unpacked, open its **Settings** (Ajustes), paste the plugin's API key and click
   **Test connection** (Probar conexión).

Obsidian has to be open for it to work.

## Permissions
- `storage`: the settings, only in this browser (the API key isn't synced).
- `activeTab`: reading the current tab's title and address when adding its link.
- `127.0.0.1:27123` and `127.0.0.1:27124`: talking to Obsidian on your own computer. It doesn't talk to any other site.
