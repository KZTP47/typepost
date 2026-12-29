'use strict'

function drillHere() { return deliveries.find(item => item.id === journey.typing) }
function drillText(item) { return prepare(item, item.answer).source }

function renderTyping() {
  const item = drillHere()
  const stop = Number(item.id.split('.')[0]) - 1
  const target = drillText(item)
  showBrief({
    scene: photo(stop), title: item.title, list: 'All drills',
    status: journey.typed.length + ' of ' + deliveries.length + ' typed',
    speech: 'Type the whole program, spaces and all. Use Tab for two spaces. There’s no clock.',
    goal: `<div id="copyGuide"></div><p class="copyStatus" id="copyStatus"></p>`,
    help: button('recall',journey.recall ? 'Show model' : 'Hide model','book','link') +
      button('shuffle-drill','Shuffle','shuffle','link')
  })
  mountEditor({
    id: item.id, file: 'typing.ts', initial: '', typing: true,
    controls: button('drill-help','Explain','book','glass') + button('check-copy','Check typing','check','primary'),
    run: () => desk.querySelector('.workActions .primary').click(),
    onEdit: value => {
      const next = desk.querySelector('[data-action="next-drill"]')
      if (next) next.outerHTML = button('check-copy','Check typing','check','primary')
      showMatch(value, target)
    }
  })
}
function showMatch(value, target) {
  let index = 0
  while (index < value.length && value[index] === target[index]) index++
  const typo = index < value.length
  const model = byId('copyGuide')
  if (journey.recall) model.innerHTML = '<p>' + prose(drillHere().explanation) + '</p>'
  else {
    const next = target[index] === '\n' ? '↵\n' : target[index] === ' ' ? '·' : target[index] || ''
    model.innerHTML = `<div class="editor copyModel"><pre><span>${escapeText(target.slice(0,index))}</span><mark class="${typo ? 'typo' : ''}">${escapeText(next)}</mark>${escapeText(target.slice(index+1))}</pre></div>`
  }
  const lines = value.slice(0,index).split('\n')
  const where = 'Line ' + lines.length + ', column ' + (lines.at(-1).length + 1)
  const expected = target[index] === ' ' ? 'a space' : target[index] === '\n' ? 'a new line' : '“' + target[index] + '”'
  byId('copyStatus').textContent = typo ? where + (index === target.length ? ' · Remove the extra text.' : ' · Expected ' + expected)
    : index === target.length ? 'Perfect match. Check typing to finish.' : index + ' of ' + target.length + ' characters match'
  byId('copyStatus').classList.toggle('correction', typo)
  return index
}
function checkCopy() {
  const item = drillHere()
  const target = drillText(item)
  const field = byId('source')
  if (field.value !== target) {
    const at = showMatch(field.value,target)
    field.focus()
    field.setSelectionRange(at, at + 1)
    workMessage(at === field.value.length ? 'Keep going. There’s more to type.' : byId('copyStatus').textContent)
    return
  }
  const first = !journey.typed.includes(item.id)
  if (first) journey.typed.push(item.id)
  delete journey.code[item.id]
  save()
  byId('location').lastElementChild.textContent = journey.typed.length + ' of ' + deliveries.length + ' typed'
  byId('speech').textContent = journey.typed.length === deliveries.length ? 'You’ve typed every program on the island.' : 'Every character is in its place. Try the next one from memory.'
  desk.querySelector('[data-action="check-copy"]').outerHTML = button('next-drill','Next drill','arrow','primary')
  workMessage('Drill complete', true, '<p>' + prose(item.explanation) + '</p>')
  celebrate(first)
}
function showDrills() {
  showDialog('Typing drills', `<div class="summary"><span>Choose a whole program to type.</span><strong>${journey.typed.length} of ${deliveries.length}</strong></div>
    <div class="filters"><label>Stop<select id="drillStop"><option value="">All stops</option>
      ${route.map((stop, i) => `<option value="${i+1}">${i+1}. ${stop.place}</option>`).join('')}</select></label>
    ${statusFilter()}${button('shuffle-drill','Shuffle','shuffle','link')}</div><div id="drillList"></div>`)
  function filter() {
    const stop = byId('drillStop').value
    const list = deliveries.filter(item => (!stop || item.id.startsWith(stop + '.')) && matchesStatus(item.id, journey.typed))
    byId('drillList').innerHTML = list.map(item => practiceRow('drill', item, journey.typing, journey.typed,
      route[Number(item.id.split('.')[0]) - 1].topic, drillText(item).length + ' chars')).join('') || noMatches
  }
  dialog.querySelectorAll('select').forEach(select => { select.onchange = filter })
  filter()
}
function chooseDrill(id) {
  journey.typing = id
  openMode('typing')
}
function anotherDrill(shuffle) {
  chooseDrill(nextIn(deliveries, journey.typing, item => journey.typed.includes(item.id), shuffle).id)
}

