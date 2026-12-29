'use strict'

const byId = id => document.getElementById(id)
const desk = byId('workspace')
const dialog = byId('dialog')
const deliveries = route.flatMap(stop => stop.deliveries)
const storageKey = 'typepost-journey-v1'
const scenes = ['coast', 'rail', 'town', 'night']
const escapeText = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const prose = text => escapeText(text).replace(/`([^`]+)`/g, '<code>$1</code>')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const photo = index => scenes[Math.floor(index / 4)]
const button = (action, label, glyph, css = '') =>
  `<button data-action="${action}" class="${css}">${glyph ? icon(glyph) : ''}${label}</button>`

function readSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (saved && Array.isArray(saved.delivered) && saved.drafts && typeof saved.drafts === 'object') return saved
  } catch { /* Private browsing can block storage. Continue in memory. */ }
  return { drafts: {}, delivered: [], sound: true, motion: !reduced.matches, writing: false }
}
const journey = readSave()
let current = deliveries.find(item => item.id === journey.current) || deliveries[0]
const bag = GameAnything.makeBag({
  containers: ['bag', 'delivered'].map(id => ({id, capacity: deliveries.length})),
  items: deliveries.map(({id}) => ({id, location: journey.delivered.includes(id) ? 'delivered' : 'bag'}))
})
function save() {
  journey.delivered = bag.snapshot().items.filter(item => item.location === 'delivered').map(item => item.id)
  journey.current = (won ? nextUnsent() : current).id
  try { localStorage.setItem(storageKey, JSON.stringify(journey)) }
  catch { byId('storageNotice').textContent = 'Saving is off in this browser. You can still play until you close this tab.' }
}
function delivered(item) { return journey.delivered.includes(item.id) }
function earned(stop) { return stop.deliveries.every(delivered) }
function totalAt(stop) { return stop.deliveries.filter(delivered).length }
function stopIndex() { return Number(current.id.split('.')[0]) - 1 }
function stopHere() { return route[stopIndex()] }
function deliveryNumber() { return stopHere().deliveries.indexOf(current) + 1 }
function stamp(index, description = '') {
  return `<span class="stamp" role="img" aria-label="${escapeText(description || route[index].place + ' postage stamp')}"><span style="--column:${index % 4};--row:${Math.floor(index / 4)}"></span></span>`
}
let audio
function clickSound(kind = 'pick') {
  if (!journey.sound || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
    const signal = audio.createOscillator()
    const level = audio.createGain()
    const now = audio.currentTime
    const success = kind === 'sent'
    signal.type = success ? 'sine' : 'triangle'
    signal.frequency.setValueAtTime(success ? 680 : 350, now)
    signal.frequency.exponentialRampToValueAtTime(success ? 1280 : 140, now + 0.06)
    level.gain.setValueAtTime(0.055, now)
    level.gain.exponentialRampToValueAtTime(0.0001, now + (success ? 0.38 : 0.085))
    signal.connect(level).connect(audio.destination)
    signal.start()
    signal.stop(now + 0.4)
  } catch { /* Sound is optional. */ }
}
function applyPreferences() {
  document.body.classList.toggle('still', !journey.motion)
  byId('sound').innerHTML = icon(journey.sound ? 'audio' : 'mute')
  byId('sound').title = journey.sound ? 'Mute sound' : 'Turn on sound'
  byId('sound').setAttribute('aria-pressed', String(journey.sound))
}

function paintCode(source) {
  const tokens = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\/\/[^\n]*|\b(?:const|let|while|for|in|of|if|else|throw|return|function|keyof|new|class|static|constructor|readonly|private|public|protected|interface|type|async|await|extends|infer|typeof|instanceof|abstract|implements|override|is|as|satisfies|switch|case|default|break|try|catch|export|import|from|declare)\b|\b(?:string|boolean|number|void|never|unknown|null|true|false|undefined|[0-9]+)\b)/g
  return source.split(tokens).map((text,index) => {
    if (index % 2 === 0) return escapeText(text)
    const role = /^["'`]/.test(text) ? 'string' : /^\/\//.test(text) ? 'comment'
      : /^(string|number|boolean|void|never|unknown|undefined|null|true|false|\d+)/.test(text) ? 'value' : 'keyword'
    return `<span class="${role}">${escapeText(text)}</span>`
  }).join('')
}

function codeRows(template, field = '') {
  return template.split('\n').map((line, index) =>
    `<div class="code-row"><span aria-hidden="true" class="number">${index + 1}</span><div>${line.split('§').map(paintCode).join(field)}</div></div>`
  ).join('')
}
let pending = false
let won = false
let drag
let visibleChoices = true
function greeting() {
  if (deliveryNumber() === 1) return stopHere().message
  return kitLines[stopIndex()][deliveryNumber()-2]
}
function instructions() {
  if (current.id === '1.1' && !visibleChoices) {
    return 'In TypeScript, we put quotes around text. Type Pip with a quote on each side in the gap, then send the letter.'
  }
  return current.goal
}

