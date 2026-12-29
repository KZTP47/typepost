'use strict'

// Rebuild the same shift after a reload without storing any executable rules.
const binNames = {boat:'Boat', rail:'Rail', hold:'Hold'}
const parcelTypes = `type Parcel = {
  kg: number;
  stamps: number;
  fragile: boolean;
  express: boolean;
  shore: "north" | "south";
};
type Bin = "boat" | "rail" | "hold";`
const sorterContract = parcelTypes + '\nconst checkSort: (parcel: Parcel) => Bin = sortMail;'
const sorterStarter = `// Return "boat", "rail" or "hold".
function sortMail(parcel: Parcel): Bin {
  return "boat";
}`

function sortingShift(round) {
  const turn = Math.floor(round / 8)
  const limit = 3 + turn % 7
  const cost = 2 + turn % 4
  const shore = turn % 2 ? 'south' : 'north'
  const other = shore === 'north' ? 'south' : 'north'
  const rules = [
    ['Ferry ramp', `Send parcels weighing up to ${limit} kg by boat. Send heavier ones by rail.`,
      'Read `parcel.kg` and compare it with the weight limit. An exact fit goes by boat.',
      `return parcel.kg <= ${limit} ? "boat" : "rail";`,
      p => p.kg <= limit ? 'boat' : 'rail'],
    ['Handle with care', `Hold fragile parcels. Everything else goes by ${shore === 'north' ? 'rail' : 'boat'}.`,
      'Check `parcel.fragile` before you choose a vehicle.',
      `return parcel.fragile ? "hold" : "${shore === 'north' ? 'rail' : 'boat'}";`,
      p => p.fragile ? 'hold' : shore === 'north' ? 'rail' : 'boat'],
    ['Shore express', `Use the boat for express mail or parcels headed to the ${shore} shore. Use rail for everything else.`,
      'Join the express and shore checks with `||`. Either reason is enough.',
      `if (parcel.express || parcel.shore === "${shore}") return "boat";
  return "rail";`,
      p => p.express || p.shore === shore ? 'boat' : 'rail'],
    ['Postage inspection', `Hold parcels with fewer than ${cost} stamps. Of the rest, send fragile ones by boat and the others by rail.`,
      'Return early for missing postage. Then choose a vehicle using the fragile flag.',
      `if (parcel.stamps < ${cost}) return "hold";
  return parcel.fragile ? "boat" : "rail";`,
      p => p.stamps < cost ? 'hold' : p.fragile ? 'boat' : 'rail'],
    ['Fast track', `Express mail always goes by rail. Otherwise, hold parcels over ${limit} kg and put the rest on the boat.`,
      'Test `parcel.express` first. The weight rule only applies to ordinary mail.',
      `if (parcel.express) return "rail";
  return parcel.kg > ${limit} ? "hold" : "boat";`,
      p => p.express ? 'rail' : p.kg > limit ? 'hold' : 'boat'],
    ['Storm warning', `Hold fragile parcels going to the ${shore} shore. Send all other ${shore} parcels by rail and all ${other} parcels by boat.`,
      'First handle every parcel for the unaffected shore. Only then check for fragile items.',
      `if (parcel.shore === "${other}") return "boat";
  return parcel.fragile ? "hold" : "rail";`,
      p => p.shore === other ? 'boat' : p.fragile ? 'hold' : 'rail'],
    ['Weigh and pay', `Charge one stamp per ${cost} kg, rounded up. Hold underpaid mail. Send paid express mail by rail and the rest by boat.`,
      'Use `Math.ceil` after dividing the weight by the number of kilograms per stamp.',
      `const due = Math.ceil(parcel.kg / ${cost});
  if (parcel.stamps < due) return "hold";
  return parcel.express ? "rail" : "boat";`,
      p => p.stamps < Math.ceil(p.kg / cost) ? 'hold' : p.express ? 'rail' : 'boat'],
    ['Night dispatch', `Hold mail with fewer than ${cost} stamps or fragile parcels over ${limit} kg. Send the remaining ${shore} mail by boat and ${other} mail by rail.`,
      'Group the two reasons for holding a parcel. Weight only matters if the item is fragile.',
      `const heavy = parcel.kg > ${limit};
  if (parcel.stamps < ${cost} || (parcel.fragile && heavy)) return "hold";
  return parcel.shore === "${shore}" ? "boat" : "rail";`,
      p => p.stamps < cost || (p.fragile && p.kg > limit) ? 'hold' : p.shore === shore ? 'boat' : 'rail']
  ]
  const [title, goal, hint, body, destination] = rules[round % rules.length]
  const solution = 'function sortMail(parcel: Parcel): Bin {\n  ' + body + '\n}'
  const cases = Array.from({length:8}, (_,index) => {
    const i = (index * 5 + round + turn) % 8
    const parcel = {
      kg: [limit,limit+1,1,limit+4,limit-1,limit+2,2,limit*2][i],
      stamps: [cost,cost-1,0,6,6,1,cost+1,0][i],
      fragile: [1,2,3,6].includes(i), express: [0,2,5,7].includes(i),
      shore: [0,1,3,5].includes(i) ? shore : other
    }
    return {inputs:[parcel], expected:destination(parcel)}
  })
  return {title, goal, hint, solution, cases}
}