const noMatches = '<p class="emptyList">Nothing matches. Try a different filter.</p>'
function statusFilter() {
  return `<label>Progress<select id="practiceStatus">
    <option value="">All</option><option value="open">Unfinished</option>
    <option value="draft">In progress</option><option value="done">Completed</option>
  </select></label>`
}
function matchesStatus(id, done) {
  const filter = byId('practiceStatus').value
  if (filter === 'done') return done.includes(id)
  if (filter === 'open') return !done.includes(id)
  if (filter === 'draft') return !done.includes(id) && !!journey.code[id]
  return true
}
function practiceRow(action, item, active, done, description, aside) {
  const complete = done.includes(item.id)
  const list = action === 'drill' ? deliveries : challenges
  const progress = complete ? 'Completed' : journey.code[item.id] ? 'In progress' : ''
  return `<button class="row practiceRow ${item.id === active ? 'here' : ''}" data-action="${action}" data-id="${item.id}">
    <span class="sequence ${complete ? 'done' : ''}">${complete ? icon('check') : list.indexOf(item)+1}</span>
    <span>${escapeText(item.title)}<small>${escapeText(description)}${progress ? ' · ' + progress : ''}</small></span>
    <span class="count">${aside}</span>${icon('next')}</button>`
}

// Use the local calendar date rather than elapsed hours. DST changes never
// skip a set and reopening the game gives the same three problems all day.
function dailySet(now = new Date()) {
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const day = date.toISOString().slice(0,10)
  const index = Math.floor(date.getTime() / 86400000)
  const items = ['Easy','Medium','Hard'].map((level,i) => {
    const pool = challenges.filter(item => item.difficulty === level)
    return pool[(index + i * 7) % pool.length]
  })
  const completed = items.map(item => item.id).filter(id => journey.solvedOn[id] === day)
  return {day, items, completed}
}
function refreshDaily() {
  const {completed} = dailySet()
  byId('dailyCount').textContent = completed.length + '/3'
  byId('dailyCount').parentElement.classList.toggle('finished', completed.length === 3)
}
function showDaily() {
  const {items, completed} = dailySet()
  refreshDaily()
  const date = new Date().toLocaleDateString(undefined, {weekday:'long', month:'long', day:'numeric'})
  const done = completed.length === 3
  const recent = journey.days.slice(-3).reverse().map(day => `<time>${escapeText(day)}</time>`).join('')
  showDialog('Daily deliveries', `<div class="summary"><span>${escapeText(date)}</span><strong>${completed.length} of 3 solved</strong></div>
    <p>${done ? 'Today’s mail is out. A fresh set arrives tomorrow.' : 'Submit all three today to earn a postmark. Replay an old solution or try a new one.'}</p>
    ${items.map(item => practiceRow('challenge', item, '', completed, item.topic, item.difficulty)).join('')}
    <div class="dailyFooter">${icon('calendar')} ${journey.days.length} daily ${journey.days.length === 1 ? 'postmark' : 'postmarks'} earned</div>
    ${recent ? `<div class="postmarks" aria-label="Recent postmarks">${recent}</div>` : ''}
    ${button('all-challenges','All challenges','list','link')}`)
}
window.addEventListener('focus', () => { if (journey) refreshDaily() })

