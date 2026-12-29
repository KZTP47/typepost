'use strict'

// Keep the original key so deployed copies can pick up existing route saves.
const storageKey = 'typepost-journey-v1'
const codeLimit = 12000
const programLimit = 24
const modes = ['route', 'typing', 'challenges', 'sorter', 'projects', 'playground']

function newJourney() {
  return {
    version: 2, savedAt: 0, mode: 'route', current: deliveries[0].id,
    drafts: {}, delivered: [], sound: true, motion: !reduced.matches, writing: false,
    typing: deliveries[0].id, typed: [], recall: false,
    challenge: challenges[0].id, solved: [], accepted: {}, solvedOn: {}, days: [],
    sorter: {round: 0, cleared: 0, perfect: false},
    project: projects[0].id, steps: {}, code: {},
    program: 0, programs: []
  }
}

// Rebuild from known IDs and plain values. Never run or insert imported code as markup.
function parseJourney(text, importing = false) {
  let data = JSON.parse(text)
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  const require = condition => { if (!condition) throw Error('Invalid Typepost save') }
  require(record(data))
  if (importing && data.format === 'typepost') {
    require(data.version === 2 && data.journey?.version === 2)
    data = data.journey
  }
  require(record(data) && (!Object.hasOwn(data, 'version') || [1, 2].includes(data.version)))
  const fresh = newJourney()
  const legacy = data.version !== 2
  const routes = deliveries.map(item => item.id)
  const problems = challenges.map(item => item.id)
  const builds = projects.map(item => item.id)
  const textFits = (value, limit) => typeof value === 'string' && value.length <= limit
  const date = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
  function ids(list, allowed) {
    require(Array.isArray(list))
    if (importing) require(list.every(id => allowed.includes(id)))
    return allowed.filter(id => list.includes(id))
  }
  function entries(values, allowed, valid) {
    require(record(values))
    const result = {}
    for (const [id, value] of Object.entries(values)) {
      if (allowed.includes(id) && valid(value, id)) result[id] = value
      else if (importing) throw Error('Unknown or invalid entry')
    }
    return result
  }
  function pick(value, allowed, fallback) {
    if (importing) require(allowed.includes(value))
    return allowed.includes(value) ? value : fallback
  }

  fresh.delivered = ids(data.delivered, routes)
  fresh.drafts = entries(data.drafts, routes, value => textFits(value, 1800))
  const next = routes.find(id => !fresh.delivered.includes(id)) || routes[0]
  fresh.current = pick(data.current, routes, next)
  for (const key of ['sound', 'motion', 'writing', 'recall']) {
    if (typeof data[key] === 'boolean') fresh[key] = data[key]
    else if (importing && (!legacy || Object.hasOwn(data, key))) throw Error('Invalid preference')
  }
  if (legacy) return fresh

  if (Number.isSafeInteger(data.savedAt) && data.savedAt > 0) fresh.savedAt = data.savedAt
  fresh.mode = pick(data.mode, modes, fresh.mode)
  fresh.typing = pick(data.typing, routes, fresh.typing)
  fresh.challenge = pick(data.challenge, problems, fresh.challenge)
  fresh.project = pick(data.project, builds, fresh.project)
  fresh.typed = ids(data.typed, routes)
  fresh.solved = ids(data.solved, problems)
  fresh.accepted = entries(data.accepted, problems, value => textFits(value, codeLimit))
  fresh.solvedOn = entries(data.solvedOn, problems, date)
  require(Array.isArray(data.days) && data.days.length <= 36500 && data.days.every(date))
  fresh.days = [...new Set(data.days)]
  fresh.steps = entries(data.steps, builds, (count, id) =>
    Number.isInteger(count) && count >= 0 && count <= projects.find(project => project.id === id).steps.length)
  const {round, cleared, perfect} = data.sorter ?? fresh.sorter
  require(Number.isSafeInteger(round) && round >= 0 && round < 1e9 && typeof perfect === 'boolean')
  require(Number.isInteger(cleared) && cleared >= Number(perfect) && cleared <= round + Number(perfect))
  fresh.sorter = {round, cleared, perfect}
  fresh.code = entries(data.code, [...routes, ...problems, ...builds,'sorter'], value => textFits(value, codeLimit))
  require(Array.isArray(data.programs) && data.programs.length <= programLimit)
  fresh.programs = data.programs.map(program => {
    require(record(program) && textFits(program.name, 50) && program.name.trim() && textFits(program.code, codeLimit))
    return {name: program.name, code: program.code}
  })
  require(Number.isInteger(data.program) && data.program >= 0 && data.program < Math.max(1, fresh.programs.length))
  fresh.program = data.program
  return fresh
}