function parcelLabel(parcel) {
  return [parcel.kg + ' kg', parcel.stamps + (parcel.stamps === 1 ? ' stamp' : ' stamps'),
    parcel.shore, parcel.fragile ? 'fragile' : '', parcel.express ? 'express' : ''].filter(Boolean).join(' · ')
}
function conveyor(parcel, completed = []) {
  const count = bin => completed.filter(row => row.expected === bin).length
  const rails = {boat:'M180 20V32Q180 48 164 48H76Q60 48 60 64V92', rail:'M180 20V92',
    hold:'M180 20V32Q180 48 196 48H284Q300 48 300 64V92'}
  return `<div class="sortMachine">
    <div id="parcelLabel">${completed.length ? 'Best run · 8 of 8 sorted correctly' : parcelLabel(parcel)}</div>
    <svg viewBox="0 0 360 112" class="rails" aria-hidden="true">
      ${Object.entries(rails).map(([bin,path]) => `<path id="to-${bin}" d="${path}" stroke="#bed8e8" stroke-width="16" fill="none"/>
        <path d="${path}" stroke="#5d90b5" stroke-width="2" stroke-dasharray="4 4" fill="none"/>`).join('')}
      <g id="carton" visibility="${completed.length ? 'hidden' : 'visible'}" transform="translate(180,20)" stroke="#885021" stroke-linejoin="round" stroke-width="1.5">
        <path d="M-21-9l7-7h29l6 7v20h-42z" fill="#efb060"/><path d="M-21-9h42" />
        <path d="M-5-9l3-7h6l1 7v6H-5z" fill="#fee3a5"/>
        <path d="M-16-3h10v9h-10z" fill="#fffdf1" stroke="none"/>
        <path d="M-14 0h6m-6 3h4" stroke="#688192" stroke-width="1"/>
      </g>
    </svg>
    <div class="bins">${Object.entries(binNames).map(([bin,name]) => `<span id="bin-${bin}">${icon(bin)}${name} <b>${count(bin)}</b></span>`).join('')}</div>
  </div>`
}

let sortAnimation
function stopSorting() {
  if (sortAnimation) cancelAnimationFrame(sortAnimation.request)
  sortAnimation = null
}
function sortingControls() {
  const next = journey.sorter.perfect ? button('next-shift','Next shift','arrow','primary') : ''
  return (next ? '' : button('sort-hint','Hint','hint','glass')) +
    button('run-sorter', next ? 'Sort again' : 'Sort 8 parcels','play', next ? 'glass' : 'primary') + next
}
function renderSorter() {
  const {round, cleared, perfect} = journey.sorter
  const item = sortingShift(round)
  showBrief({
    scene: scenes[Math.floor(round / 2) % scenes.length], title:item.title, list:'Sorter guide',
    status:'Shift ' + (round + 1) + ' · ' + cleared + ' perfect',
    speech: perfect ? 'All eight parcels are home. The next shift has a different rule.'
      : 'Write a rule for the sorting machine. It’ll run once for each parcel. Can you send all eight to the right place?',
    goal: '<p>' + prose(item.goal) + '</p><div id="conveyor">' + conveyor(item.cases[0].inputs[0], perfect ? item.cases : []) + '</div>',
    help: button('manifest','View parcels','parcel','link') + button('skip-shift','Skip shift','shuffle','link')
  })
  mountEditor({
    id:'sorter', file:'sorter.ts', initial:sorterStarter, controls:sortingControls(),
    run: () => { if (sortAnimation) sortAnimation.finish(); else runSorter() },
    onEdit: (_, initial) => {
      if (initial) return
      stopSorting()
      if (journey.sorter.perfect) byId('speech').textContent = 'Replay this shift with your new rule. Your perfect run still counts.'
      byId('conveyor').innerHTML = conveyor(item.cases[0].inputs[0])
      desk.querySelector('.workActions').innerHTML = sortingControls()
    }
  })
}
function showSorterGuide() {
  showDialog('Sorting machine', `<p>Each shift brings eight parcels and a new sorting rule. Your function gets one parcel at a time. Return <code>"boat"</code>, <code>"rail"</code> or <code>"hold"</code> for each one.</p>
    <div class="editor"><div class="code">${codeRows(parcelTypes)}</div></div>
    <p>These types are already defined. For example, <code>parcel.kg</code> gives you the weight. You can try the same batch as many times as you want.</p>
    <div class="actions backupActions">${button('manifest','View parcels','parcel','link')}${button('sort-hint','Hint','hint','glass')}</div>`)
}
function showManifest() {
  const item = sortingShift(journey.sorter.round)
  showDialog('Incoming parcels', '<p>' + prose(item.goal) + '</p><ol class="manifest">' +
    item.cases.map(({inputs}) => '<li>' + parcelLabel(inputs[0]) + '</li>').join('') + '</ol>' +
    button('close','Back to code','back','link'))
}

