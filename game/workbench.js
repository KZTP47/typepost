'use strict'

const main = document.querySelector('main')
let editorSession
function updateModeBar() {
  stopFrames()
  stopSorting()
  editorSession?.resize?.disconnect()
  main.classList.remove('expanded')
  main.classList.toggle('writing', journey.mode !== 'route')
  for (const tab of document.querySelectorAll('[data-mode]')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.mode === journey.mode))
  }
  refreshDaily()
}

function openMode(mode, focus = true, persist = true) {
  if (dialog.open) dialog.close()
  if (mode === 'route') {
    return renderLesson(deliveries.find(item => item.id === journey.current), focus, persist)
  }
  drag?.dispose()
  won = false
  journey.mode = mode
  updateModeBar()
  main.classList.add('long')
  const render = {typing: renderTyping, challenges: renderChallenge, sorter: renderSorter, projects: renderProject, playground: renderPlayground}
  render[mode]()
  if (persist) save()
  if (focus) {
    byId('title').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}

function showBrief({scene, title, list, status, speech, goal, help}) {
  byId('landscape').style.backgroundImage = 'url("assets/' + scene + '.png")'
  byId('location').innerHTML = button('catalog', list + icon('next'), 'list') + '<span>' + escapeText(status) + '</span>'
  byId('title').textContent = title
  byId('speech').textContent = speech
  byId('goal').innerHTML = goal
  byId('help').innerHTML = help
}

function smallButton(action, name, glyph) {
  return `<button data-action="${action}" title="${name}" aria-label="${name}">${icon(glyph)}</button>`
}

// One real textarea owns the selection, clipboard, undo history and IME. The
// noninteractive layer behind it draws the same text with syntax colors.
function mountEditor({id, file, initial, controls, run, submit, onEdit, typing = false, extra = ''}) {
  const values = id ? journey.code : journey.programs[journey.program]
  const key = id || 'code'
  const source = values[key] ?? initial
  editorSession = {initial, run, submit, typing, onEdit}
  desk.innerHTML = `<div class="editor programEditor">
    <div class="file"><b>TS</b><span>${escapeText(file)}</span>
      ${extra}${smallButton('reset-code','Reset code','reset')}${smallButton('expand','Expand editor','expand')}
    </div>
    <div class="source">
      <div class="textLayers">
        <div class="highlight" aria-hidden="true"></div>
        <textarea id="source" aria-label="TypeScript editor" aria-describedby="shortcuts" spellcheck="false"
          autocomplete="off" autocapitalize="off" autocorrect="off" wrap="soft" maxlength="${codeLimit}"
          rows="${typing ? Math.min(12, Math.max(4, source.split('\n').length + 1)) : 10}"></textarea>
      </div>
    </div>
  </div>
  <div class="editBar"><span id="shortcuts">Ctrl + Enter to ${typing ? 'check' : 'run'} · Esc then Tab to leave</span>
    <span id="cursor"></span></div>
  <div class="actions workActions">${controls}</div>
  <div id="workResult" role="status"></div>`
  const field = byId('source')
  field.value = source
  const highlight = desk.querySelector('.highlight')
  function sync() {
    // Keep wrapping identical when a scrollbar appears or the editor resizes.
    highlight.style.right = (field.offsetWidth - field.clientWidth) + 'px'
    highlight.scrollTop = field.scrollTop
  }
  function position() {
    const lines = field.value.slice(0,field.selectionStart).split('\n')
    byId('cursor').textContent = 'Ln ' + lines.length + ', Col ' + (lines.at(-1).length + 1)
  }
  function paint() {
    const lines = field.value.split('\n')
    highlight.innerHTML = lines.map((line,i) =>
      `<div class="syntaxLine" data-line="${i+1}">${line ? paintCode(line) : '<br>'}</div>`).join('')
    position()
    sync()
  }
  field.addEventListener('input', () => {
    values[key] = field.value
    paint()
    byId('workResult').replaceChildren()
    field.removeAttribute('aria-invalid')
    onEdit?.(field.value)
    save()
  })
  field.addEventListener('scroll', sync)
  for (const event of ['keyup', 'click', 'select']) field.addEventListener(event, position)
  field.addEventListener('keydown', handleCodeKey)
  editorSession.resize = new ResizeObserver(sync)
  editorSession.resize.observe(field)
  paint()
  onEdit?.(source, true)
}

function insertText(field, text) {
  if (field.value.length - (field.selectionEnd - field.selectionStart) + text.length > field.maxLength) return
  // Native insertion keeps Tab and auto-indentation in the browser undo stack.
  if (!document.execCommand('insertText', false, text)) {
    field.setRangeText(text, field.selectionStart, field.selectionEnd, 'end')
    field.dispatchEvent(new Event('input'))
  }
}

function handleCodeKey(event) {
  if (pending || dialog.open || event.isComposing) return
  const field = event.target
  if (event.key === 'Escape') {
    editorSession.releaseTab = true
    if (main.classList.contains('expanded')) toggleEditorSize()
    return
  }
  if (event.key === 'Tab' && (editorSession.releaseTab || event.shiftKey)) {
    editorSession.releaseTab = false
    return
  }
  editorSession.releaseTab = false
  const command = event.ctrlKey || event.metaKey
  if (command && event.key === 'Enter') {
    event.preventDefault()
    if (event.shiftKey && editorSession.submit) editorSession.submit()
    else editorSession.run()
  } else if (command && event.key.toLowerCase() === 's') {
    event.preventDefault()
    showSave()
    saveNow()
  } else if (!command && !event.altKey && event.key === 'Tab') {
    event.preventDefault()
    insertText(field,'  ')
  } else if (!command && !event.altKey && event.key === 'Enter') {
    const line = field.value.slice(0,field.selectionStart).split('\n').at(-1)
    const indent = line.match(/^[ \t]*/)[0] + (/[\[{(]\s*$/.test(line) ? '  ' : '')
    if (indent && !editorSession.typing) {
      event.preventDefault()
      insertText(field,'\n' + indent)
    }
  }
}

function toggleEditorSize() {
  const expanded = main.classList.toggle('expanded')
  const control = desk.querySelector('[data-action="expand"]')
  control.title = expanded ? 'Restore editor' : 'Expand editor'
  control.setAttribute('aria-label', control.title)
  control.setAttribute('aria-pressed', String(expanded))
  byId('source').focus({preventScroll:true})
  window.scrollTo(0,0)
}

function setSource(text) {
  dialog.close()
  const field = byId('source')
  field.focus()
  field.select()
  insertText(field,text)
}

function confirmEdit(title, description, label, apply) {
  showDialog(title, `<p>${escapeText(description)}</p>
    <div class="actions backupActions">${button('close','Cancel',null,'glass')}
    <button id="confirmEdit" class="primary">${escapeText(label)}</button></div>`)
  byId('confirmEdit').onclick = () => { dialog.close(); apply() }
}

function displayCode(title, description, source, allowUse = true) {
  showDialog(title, `<p>${prose(description)}</p>
    <div class="editor"><div class="code">${codeRows(source)}</div></div>
    <div class="actions backupActions">${button('close','Back to code','back','link')}
      ${allowUse ? '<button id="useSource" class="glass">' + icon('edit') + 'Use this code</button>' : ''}
    </div>`, true)
  if (allowUse) byId('useSource').onclick = () => {
    const currentText = byId('source').value
    if (currentText && currentText !== editorSession.initial && currentText !== source) {
      confirmEdit('Replace your code?', 'This replaces the current draft with the example.', 'Replace code', () => setSource(source))
    } else setSource(source)
  }
}

function workMessage(message, success = false, content = '') {
  const result = byId('workResult')
  result.innerHTML = `<div class="${success ? 'success' : 'feedback'}">${success ? icon('check') : ''}<span>${escapeText(message)}</span></div>${content}`
  if (result.getBoundingClientRect().top > innerHeight - 80) result.scrollIntoView({block:'nearest'})
}
async function runCode(task, action) {
  if (pending || dialog.open) return
  const field = byId('source')
  if (!field.value.trim()) {
    workMessage('Write some TypeScript first. You can open an example for help.')
    field.focus()
    return
  }
  const button = main.querySelector('[data-action="' + action + '"]')
  const original = button.innerHTML
  const resultArea = byId('workResult')
  resultArea.textContent = ''
  pending = field.readOnly = true
  const controls = main.querySelectorAll('.workActions button, [data-action="run-custom"]')
  controls.forEach(button => { button.disabled = true })
  button.textContent = globalThis.checkerSource ? 'Running…' : 'Loading…'
  const result = await checkDelivery({...task, source: field.value})
  pending = field.readOnly = false
  controls.forEach(button => { button.disabled = false })
  button.innerHTML = original
  if (result.issue) {
    const detail = result.issue === 'type' ? 'Line ' + result.line + ' · ' + result.detail
      : result.issue === 'contract' ? 'Check the function name and signature. ' + result.detail : result.detail
    field.setAttribute('aria-invalid','true')
    workMessage(detail)
    return
  }
  return result
}

function nextIn(list, id, done, shuffled = false) {
  const index = list.findIndex(item => item.id === id)
  const rest = index < 0 ? list : list.slice(index + 1).concat(list.slice(0, index))
  const fresh = rest.filter(item => !done(item))
  const choices = fresh.length ? fresh : rest
  return choices[shuffled ? Math.floor(Math.random() * choices.length) : 0] || list[0]
}

const workbenchActions = {
  mode: element => {
    const mode = element.dataset.mode
    if (journey.mode !== mode) openMode(mode)
    else workbenchActions.catalog()
  },
  catalog: () => ({route: showMap, typing: showDrills, challenges: showChallenges, sorter: showSorterGuide, projects: showProjects, playground: showPrograms})[journey.mode](),
  expand: toggleEditorSize,
  'reset-code': () => {
    confirmEdit('Reset code?', 'This replaces the current draft with its starting code. Completed work still counts.', 'Reset code',
      () => setSource(editorSession.initial))
  }
}
