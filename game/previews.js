'use strict'

// All renderers receive plain validated data. Text is escaped, the only image
// paths are the four built-in views and the existing stamp sheet.
function picture([kind, a, b, c, d]) {
  const visual = (name, label, content, style = '') =>
    `<div class="picture ${name}" role="img" aria-label="${escapeText(label)}" style="${style}">${content}</div>`
  switch (kind) {
    case 'postcard':
      return visual('postcardPrint', 'Postcard for ' + a + ' with stamp ' + d + '. ' + b,
        `<div class="postcardArt" style="background-image:url(assets/${c}.png)">${stamp(d-1)}</div>
        <div class="postcardText"><strong>To ${escapeText(a)}</strong><span>${escapeText(b)}</span></div>`)
    case 'ticket':
      return visual('trainTicket', 'Ticket to ' + a + ', ' + b + ' seats, ' + c + ' coins',
        `<div class="ticketHead">${icon('rail')}Island Railway</div><strong>${escapeText(a)}</strong>
          <div class="fare">${b} ${b === 1 ? 'seat' : 'seats'}<b>${c} ${c === 1 ? 'coin' : 'coins'}</b></div>`)
    case 'lanterns':
      return visual('lamps', 'Signal lights, ' + a.join(', '), a.map(color => `<i class="lamp-${color}"></i>`).join(''))
    case 'mosaic':
      return visual('pixelPrint', 'Pixel stamp, ' + a.join(', '),
        `<div class="pixels" style="--w:${a[0].length};--h:${a.length}">${[...a.join('')].map(pixel => `<i class="pixel-${pixel}"></i>`).join('')}</div>`)
    case 'skyline':
      return visual('skyline', 'Buildings with ' + a.join(', ') + ' floors',
        a.map(height => `<i style="--floors:${height}"></i>`).join(''))
    case 'sail': {
      const pairs = a.map(([x,y]) => [20 + x * 30, 12 + y * 18])
      const coords = pairs.map(pair => pair.join(',')).join(' ')
      return visual('seaChart', 'Route through ' + a.map(point => point.join(', ')).join(' then '),
        `<svg viewBox="0 0 280 168">
          <defs><pattern id="grid" width="30" height="18" x="20" y="12" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V18" fill="none" stroke="#98cddb"/></pattern></defs>
          <rect x="4" y="2" width="272" height="164" fill="url(#grid)"/>
          <polyline points="${coords}" fill="none" stroke="#0a5d97" stroke-width="2.5" stroke-dasharray="5 3" stroke-linejoin="round"/>
          ${pairs.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="5" stroke="#fff" stroke-width="1.5" fill="${i === pairs.length-1 ? '#c04827' : '#075d9d'}"/>`).join('')}
        </svg>`)
    }
    case 'forecast': {
      const points = a.map((degrees,i) => [20 + i * 240 / (a.length - 1), 128 - degrees * 2.4])
      return visual('forecast', 'Temperatures in Celsius, ' + a.join(', '),
        `<svg viewBox="0 0 280 172">
          <path d="M12 32H268 M12 80H268 M12 128H268" stroke="#a9c8da" stroke-dasharray="3 3"/>
          <polyline points="${points.map(pair => pair.join(',')).join(' ')}" fill="none" stroke="#096daa" stroke-width="3" stroke-linejoin="round"/>
          ${points.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="4" fill="${a[i] <= 0 ? '#0765ad' : '#bd4520'}" stroke="#fff" stroke-width="1.5"/>
          <text x="${x}" y="${y - 10}" text-anchor="middle" fill="#15335a">${a[i]}°</text>`).join('')}
        </svg>`)
    }
    case 'maze':
      return `<div class="picture maze">
        <div id="playMaze" role="group" aria-label="Maze. Use the arrow keys to reach the red mailbox." tabindex="0" style="--w:${a[0].length};--h:${a.length}">
          ${[...a.join('')].map(tile => `<div class="${tile === '#' ? 'wall' : tile === 'F' ? 'finish' : 'street'}">${tile === 'F' ? icon('mail') : ''}</div>`).join('')}
        </div>
        <div class="mazeControls">${['Left','Up','Down','Right'].map(direction =>
          `<button class="move${direction}" data-move="${direction}" aria-label="Move ${direction.toLowerCase()}">${icon('arrow')}</button>`).join('')}
          <button data-move="Reset" aria-label="Restart maze">${icon('reset')}</button>
        </div><span id="mazeStatus" role="status"></span></div>`
  }
}