function challengeHere() { return challenges.find(item => item.id === journey.challenge) }
function callText(problem, inputs) {
  return problem.name + '(' + inputs.map(value => JSON.stringify(value)).join(', ') + ')'
}
function renderChallenge() {
  const item = challengeHere()
  const index = challenges.indexOf(item)
  const solved = journey.solved.includes(item.id)
  const examples = item.cases.slice(0,2).map(example => `<div class="example">
    <code>${escapeText(callText(item,example.inputs))}</code>${icon('arrow')}<code>${escapeText(JSON.stringify(example.expected))}</code>
  </div>`).join('')
  showBrief({
    scene: scenes[Math.floor(index / 4) % scenes.length], title: item.title, list: 'All challenges',
    status: item.difficulty + ' · ' + item.topic,
    speech: solved ? 'You’ve solved this one. Try another approach or look up your last accepted code.'
      : 'Run the examples while you write. Submit when you’re ready for ' + (item.cases.length - 2) + ' more tests.',
    goal: `<p>${prose(item.goal)}</p>${examples}
      <details class="custom"><summary>Try your own input</summary>
      <label for="customArgs">Arguments as a JSON list</label>
      <input id="customArgs" spellcheck="false" maxlength="800" value="${escapeText(JSON.stringify(item.cases[0].inputs))}">
      ${button('run-custom','Run input','play','link')}</details>`,
    help: button('practice-hint','Hint','hint','link') + button('shuffle-challenge','Shuffle','shuffle','link') +
      button('daily','Daily','calendar','link mobileDaily') +
      (journey.accepted[item.id] ? button('accepted','Last accepted','check','link') : '')
  })
  mountEditor({
    id: item.id, file: item.name + '.ts', initial: item.starter,
    controls: button('examples','Run examples','play','glass') + button('submit-code','Submit','send','primary'),
    run: () => testChallenge('examples'), submit: () => testChallenge('submit-code')
  })
  byId('customArgs').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !pending) testChallenge('run-custom')
  })
}
function showChallenges() {
  const options = choices => choices.map(word => `<option>${word}</option>`).join('')
  showDialog('Code challenges', `<div class="summary"><span>Write a function and test it.</span><strong>${journey.solved.length} of ${challenges.length} solved</strong></div>
    <div class="filters">
      <label>Search<input type="search" id="query" placeholder="Name or topic"></label>
      <label>Difficulty<select id="level"><option value="">All</option>${options(['Easy','Medium','Hard'])}</select></label>
      <label>Topic<select id="topic"><option value="">All topics</option>${options([...new Set(challenges.map(q => q.topic))].sort())}</select></label>
      ${statusFilter()}
    </div>
    <div class="subBar"><span id="matches" role="status"></span>${button('daily','Daily set','calendar','link')}
      <button id="shuffleFilter" class="link">${icon('shuffle')}Shuffle</button></div>
    <div id="problemList"></div>`, true)
  let filtered
  function filter() {
    const query = byId('query').value.toLowerCase().trim()
    const level = byId('level').value
    const topic = byId('topic').value
    filtered = challenges.filter(item => (!level || item.difficulty === level) && (!topic || item.topic === topic) &&
      matchesStatus(item.id, journey.solved) && (item.title + ' ' + item.topic + ' ' + item.name).toLowerCase().includes(query))
    byId('matches').textContent = filtered.length + ' ' + (filtered.length === 1 ? 'match' : 'matches')
    byId('shuffleFilter').disabled = !filtered.length
    byId('problemList').innerHTML = filtered.map(item => practiceRow('challenge', item, journey.challenge, journey.solved, item.topic, item.difficulty)).join('') || noMatches
  }
  dialog.querySelectorAll('select,input').forEach(control => { control.oninput = filter })
  byId('shuffleFilter').onclick = () => anotherChallenge(true, filtered)
  filter()
}
function chooseChallenge(id) {
  journey.challenge = id
  openMode('challenges')
}
function anotherChallenge(shuffle, list = challenges) {
  chooseChallenge(nextIn(list, journey.challenge, item => journey.solved.includes(item.id), shuffle).id)
}
function showPracticeHint() {
  const item = challengeHere()
  showDialog('A hint from Kit', `<p>${prose(item.hint)}</p><p>Keep this signature</p>
    <div class="editor"><div class="code">${paintCode(item.signature)}</div></div>
    <div class="actions backupActions">${button('close','Try it','back','link')}${button('solution','See solution','code','glass')}</div>`)
}