function animateSort(rows, done) {
  const controls = desk.querySelector('.workActions')
  const box = byId('carton')
  const label = byId('parcelLabel')
  const counts = {boat:0, rail:0, hold:0}
  const bins = Object.keys(binNames)
  function showCounts(active) {
    for (const bin of bins) {
      const tray = byId('bin-' + bin)
      tray.querySelector('b').textContent = counts[bin]
      tray.classList.toggle('caught', bin === active)
    }
  }
  function finish() {
    stopSorting()
    for (const bin of bins) counts[bin] = rows.filter(row => row.bin === bin).length
    showCounts()
    box.style.visibility = 'hidden'
    label.textContent = rows.filter(row => row.ok).length + ' of 8 sorted correctly'
    controls.innerHTML = sortingControls()
    done()
  }
  if (!journey.motion || reduced.matches || main.classList.contains('expanded')) return finish()
  controls.innerHTML = button('finish-sort','Show results','arrow','glass')
  byId('conveyor').scrollIntoView({block:'nearest'})
  const start = performance.now()
  let previous = -1
  function move(now) {
    const step = Math.max(0, now - start) / 550
    const index = Math.floor(step)
    if (index >= rows.length) return finish()
    const {bin, parcel} = rows[index]
    if (index !== previous) {
      for (let i = previous; i < index; i++) if (i >= 0 && rows[i].bin) counts[rows[i].bin]++
      previous = index
      label.textContent = parcelLabel(parcel)
      showCounts(rows[index-1]?.bin)
    }
    if (bin) {
      const track = byId('to-' + bin)
      const t = Math.min(1, (step - index) * 1.15)
      const point = track.getPointAtLength(track.getTotalLength() * t * t * (3 - 2*t))
      box.setAttribute('transform', 'translate(' + point.x + ',' + point.y + ')')
    }
    sortAnimation.request = requestAnimationFrame(move)
  }
  sortAnimation = {finish, request:requestAnimationFrame(move)}
}
async function runSorter() {
  const state = journey.sorter
  const shift = sortingShift(state.round)
  const result = await runCode({contracts:sorterContract, name:'sortMail', cases:shift.cases},'run-sorter')
  if (!result) return
  const error = result.results.find(row => row.detail)
  if (error) return workMessage(error.detail)
  const rows = result.results.map((row,i) => ({
    ok:row.ok, parcel:shift.cases[i].inputs[0], expected:shift.cases[i].expected,
    bin:Object.keys(binNames).find(bin => JSON.stringify(bin) === row.actual)
  }))
  const first = result.ok && !state.perfect
  if (first) {
    state.perfect = true
    state.cleared++
    save()
  }
  byId('conveyor').innerHTML = conveyor(rows[0].parcel)
  animateSort(rows, () => {
    byId('location').lastElementChild.textContent = 'Shift ' + (state.round + 1) + ' · ' + state.cleared + ' perfect'
    byId('speech').textContent = result.ok ? 'All eight made it. I’ve got another batch and a new rule ready.'
      : 'Look at the parcels that went the wrong way. Tweak your rule and run the same batch again.'
    const misses = rows.filter(row => !row.ok)
    const details = misses.length ? '<ul class="manifest">' + misses.map(row =>
      `<li>${parcelLabel(row.parcel)}<br>Sent to ${binNames[row.bin] || 'an unknown bin'}. Expected ${binNames[row.expected]}.</li>`).join('') + '</ul>' : ''
    workMessage(result.ok ? 'Perfect shift. All 8 sorted.' : 'Review the parcels below.', result.ok, details)
    if (result.ok) celebrate(first)
  })
}
function nextShift() {
  const state = journey.sorter
  state.round++
  state.perfect = false
  delete journey.code.sorter
  openMode('sorter')
}
const sorterActions = {
  manifest: showManifest,
  'run-sorter': runSorter,
  'next-shift': nextShift,
  'skip-shift': () => confirmEdit('Skip this shift?', 'The next shift starts with a new rule and replaces this draft. Your perfect shifts still count.', 'Skip shift', nextShift),
  'finish-sort': () => sortAnimation?.finish(),
  'sort-hint': () => {
    const item = sortingShift(journey.sorter.round)
    showDialog('A hint from Kit', `<p>${prose(item.hint)}</p><div class="actions backupActions">${button('close','Try it','back','link')}${button('sort-example','See example','code','glass')}</div>`)
  },
  'sort-example': () => {
    const item = sortingShift(journey.sorter.round)
    displayCode('One sorting rule', item.goal, item.solution)
  }
}
