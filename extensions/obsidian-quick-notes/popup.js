// Ventana de la extensión: nota nueva, tarea nueva y lista de pendientes para marcarlas
import { createClient } from './api.js'
import { baseUrl, loadSettings } from './settings.js'
import { completeTask, formatTask, insertTask, parseOpenTasks, todayISO } from './tasks.js'

const { t } = globalThis.__i18n
const $ = selector => document.querySelector(selector)
const status = $('#status')
let client = null
let settings = null

function say (message, kind = 'info') {
  status.textContent = message
  status.dataset.kind = kind
}

function errorText (error) {
  return error?.code ? t(error.code, error.params) : error?.message || t('errUnknown')
}

function option (value, text) {
  const element = document.createElement('option')
  element.value = value
  element.textContent = text
  return element
}

async function init () {
  settings = await loadSettings()
  $('#open-options').addEventListener('click', event => {
    event.preventDefault()
    chrome.runtime.openOptionsPage()
  })
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    tab.addEventListener('click', () => showTab(tab.dataset.tab))
  }
  if (!settings.apiKey) {
    say(t('needApiKey'), 'error')
    for (const form of document.querySelectorAll('form')) form.inert = true
    return
  }
  client = createClient({ baseUrl: baseUrl(settings), apiKey: settings.apiKey, policy: settings.policy })

  const folderSelect = $('#note select[name="folder"]')
  for (const folder of settings.policy.folders) folderSelect.append(option(folder, folder))
  folderSelect.addEventListener('change', () => loadSubfolders(folderSelect.value))
  if (settings.policy.folders.length > 0) loadSubfolders(settings.policy.folders[0])

  for (const select of [$('#task select[name="file"]'), $('#todo-file')]) {
    settings.policy.taskFiles.forEach((file, index) => select.append(option(String(index), file.label)))
  }
  $('#todo-file').addEventListener('change', loadTodo)
  $('#note').addEventListener('submit', saveNote)
  $('#task').addEventListener('submit', saveTask)
}

function showTab (name) {
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    tab.setAttribute('aria-selected', String(tab.dataset.tab === name))
  }
  for (const panel of document.querySelectorAll('.panel')) panel.hidden = panel.id !== name
  say('')
  if (name === 'todo' && client) loadTodo()
}

async function loadSubfolders (folder) {
  const list = $('#subfolders')
  list.replaceChildren()
  try {
    for (const name of await client.listFolders(folder)) list.append(option(name, name))
  } catch {
    // Sin lista de subcarpetas se puede escribir la ruta a mano
  }
}

async function currentPage () {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  return tab?.url?.startsWith('http') ? { url: tab.url, title: tab.title || tab.url } : null
}

async function saveNote (event) {
  event.preventDefault()
  const form = event.currentTarget
  const data = new FormData(form)
  const subfolder = String(data.get('subfolder') || '').trim()
  const folder = subfolder ? `${data.get('folder')}/${subfolder}` : String(data.get('folder'))
  let text = String(data.get('body') || '').trim()
  if (data.get('link')) {
    const page = await currentPage()
    if (page) text += `${text ? '\n\n' : ''}[${page.title.replace(/[[\]]/g, '')}](${page.url.replace(/[()\s]/g, encodeURIComponent)})`
  }
  try {
    say(t('saving'))
    const path = await client.createNote(folder, String(data.get('title')), `${text}\n`)
    form.reset()
    say(t('noteSaved', [path]), 'ok')
  } catch (error) {
    say(errorText(error), 'error')
  }
}

async function saveTask (event) {
  event.preventDefault()
  const form = event.currentTarget
  const data = new FormData(form)
  const file = settings.policy.taskFiles[Number(data.get('file'))]
  if (!file) return
  try {
    const line = formatTask(String(data.get('text')), { created: todayISO(), due: String(data.get('due') || '') })
    say(t('adding'))
    const { text, etag } = await client.readFile(file.path)
    await client.writeFile(file.path, insertTask(text, line, file.heading), etag)
    form.reset()
    say(t('taskAdded', [file.label]), 'ok')
  } catch (error) {
    say(errorText(error), 'error')
  }
}

async function loadTodo () {
  const file = settings.policy.taskFiles[Number($('#todo-file').value)]
  const list = $('#todo-list')
  list.replaceChildren()
  if (!file) return
  try {
    say(t('loading'))
    const { text } = await client.readFile(file.path)
    const tasks = parseOpenTasks(text)
    for (const task of tasks) list.append(todoItem(file, task))
    say(tasks.length === 0 ? t('noOpenTasks') : '')
  } catch (error) {
    say(errorText(error), 'error')
  }
}

function todoItem (file, task) {
  const item = document.createElement('li')
  const label = document.createElement('label')
  const box = document.createElement('input')
  box.type = 'checkbox'
  box.addEventListener('change', () => markDone(file, task, box))
  label.append(box, ` ${task.text}`)
  item.append(label)
  return item
}

async function markDone (file, task, box) {
  box.disabled = true
  try {
    const { text, etag } = await client.readFile(file.path)
    await client.writeFile(file.path, completeTask(text, task.index, task.line, todayISO()), etag)
    box.closest('li').classList.add('done')
    say(t('taskDone'), 'ok')
  } catch (error) {
    box.checked = false
    box.disabled = false
    say(errorText(error), 'error')
  }
}

init()