async function testChallenge(action) {
  const item = challengeHere()
  const submit = action === 'submit-code'
  const custom = action === 'run-custom'
  let cases = submit ? item.cases : item.cases.slice(0,2)
  let contracts = item.contract
  if (custom) {
    try {
      const inputs = JSON.parse(byId('customArgs').value)
      if (!Array.isArray(inputs)) throw Error('Expected list')
      cases = [{inputs}]
      contracts += '\n' + callText(item, inputs)
    } catch { return workMessage('Use a JSON list with one entry per argument, such as ' + JSON.stringify(item.cases[0].inputs) + '.') }
  }
  const result = await runCode({cases, name:item.name, contracts}, action)
  if (!result) return
  const passed = result.results.filter(row => row.ok).length
  const rows = result.results.map((row,i) => {
    const call = callText(item,cases[i].inputs)
    return `<li class="${row.ok ? 'passed' : 'failed'}">${icon(row.ok ? 'check' : 'close')}
      <div><code>${escapeText(call)}</code>
      ${row.detail ? '<br>' + escapeText(row.detail) : ' returned <code>' + escapeText(row.actual) + '</code>'}
      ${row.expected ? '<br>Expected <code>' + escapeText(row.expected) + '</code>' : ''}
      ${row.log ? '<pre class="consoleOutput">' + escapeText(row.log) + '</pre>' : ''}</div></li>`
  }).join('')
  const reveal = !result.ok || custom || result.results.some(test => test.log)
  const detail = `<details class="testResults" ${reveal ? 'open' : ''}><summary>${custom ? 'Your input' : 'Test results'}</summary><ul>${rows}</ul></details>`
  if (!result.ok || !submit) {
    const label = custom ? (result.ok ? 'Program finished' : 'Check your program') :
      (result.ok ? 'Both examples passed. Submit to check every case.' : passed + ' of ' + cases.length + ' passed. Check the first mismatch.')
    return workMessage(label, result.ok, detail)
  }
  const first = !journey.solved.includes(item.id)
  if (first) journey.solved.push(item.id)
  journey.accepted[item.id] = byId('source').value
  journey.solvedOn[item.id] = dailySet().day
  const {day, items, completed} = dailySet()
  const postmark = completed.length === 3 && !journey.days.includes(day)
  if (postmark) journey.days.push(day)
  refreshDaily()
  save()
  if (!byId('help').querySelector('[data-action="accepted"]')) {
    byId('help').insertAdjacentHTML('beforeend',button('accepted','Last accepted','check','link'))
  }
  byId('speech').textContent = postmark ? 'All three daily deliveries made it. You earned today’s postmark.'
    : journey.solved.length + ' of ' + challenges.length + ' challenges solved. Your accepted code is saved with this problem.'
  const isDaily = items.includes(item)
  const next = isDaily && completed.length < 3 ? button('daily','Continue daily set','calendar','link') : button('next-challenge','Next challenge','arrow','link')
  workMessage('Accepted · ' + passed + ' of ' + cases.length + ' passed', true,
    `<div class="resultActions">${next}${button('solution','Compare solution','code','link')}</div>${detail}`)
  celebrate(first || postmark)
}

const practiceActions = {
  'check-copy': checkCopy,
  'next-drill': () => anotherDrill(false),
  'shuffle-drill': () => anotherDrill(true),
  drill: element => chooseDrill(element.dataset.id),
  'drill-help': () => displayCode('Read the program', drillHere().explanation, drillText(drillHere()), false),
  recall(element) {
    journey.recall = !journey.recall
    element.innerHTML = icon('book') + (journey.recall ? 'Show model' : 'Hide model')
    showMatch(byId('source').value, drillText(drillHere()))
    save()
  },
  daily: showDaily,
  'all-challenges': showChallenges,
  'practice-hint': showPracticeHint,
  solution: () => displayCode('One solution', challengeHere().hint, challengeHere().solution),
  accepted: () => displayCode('Last accepted', 'This version passed every case.', journey.accepted[journey.challenge]),
  'next-challenge': () => anotherChallenge(false),
  'shuffle-challenge': () => anotherChallenge(true),
  challenge: element => chooseChallenge(element.dataset.id),
  examples: () => testChallenge('examples'),
  'run-custom': () => testChallenge('run-custom'),
  'submit-code': () => testChallenge('submit-code')
}
