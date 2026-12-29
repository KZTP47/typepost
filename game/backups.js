'use strict'

function downloadFile(filename, contents, type) {
  const url = URL.createObjectURL(new Blob([contents], {type}))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function progressSummary(data) {
  const finished = projects.filter(project => data.steps[project.id] === project.steps.length).length
  return `<dl class="saveSummary">
    <div><dt>Letters delivered</dt><dd>${data.delivered.length} / ${deliveries.length}</dd></div>
    <div><dt>Typing drills</dt><dd>${data.typed.length} / ${deliveries.length}</dd></div>
    <div><dt>Challenges solved</dt><dd>${data.solved.length} / ${challenges.length}</dd></div>
    <div><dt>Perfect sorting shifts</dt><dd>${data.sorter.cleared}</dd></div>
    <div><dt>Daily postmarks</dt><dd>${data.days.length}</dd></div>
    <div><dt>Projects built</dt><dd>${finished} / ${projects.length}</dd></div>
    <div><dt>Playground programs</dt><dd>${data.programs.length}</dd></div>
  </dl>`
}

let importCandidate, beforeImport
function showSave(message = '') {
  importCandidate = null
  const label = progressStore.status === 'Saved'
    ? 'Saved in this browser at ' + new Date(journey.savedAt).toLocaleTimeString()
    : progressStore.status
  showDialog('Save progress', `<div class="saveLine">
    <strong>${escapeText(label)}</strong>${button('save-now','Save now','save','glass')}
  </div>
  ${progressStore.notice ? `<p class="feedback">${escapeText(progressStore.notice)}</p>` : ''}
  ${progressSummary(journey)}
  <p>Autosave is specific to this browser and site. Export a copy with your drafts, stamps, programs and settings to keep it safe or move it to another device.</p>
  <div class="actions backupActions">
    ${button('export-json','Export JSON','download','primary')}
    ${button('import-json','Import JSON','upload','glass')}
    <input id="importFile" type="file" accept=".json,application/json" hidden>
  </div>
  <div id="saveMessage" role="status">${escapeText(message)}</div>
  ${beforeImport ? button('undo-import','Restore progress from before import','reset','link') : ''}`)
  byId('importFile').addEventListener('change', previewImport)
}
function exportProgress() {
  const now = new Date().toISOString()
  const file = 'typepost-' + now.slice(0, 19).replaceAll(':', '-') + '.json'
  const contents = JSON.stringify({format: 'typepost', version: 2, exportedAt: now, journey}, null, 2)
  downloadFile(file, contents, 'application/json')
  byId('saveMessage').textContent = 'Requested download of ' + file
}
async function previewImport(event) {
  const input = event.target
  const file = input.files[0]
  if (!file) return
  input.value = ''
  const message = byId('saveMessage')
  message.textContent = 'Reading backup…'
  if (file.size > 32 * 1024 * 1024) {
    message.textContent = 'That file is over 32 MB. Choose a Typepost JSON backup.'
    return
  }
  try {
    const data = parseJourney(await file.text(), true)
    if (!input.isConnected || !dialog.open) return
    confirmImport(data, file.name)
  } catch {
    message.textContent = 'This file is not a supported Typepost save. Your progress is unchanged.'
  }
}
function confirmImport(data, name) {
  importCandidate = data
  showDialog('Replace progress?', `<p class="filename">${escapeText(name)}</p>
    ${progressSummary(data)}
    <p>This will replace all progress, drafts, programs and settings in this tab and update the browser save if available. You can export your current progress first.</p>
    ${button('export-json','Export current progress','download','link')}
    <div id="saveMessage" role="status"></div>
    <div class="actions backupActions">${button('saves','Cancel',null,'glass')}${button('replace-save','Replace progress','upload','primary')}</div>`)
}
async function replaceProgress() {
  if (!importCandidate) return
  const state = importCandidate
  importCandidate = null
  beforeImport = journey
  pending = true
  const stored = await progressStore.write(state, true)
  pending = false
  restoreJourney(state)
  showSave(stored ? 'Progress restored and saved in this browser.' : 'Restored in this tab only. Export JSON to keep this progress.')
}

async function saveNow() {
  const message = byId('saveMessage')
  message.textContent = 'Saving…'
  const saved = await save(true)
  if (dialog.open && message.isConnected) showSave(saved ? 'Saved just now.' : 'Export JSON to keep this progress.')
}

const backupActions = {
  saves: () => showSave(),
  'save-now': saveNow,
  'export-json': exportProgress,
  'import-json': () => byId('importFile').click(),
  'replace-save': replaceProgress,
  'undo-import': () => confirmImport(beforeImport, 'Progress before your last import')
}