// localStorage gives an immediate, synchronous checkpoint, even on a quick reload.
// IndexedDB is independent and can still work when localStorage is read-only or full.
const progressStore = (() => {
  const recoveryKey = storageKey + '-recovery'
  let primary, database, blocked = false, conflict = false
  let status = '', notice = '', writeNumber = 0

  function report(label, message = '') {
    if (status === label && notice === message) return
    status = label
    notice = message
    const caption = byId('saveStatus')
    if (caption) {
      caption.textContent = status
      caption.parentNode.title = status === 'Save' ? 'Save progress' : status + ' · Save progress'
      caption.parentNode.setAttribute('aria-label',caption.parentNode.title)
      caption.parentNode.classList.toggle('attention', !!notice)
    }
    byId('storageNotice').textContent = notice
  }

  function connect() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('typepost-progress', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('backups')
      request.onerror = request.onblocked = () => reject(Error('Unavailable'))
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close()
        resolve(request.result)
      }
    })
  }
  function backup(value, db = database) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('backups', value ? 'readwrite' : 'readonly')
      const store = transaction.objectStore('backups')
      const request = value ? store.put(value, storageKey) : store.get(storageKey)
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = transaction.onerror = () => reject(Error('Storage failed'))
    })
  }
  function read(text) {
    try { return text && parseJourney(text) } catch { return null }
  }
  async function loadBackup(hasLocal) {
    // A cold browser profile can take seconds to initialize IndexedDB. A slow
    // read is not a missing save. Let the player opt out of waiting explicitly.
    let timer
    const skip = new Promise(resolve => {
      timer = setTimeout(() => {
        byId('landscape').style.backgroundImage = 'url("assets/coast.png")'
        byId('speech').textContent = 'I’m checking this browser for your latest save.'
        byId('title').textContent = 'Opening your progress'
        byId('goal').textContent = hasLocal
          ? 'You can continue with the local copy. The backup might have newer changes.'
          : 'Wait for the backup or play in this tab without saving to the browser.'
        const start = document.createElement('button')
        start.className = 'glass'
        start.textContent = hasLocal ? 'Use local copy' : 'Play without saving'
        start.onclick = () => resolve(null)
        desk.replaceChildren(start)
      }, 1200)
    })
    const fetchCopy = async () => {
      const db = await connect()
      return {db, copy:await backup(undefined, db)}
    }
    try {
      const loaded = await Promise.race([fetchCopy(), skip])
      database = loaded?.db
      if (!loaded && !hasLocal) blocked = true
      return loaded?.copy
    } finally { clearTimeout(timer) }
  }
  async function open() {
    let second
    try {
      primary = localStorage.getItem(storageKey)
      second = localStorage.getItem(recoveryKey)
    } catch { blocked = true }
    let data = read(primary) || read(second)
    try {
      const copy = await loadBackup(!!data)
      // If the player cleared both keys intentionally, don't resurrect a mirror.
      // A standalone IndexedDB save, however, may be the only copy they have.
      const fallback = read(copy?.text)
      if (fallback && (blocked || (!data && (primary || second)) ||
        (!copy.mirror && (!data || fallback.savedAt > data.savedAt)))) data = fallback
    } catch { database = null }

    if (!data && (primary || second)) {
      report('Check save', 'This save could not be read. Import a backup or start a new draft to save again.')
      return newJourney()
    }
    if (blocked && !data) {
      report('Save', database ? 'Using backup storage in this browser. You can also export JSON.'
        : 'Saving is off in this browser. Export JSON before closing the tab.')
      return newJourney()
    }
    const result = data || newJourney()
    if (blocked) report('Saved', 'Using backup storage in this browser. You can also export JSON.')
    else if (primary !== JSON.stringify(result)) await write(result)
    else report('Saved')
    return result
  }
  function warnConflict() {
    conflict = true
    report('Check save', 'Another tab changed this save. Export this tab’s progress before reloading.')
  }
  async function write(state, flush = false) {
    const number = ++writeNumber
    if (conflict) return false
    state.savedAt = Date.now()
    const text = JSON.stringify(state)
    if (!blocked) {
      try {
        if (localStorage.getItem(storageKey) !== primary) {
          warnConflict()
          return false
        }
        localStorage.setItem(storageKey, text)
        primary = text
        if (localStorage.getItem(storageKey) !== text) throw Error('Write failed')
        try { localStorage.setItem(recoveryKey, text) } catch { /* The primary copy fits. */ }
        if (database) {
          const mirror = backup({text, mirror:true}).catch(() => { /* The synchronous save was verified. */ })
          if (flush) await mirror
        }
        if (number === writeNumber && !conflict) report('Saved')
        return true
      } catch { /* Try the independent store below. */ }
    }
    if (database) {
      try {
        report('Saving…', 'Using backup storage in this browser. You can also export JSON.')
        await backup({text, mirror:false})
        if (number === writeNumber) report('Saved', 'Using backup storage in this browser. You can also export JSON.')
        return true
      } catch { /* Never give a false saved indication. */ }
    }
    if (number === writeNumber) report('Export', 'Browser saving failed. Export JSON before closing this tab.')
    return false
  }
  window.addEventListener('storage', event => {
    if (event.key === storageKey && event.newValue !== primary) warnConflict()
  })
  return {open, write, get status() { return status }, get notice() { return notice }}
})()
