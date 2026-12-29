'use strict'

function showDialog(title, body, wide = false) {
  dialog.classList.toggle('wide', wide)
  dialog.innerHTML = `<div class="dialogBar"><h2 id="dialogTitle">${title}</h2><button class="close" data-action="close" aria-label="Close">${icon('close')}</button></div><div class="dialogBody">${body}</div>`
  if (!dialog.open) dialog.showModal()
  dialog.querySelector('.close').focus({preventScroll:true})
  dialog.scrollTop = 0
}
function showMap() {
  let content = `<div class="summary"><span>Choose any stop</span><strong>${journey.delivered.length} of ${deliveries.length} delivered</strong></div>`
  const labels = ['First steps', 'Everyday TypeScript', 'Advanced TypeScript', 'Type system mastery']
  content += '<div class="routes">'
  for (const [region, scene] of scenes.entries()) {
    if (!route[4*region]) continue
    content += `<section><h3 style="background-image:url(assets/${scene}.png)">${labels[region]}</h3>`
    for (let index = region * 4; index < region * 4 + 4; index++) {
      const stop = route[index]
      if (!stop) continue
      content += `<button data-action="stops" data-index="${index}" class="row ${index === stopIndex() ? 'here' : ''}">
        <span class="sequence">${earned(stop) ? icon('check') : index + 1}</span><span>${stop.place}<small>${stop.topic}</small></span>
        <span class="count">${totalAt(stop)}/${stop.deliveries.length}</span>${icon('next')}</button>`
    }
    content += '</section>'
  }
  showDialog('Route map', content + '</div>', true)
}
function showStop(index) {
  const stop = route[index]
  showDialog(stop.place, `<div class="subBar">${button('map','Route map','back','link')}<strong>${stop.topic}</strong></div>` +
    stop.deliveries.map((item, i) => `<button data-action="visit" data-id="${item.id}" class="row ${current === item ? 'here' : ''}">
    <span class="sequence">${i+1}</span>${item.title}<span class="count">${delivered(item) ? 'Delivered' : current === item ? 'Here' : ''}</span>${icon(delivered(item) ? 'check' : 'next')}</button>`).join(''))
}
function showAlbum() {
  const completed = route.filter(earned).length
  const line = completed === route.length ? 'The whole island wrote back.' : 'Finish a stop to keep its stamp and read the reply.'
  showDialog('Stamp book', `<div class="summary"><span>${line}</span><strong>${completed} of ${route.length}</strong></div><div class="album">` +
    route.map((stop, index) => `<button class="collectible ${earned(stop) ? 'earned' : ''}" data-action="postcard" data-index="${index}">
      ${stamp(index)}<b>${stop.place}</b><small>${earned(stop) ? 'Read reply' : totalAt(stop) + ' of ' + stop.deliveries.length}</small></button>`).join('') + '</div>' +
    button('daily','Daily postmarks · ' + journey.days.length,'calendar','link'), true)
}
function showPostcard(index) {
  const stop = route[index]
  if (!earned(stop)) return showStop(index)
  showDialog(stop.place, `<div class="postcard">${stamp(index)}<p>${stop.postcard}</p></div>
    <div class="actions">${button('album','Stamp book','back','link')}<button class="glass" data-action="stops" data-index="${index}">Replay deliveries</button></div>`)
}
function showSettings() {
  function setting(key, text) {
    return `<label class="setting">${text}<input type="checkbox" data-setting="${key}" ${journey[key] ? 'checked' : ''}></label>`
  }
  showDialog('Settings', setting('sound','Sound effects') + setting('motion','Mail, sorting and picture animations') + setting('writing','Hide suggested pieces') +
    `<p>Press Enter to send a single line or Ctrl + Enter (Command + Enter on Mac) for several lines.</p>
    ${button('saves','Save progress or transfer JSON','save','link')}`)
}
function explain(reveal = false) {
  const sample = prepare(current,current.answer).source
  const code = reveal ? codeRows(sample) : codeRows(current.template, '<span class="gap">your answer</span>')
  const step = walkthroughs[current.id]
  const trace = !reveal && step ? '<p><strong>Follow one example</strong><br>' + prose(step) + '</p>' : ''
  const task = current.probe ? 'I’ll run the finished code and check what it produces.' : 'I’ll ask TypeScript to check the types. There’s no need to run the code for this one.'
  showDialog(reveal ? 'One way to write it' : 'Reading the code',
    `<p>${prose(reveal ? current.explanation : instructions())}</p><div class="editor"><div class="code">${code}</div></div>
    ${trace}<p>${prose(reveal ? current.hint : current.explanation)}</p>
    <p>${reveal ? task : 'You can try as many times as you like. ' + (current.pieces && visibleChoices ? 'Select a piece or drag it to the code, then choose Send letter.' : 'Write in the gap, then choose Send letter.')}</p>
    <div class="actions">${button('close','Back to letter','back','link')}${reveal ? button('fill','Use this example','edit','glass') : button('reveal','See example','code','glass')}</div>`)
}
function hint() {
  showDialog('A hint from Kit', `<p>${prose(current.hint)}</p>
    <div class="actions">${button('close','Try it','back','link')}${button('reveal','See example','code','glass')}</div>`)
}

const actions = {
  ...backupActions,
  ...workbenchActions,
  ...practiceActions,
  ...sorterActions,
  ...studioActions,
  map: showMap,
  album: showAlbum,
  postcard: element => showPostcard(Number(element.dataset.index)),
  sound() {
    journey.sound = !journey.sound
    applyPreferences()
    save()
    clickSound()
  },
  settings: showSettings,
  stops: element => showStop(Number(element.dataset.index ?? stopIndex())),
  visit(element) {
    dialog.close()
    renderLesson(deliveries.find(item => item.id === element.dataset.id), true)
  },
  close: () => dialog.close(),
  hint,
  guide: () => explain(),
  reveal: () => explain(true),
  fill() {
    dialog.close()
    choose(current.answer)
    byId('answer').focus()
  },
  choices() { visibleChoices = true; renderWorkbench() },
  piece(element) { choose(current.pieces[Number(element.dataset.dragId)]) },
  reset() { choose(''); byId('answer').focus() },
  send: submit,
  again: () => renderLesson(current, true),
  next: nextDelivery
}
document.addEventListener('click', event => {
  const element = event.target.closest('button[data-action]')
  if (!element || !journey || pending) return
  actions[element.dataset.action](element)
})
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect()
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close()
})
dialog.addEventListener('change', event => {
  const key = event.target.dataset.setting
  if (!key) return
  journey[key] = event.target.checked
  applyPreferences()
  if (key === 'motion') {
    if (!journey.motion) sortAnimation?.finish()
    updatePlayback()
  }
  if (key === 'writing' && !won && journey.mode === 'route') {
    visibleChoices = !!current.pieces && !journey.writing
    renderWorkbench()
  }
  if (key === 'sound') clickSound()
  save()
})
progressStore.open().then(restoreJourney)