function activateMaze(rows, onFinish) {
  const map = byId('playMaze')
  const tiles = rows.join('')
  const width = rows[0].length
  const letter = document.createElement('img')
  letter.src = 'assets/mark.svg'
  letter.alt = 'Letter'
  const deltas = {Left:[-1,0], Up:[0,-1], Down:[0,1], Right:[1,0]}
  let position, moves
  function move(direction) {
    if (direction === 'Reset') {
      position = tiles.indexOf('S')
      moves = 0
    } else {
      if (tiles[position] === 'F') return
      const [dx,dy] = deltas[direction]
      const tile = rows[Math.floor(position / width) + dy]?.[position % width + dx]
      if (!tile || tile === '#') {
        byId('mazeStatus').textContent = 'Blocked. Try another direction.'
        return
      }
      position += dy * width + dx
      moves++
    }
    map.children[position].append(letter)
    const done = tiles[position] === 'F'
    const count = moves + (moves === 1 ? ' move' : ' moves')
    byId('mazeStatus').textContent = done ? 'Delivered in ' + count : count + ' · Reach the red postbox'
    if (done) {
      if (onFinish) onFinish()
      else celebrate(false)
    }
  }
  map.parentNode.onkeydown = event => {
    const direction = event.key.replace('Arrow','')
    if (!Object.hasOwn(deltas,direction)) return
    event.preventDefault()
    move(direction)
  }
  for (const control of map.parentNode.querySelectorAll('[data-move]')) {
    control.onclick = () => move(control.dataset.move)
  }
  move('Reset')
}

let frameTimer
function stopFrames() {
  clearInterval(frameTimer)
  frameTimer = undefined
}
function updatePlayback() {
  const control = byId('playFrames')
  if (!control) return
  const allowed = journey.motion && !reduced.matches
  if (!allowed) stopFrames()
  control.style.display = allowed ? '' : 'none'
  control.innerHTML = frameTimer ? icon('pause') + 'Pause' : icon('play') + 'Play'
}
reduced.addEventListener('change', () => {
  if (reduced.matches) sortAnimation?.finish()
  updatePlayback()
})
function drawFrames(frames, caption, onFinish) {
  stopFrames()
  const output = byId('preview')
  const many = frames.length > 1
  const animate = many && frames.every(frame => frame[0] !== 'maze')
  let index = 0
  output.innerHTML = `<div id="picture"></div>
    <div class="frameBar"><span id="previewLabel">${escapeText(caption)}</span>
      ${many ? '<div class="frameControls">' + (animate ? '<button id="playFrames"></button>' : '') +
        '<button aria-label="Previous frame" id="prevFrame">' + icon('previous') + '</button>' +
        '<span id="frameCount"></span><button aria-label="Next frame" id="nextFrame">' + icon('next') + '</button></div>' : ''}
    </div>`
  function show() {
    const frame = frames[index]
    byId('picture').innerHTML = picture(frame)
    if (frame[0] === 'maze') activateMaze(frame[1], onFinish ? () => onFinish(frame) : null)
    if (many) byId('frameCount').textContent = (index + 1) + ' / ' + frames.length
    if (animate) updatePlayback()
  }
  if (many) {
    function change(amount) {
      stopFrames()
      index = (index + amount + frames.length) % frames.length
      show()
    }
    byId('prevFrame').onclick = () => change(-1)
    byId('nextFrame').onclick = () => change(1)
    if (animate) byId('playFrames').onclick = () => {
      if (frameTimer) stopFrames()
      else {
        if (index === frames.length - 1) index = 0
        frameTimer = setInterval(() => {
          if (++index >= frames.length - 1) stopFrames()
          show()
        }, 500)
      }
      show()
    }
  }
  show()
}