function renderLesson(item = current, focus = false) {
  drag?.dispose()
  current = item
  won = false
  visibleChoices = !!item.pieces && !journey.writing
  const stop = stopHere()
  const scene = photo(stopIndex())
  document.querySelector('main').classList.toggle('long', item.template.split('\n').length >= 5 || item.answer.length > 22 || item.template.length > 100)
  byId('landscape').style.backgroundImage = 'url("assets/' + scene + '.png")'
  byId('location').innerHTML = `<button data-action="stops">${icon('pin')}${stop.place}${icon('next')}</button><span>Delivery ${deliveryNumber()} of ${stop.deliveries.length}</span>${delivered(item) ? icon('check') : ''}`
  byId('title').textContent = item.title
  byId('goal').innerHTML = '<p></p>'
  byId('help').innerHTML = button('guide', 'Walk me through it', 'book', 'link')
  byId('speech').textContent = greeting()
  renderWorkbench()
  save()
  if (focus) {
    byId('title').focus({preventScroll: true})
    window.scrollTo(0, 0)
  }
}
function renderWorkbench() {
  drag?.dispose()
  byId('goal').firstElementChild.innerHTML = prose(instructions())
  const useArea = current.answer.length > 22 || current.answer.includes('\n')
  const attrs = 'id="answer" aria-label="Your TypeScript answer" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="1800"'
  const field = useArea ? `<textarea ${attrs} rows="${Math.min(current.answer.split('\n').length + 1, 7)}" placeholder="Type here"></textarea>`
    : `<input ${attrs} type="text" placeholder="${visibleChoices ? '…' : 'Type here'}">`
  desk.innerHTML = `<div class="editor" data-drop-id="answer">
    <div class="file"><b>TS</b>delivery.ts<button data-action="reset" title="Clear your answer" aria-label="Clear your answer">${icon('reset')}</button></div>
    <div class="code">${codeRows(current.template, field)}</div></div>
    <div class="pieces">${visibleChoices ? current.pieces.map((piece, index) =>
      `<button data-drag-id="${index}" data-action="piece" class="piece"><code>${escapeText(piece)}</code></button>`).join('')
      : current.pieces ? button('choices','Show pieces','code','link') : '<span class="writeNote">' + icon('edit') + 'Write your answer in the gap</span>'}</div>
    <div class="actions">${button('hint','Hint','hint','glass')}${button('send','Send letter','send','primary')}</div>`
  const answer = byId('answer')
  answer.value = typeof journey.drafts[current.id] === 'string' ? journey.drafts[current.id] : ''
  answer.addEventListener('input', () => updateAnswer(true))
  answer.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (!useArea || event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      submit()
    }
  })
  updateAnswer(false)
  const clearPreview = () => {
    document.querySelector('.ghost')?.remove()
    desk.classList.remove('dragging')
  }
  drag = GameAnything.dragPieces({
    root: desk,
    onPreview({id, x, y, target}) {
      let ghost = document.querySelector('.ghost')
      if (!ghost) {
        ghost = document.createElement('code')
        ghost.className = 'ghost'
        ghost.textContent = current.pieces[id]
        document.body.append(ghost)
      }
      ghost.style.transform = 'translate(' + (x + 8) + 'px,' + (y - 24) + 'px)'
      desk.classList.toggle('dragging', !!target)
    },
    onCancel: clearPreview,
    onDrop({id, x}) {
      clearPreview()
      if (x != null) choose(current.pieces[id])
    }
  })
}
function updateAnswer(edited) {
  const field = byId('answer')
  const answer = field.value
  if (current.id === '1.1') {
    const preview = new Map([
      ['"Pip"', 'I can read Pip on the envelope. Send it when you’re ready.'],
      ["'Pip'", 'I can read Pip on the envelope. Send it when you’re ready.'],
      ['Pip','Without quotes, I’ll look for a label named Pip. Do we have one?'],
      ['42','I see a number. Where should the name go?']
    ])
    byId('speech').textContent = preview.get(answer.trim()) || greeting()
  }
  field.style.setProperty('--chars', Math.max(answer.length + 2, visibleChoices ? 7 : 12))
  for (const piece of desk.querySelectorAll('.piece')) {
    piece.setAttribute('aria-pressed', String(piece.textContent === answer))
  }
  if (edited) {
    byId('goal').querySelector('.feedback')?.remove()
    field.removeAttribute('aria-invalid')
    journey.drafts[current.id] = answer
    save()
  }
}
function choose(piece) {
  if (pending || won) return
  byId('answer').value = piece
  updateAnswer(true)
  clickSound()
}
function feedback(message, detail = '') {
  byId('goal').querySelector('.feedback')?.remove()
  byId('goal').insertAdjacentHTML('beforeend', `<div role="alert" class="feedback">${prose(message)}${detail ? '<details><summary>TypeScript details</summary>' + escapeText(detail) + '</details>' : ''}</div>`)
  byId('answer').setAttribute('aria-invalid','true')
  byId('answer').focus({preventScroll: true})
  byId('answer').select()
  byId('goal').querySelector('.feedback').scrollIntoView({block:'nearest'})
}
function explainIssue(answer, result) {
  if (result.example) return feedback(result.example + ' ' + current.hint)
  if (current.id === '1.1') {
    if (answer === 'Pip') return feedback('Without quotes, TypeScript looks for a name called Pip. Put a quote on each side so it reads Pip as text.')
    if (answer === '42') return feedback('42 is a number. The letter needs a person’s name. Look for Pip between two quotes.')
  }
  if (result.issue === 'type') {
    const clue = result.code === 2304 && current.probe && stopIndex() === 0 ? 'TypeScript couldn’t find that name. Check the spelling and whether you need quotes.'
      : result.code === 1002 ? 'The text needs a matching quote at the other end.' : current.hint
    feedback(clue, 'Line ' + result.line + ' · ' + result.detail)
  } else if (result.issue === 'contract') feedback(current.hint, result.detail)
  else if (result.issue === 'output') {
    feedback('The sorter got `' + result.actual + '`. It needs `' + result.expected + '`. ' + current.hint)
  } else feedback(result.detail)
}
async function submit() {
  if (pending || won || dialog.open) return
  const answer = byId('answer').value.trim()
  if (!answer) return feedback(visibleChoices ? 'Pick a piece below the code, or type your own answer in the gap.' : 'Type your answer in the gap. For a first step, open Hint.')
  const send = desk.querySelector('[data-action="send"]')
  const label = send.innerHTML
  pending = true
  send.disabled = byId('answer').readOnly = true
  send.textContent = globalThis.checkerSource ? 'Checking…' : 'Loading checker…'
  const result = await checkDelivery(prepare(current,answer))
  pending = false
  send.disabled = byId('answer').readOnly = false
  send.innerHTML = label
  if (!result.ok) return explainIssue(answer, result)
  complete(answer, result)
}
function complete(answer, result) {
  won = true
  drag?.dispose()
  const stop = stopHere()
  const hadStamp = earned(stop)
  const moved = bag.move(current.id, 'delivered')
  delete journey.drafts[current.id]
  save()
  const newStamp = earned(stop) && !hadStamp
  const finished = journey.delivered.length === deliveries.length
  byId('speech').textContent = newStamp ? stop.postcard
    : current.id === '1.1' ? 'Pip saw his name and ran all the way down the lighthouse stairs.'
    : earned(stop) ? 'Another trip through ' + stop.place + '. Your stamp is in the book.'
    : (stop.deliveries.length - totalAt(stop)) === 1 ? 'One more delivery here and the stamp is yours.'
    : totalAt(stop) + ' of ' + stop.deliveries.length + ' letters delivered in ' + stop.place + '.'
  byId('title').textContent = finished ? 'Every letter made it home' : newStamp ? 'A stamp from ' + stop.place : 'Letter delivered'
  byId('goal').innerHTML = '<p>' + prose(current.explanation) + '</p>'
  byId('help').innerHTML = button('again', 'Replay delivery', 'reset', 'link')
  const action = finished ? button('album','View stamp book','album','primary') : button('next', newStamp ? 'Next stop' : 'Next delivery','arrow','primary')
  const output = current.probe ? '<div class="result"><span>Result</span><code>' + escapeText(result.actual) + '</code></div>' : ''
  desk.innerHTML = `<div class="editor receipt"><div class="file">${icon('check')}${current.probe ? 'Delivery checked' : 'Type checks passed'}</div><div class="code">${codeRows(prepare(current,answer).source)}</div>${output}</div>
  <div class="actions">${newStamp || finished ? stamp(stopIndex()) : button('map','Route map','map','glass')}${action}</div>`
  clickSound('sent')
  const flight = document.querySelector('.mail-flight')
  if (journey.motion && !reduced.matches && moved.changed) {
    flight.animate([{transform:'translate(0, 0) scale(.6)',opacity:0},{opacity:1,offset:.12},
      {transform:'translate(-8vw, -24vh) rotate(-13deg)',opacity:1,offset:.46},
      {transform:'translate(22vw, -51vh) rotate(12deg) scale(.2)',opacity:0}], {duration:1050,easing:'ease-in-out'})
  }
  desk.querySelector('.primary').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function nextUnsent() {
  const offset = deliveries.indexOf(current) + 1
  const remaining = deliveries.slice(offset).concat(deliveries.slice(0,offset))
  return remaining.find(item => !delivered(item)) || remaining[0]
}
function nextDelivery() { renderLesson(nextUnsent(), true) }
