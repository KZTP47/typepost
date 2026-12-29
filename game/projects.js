'use strict'

// Each project teaches one visual function that also works in the playground.
const projects = [
  {
    id: 'postcard', title: 'Painted postcards', scene: 'coast',
    description: 'Print a personal note on one of the island’s four views.',
    signature: 'postcard(to: string, message: string, view: View, stamp: number): void',
    starter: 'const friend = "Pip";\nconst note = "Meet me at the pier.";\n\n// Print your postcard here',
    example: ['Pip', 'Wish you were here.', 'coast', 1],
    steps: [
      ['Print a postcard for a friend. Pass their name, a message, the view `"coast"` and stamp number `1`.',
        'Call `postcard` with the two names already in your editor, followed by the view and stamp.',
        'const friend = "Pip";\nconst note = "Meet me at the pier.";\npostcard(friend, note, "coast", 1);',
        ([, , view, stamp]) => view === 'coast' && stamp === 1],
      ['Send a second view. Change the picture to `"rail"`, `"town"` or `"night"` and pick a stamp from 2 to 16.',
        'The third argument sets the picture. The last number picks a stamp from the island.',
        'const friend = "Jo";\nconst note = "I saw a shooting star.";\npostcard(friend, note, "night", 12);',
        ([, , view, stamp]) => view !== 'coast' && stamp >= 2],
      ['Print cards for at least three different friends in one run. Flip through the stack to read each message.',
        'Put the names in an array. Inside a `for...of` loop, print a card for the current friend.',
        'const friends = ["Pip", "Jo", "Ada"];\nfor (const friend of friends) {\n  postcard(friend, "Save me a seat.", "rail", 6);\n}',
        (_, stack) => new Set(stack.map(card => card[0])).size >= 3]
    ]
  }
]

projects.push(
  {
    id: 'ticket', title: 'Island rail passes', scene: 'rail',
    description: 'Turn passenger counts into a stack of printed tickets.',
    signature: 'ticket(destination: string, seats: number, coins: number): void',
    starter: 'const station = "Pine Ridge";\nconst seats = 2;\n\n// A seat costs 4 coins',
    example: ['Pine Ridge', 2, 8],
    steps: [
      ['Print a ticket with a destination, a seat count from 1 to 8 and a total fare in whole coins.',
        'Pass three arguments to `ticket`. Use the station name, the seat count and the price.',
        'const station = "Pine Ridge";\nconst seats = 2;\nticket(station, seats, 8);',
        () => true],
      ['Book at least three seats at 4 coins each. Calculate the fare from the seat count.',
        'Multiply `seats` by the cost per seat inside your call.',
        'const seats = 3;\nticket("Pine Ridge", seats, seats * 4);',
        ([, seats, coins]) => seats >= 3 && coins === seats * 4],
      ['Print tickets for three different stations. Each seat still costs 4 coins.',
        'Loop over an array of station names. Print one ticket inside the loop.',
        'const stops = ["Elm", "Oak", "Pine"];\nfor (const stop of stops) {\n  const seats = 3;\n  ticket(stop, seats, seats * 4);\n}',
        (_, stack) => new Set(stack.filter(([, seats, coins]) => coins === seats * 4).map(row => row[0])).size >= 3]
    ]
  },
  {
    id: 'lanterns', title: 'Lighthouse signals', scene: 'night',
    description: 'String colored lights together, then animate a signal.',
    signature: 'lanterns(lights: Ink[]): void',
    starter: 'const lights: Ink[] = ["gold", "blue"];\n\n// Draw the lights here',
    example: [['off','blue','mint','gold','red','white','off']],
    steps: [
      ['Draw at least two lights. Use `"blue"`, `"mint"`, `"red"`, `"gold"`, `"white"` or `"off"` in your array.',
        'Pass the array called `lights` to `lanterns`.',
        'const lights: Ink[] = ["gold", "blue"];\nlanterns(lights);',
        ([lights]) => lights.length >= 2],
      ['Set up at least six lights in alternating colors. Use just two colors.',
        'Choose a color based on whether the index is even or odd. You can draw up to 12 lights.',
        'const lights: Ink[] = [];\nfor (let i = 0; i < 8; i++) {\n  lights.push(i % 2 === 0 ? "gold" : "red");\n}\nlanterns(lights);',
        ([lights]) => lights.length >= 6 && lights[0] !== lights[1] && lights.every((color,i) => color === lights[i%2])],
      ['Make a moving signal. Draw at least four different frames of the same length, then play them back.',
        'Call `lanterns` inside a loop. Shift a single bright light one place per frame.',
        'for (let i = 0; i < 8; i++) {\n  const lights = Array<Ink>(8).fill("off");\n  lights[i] = "gold";\n  lanterns(lights);\n}',
        ([lights], stack) => new Set(stack.filter(([frame]) => frame.length === lights.length).map(([frame]) => frame.join())).size >= 4]
    ]
  },
  {
    id: 'mosaic', title: 'Pixel stamp press', scene: 'town',
    description: 'Design a tiny picture using rows of colored pixels.',
    signature: 'mosaic(rows: string[]): void',
    starter: 'const rows = [\n  ".B.",\n  "BBB",\n  ".B."\n];\n\n// Print your design',
    example: [['..Y..','..B..','.WBW.','WWBWW','.RRR.','BBBBB']],
    steps: [
      ['Call `mosaic` with your rows. Use B for blue, Y for gold, R for red, G for green, W for white, P for purple and a dot for blank.',
        'Keep all rows the same width, up to 16 by 16 pixels.',
        'mosaic([".B.", "BBB", ".B."]);',
        () => true],
      ['Make your own stamp at least five pixels wide and five tall. Use at least three colors besides blank.',
        'Sketch a shape with letters and fill the remaining area with dots.',
        'mosaic([\n  "..Y..",\n  "..B..",\n  ".WBW.",\n  "WWBWW",\n  ".RRR.",\n  "BBBBB"\n]);',
        ([rows]) => rows.length >= 5 && rows[0].length >= 5 && new Set(rows.join('').replaceAll('.','')).size >= 3],
      ['Create a flipbook. Draw three different pictures of the same size, then use Play to see them in order.',
        'Keep the outline and change a color or move a pixel each time through a loop.',
        'for (const sun of ["Y", "R", "P"]) {\n  mosaic([\n    ".." + sun + "..",\n    "..B..",\n    ".WBW.",\n    "WWBWW",\n    ".RRR.",\n    "BBBBB"\n  ]);\n}',
        ([rows], stack) => new Set(stack.filter(([frame]) => frame.length === rows.length && frame[0].length === rows[0].length).map(([frame]) => frame.join())).size >= 3]
    ]
  },
  {
    id: 'skyline', title: 'Harbor after dark', scene: 'night',
    description: 'Build waterfront houses from a list of heights.',
    signature: 'skyline(floors: number[]): void',
    starter: 'const heights = [2, 4, 3];\n\n// Build the waterfront',
    example: [[3,5,4,8,7,10,5,6,3]],
    steps: [
      ['Draw a street with at least three buildings. Give each building 1 to 12 floors.',
        'Pass your array of heights to `skyline`. You can fit up to 16 buildings along the water.',
        'skyline([2, 4, 3]);',
        ([heights]) => heights.length >= 3],
      ['Design a symmetric skyline of at least seven houses. Vary the heights and mirror them around the middle.',
        'Make a copy of the left side before using `reverse()` so the original stays in order.',
        'const left = [2, 6, 4];\nskyline([...left, 9, ...left.slice().reverse()]);',
        ([heights]) => heights.length >= 7 && new Set(heights).size > 1 && heights.every((h,i) => h === heights.at(-1-i))],
      ['Show a street growing across at least four frames. Add one building to the right in every frame.',
        'Use `slice(0, length)` to draw a larger part of your array each time.',
        'const street = [2, 6, 4, 9, 4, 6, 2];\nfor (let n = 1; n <= street.length; n++) {\n  skyline(street.slice(0, n));\n}',
        (_, stack) => stack.length >= 4 && stack.every(([h],i) => !i || (h.length === stack[i-1][0].length + 1 && stack[i-1][0].every((v,j) => h[j] === v)))]
    ]
  },
  {
    id: 'sail', title: 'Chart a sea route', scene: 'coast',
    description: 'Connect harbor coordinates to plot a round trip.',
    signature: 'sail(points: [number, number][]): void',
    starter: 'const route: [number, number][] = [\n  [1, 6], [3, 2]\n];\n\n// Plot your trip',
    example: [[[1,6],[3,2],[6,3],[7,7],[1,6]]],
    steps: [
      ['Connect two different ports with `sail`. Points are [x, y] from 0 to 8. Start counting at the top left.',
        'The first number goes right. The second goes down. Use the list already in your editor.',
        'sail([[1, 6], [3, 2]]);',
        ([points]) => new Set(points.map(point => point.join())).size >= 2],
      ['Visit at least four distinct ports in one route.',
        'Add two more coordinate pairs. TypeScript calls each fixed pair a tuple.',
        'sail([[1, 6], [3, 2], [6, 3], [7, 7]]);',
        ([points]) => new Set(points.map(point => point.join())).size >= 4],
      ['Return to the first port after visiting at least four distinct ports. Use the first pair again at the end.',
        'Use a spread to copy your ports into a new list and append the first port.',
        'const ports: [number, number][] = [\n  [1, 6], [3, 2], [6, 3], [7, 7]\n];\nsail([...ports, ports[0]]);',
        ([points]) => new Set(points.map(point => point.join())).size >= 4 && points[0].join() === points.at(-1).join()]
    ]
  },
  {
    id: 'forecast', title: 'Weather station', scene: 'rail',
    description: 'Plot temperatures and compare forecasts across frames.',
    signature: 'forecast(degrees: number[]): void',
    starter: 'const temperatures = [4, 8, 6, 9, 5];\n\n// Draw the forecast',
    example: [[4,8,6,9,5,2,-1]],
    steps: [
      ['Plot at least three temperatures using `forecast`. Use whole degrees Celsius from -10 to 40.',
        'Pass an array of numbers to the chart. The first is drawn at the left.',
        'forecast([4, 8, 6, 9, 5]);',
        ([temps]) => temps.length >= 3],
      ['Plot exactly seven days, with temperatures both above and below freezing.',
        'Include a negative value and a positive one in the same array.',
        'forecast([4, 8, 6, 9, 5, 2, -1]);',
        ([temps]) => temps.length === 7 && Math.min(...temps) < 0 && Math.max(...temps) > 0],
      ['Draw two seven-day forecasts. Raise each temperature by exactly 3 degrees in the second chart.',
        'Draw the original array first. Use `map` to create a warmer array without changing the original.',
        'const week = [4, 8, 6, 9, 5, 2, -1];\nforecast(week);\nforecast(week.map(day => day + 3));',
        (_, stack) => stack.length === 2 && stack[0][0].length === 7 && stack[1][0].length === 7 && stack[0][0].every((t,i) => stack[1][0][i] === t + 3)]
    ]
  },
  {
    id: 'maze', title: 'Postbox maze', scene: 'town',
    description: 'Build a playable street map and deliver the letter.',
    signature: 'maze(rows: string[]): void',
    starter: 'const streets = [\n  "S..",\n  ".#.",\n  "..F"\n];\n\n// Build your maze',
    example: [['S....','.###.','...#.','##.#.','...#F']],
    steps: [
      ['Build your map with `maze`. Use S for the starting letter, F for the final postbox, # for a wall and a dot for an open street.',
        'Each string draws one row. Give every row the same length. Include one S and one F.',
        'maze(["S..", ".#.", "..F"]);',
        () => true],
      ['Draw a map at least five cells wide and five tall, with at least five walls and a path to the postbox.',
        'Leave an open route along the edges while you design the center.',
        'maze([\n  "S....",\n  ".###.",\n  "...#.",\n  "##.#.",\n  "...#F"\n]);',
        ([rows]) => rows.length >= 5 && rows[0].length >= 5 && rows.join('').split('#').length > 5],
      ['Create a map at least seven cells wide and seven tall with ten or more walls. Run it, then use the arrows to reach the postbox.',
        'A path can turn corners but cannot cross walls or move diagonally. Use the arrow buttons or focus the map and press the arrow keys.',
        'maze([\n  "S..#...",\n  "##.#.#.",\n  "...#.#.",\n  ".###.#.",\n  ".....#.",\n  ".#####.",\n  "......F"\n]);',
        ([rows]) => rows.length >= 7 && rows[0].length >= 7 && rows.join('').split('#').length > 10]
    ]
  }
)

const inks = ['blue','mint','red','gold','white','off']
const studioTypes = [
  'type View = "coast" | "rail" | "town" | "night";',
  'type Ink = ' + inks.map(color => JSON.stringify(color)).join(' | ') + ';',
  ...projects.map(project => 'declare function ' + project.signature + ';')
].join('\n')
function studioTask() {
  return {studio: projects.map(project => project.id), contracts: studioTypes}
}
function validMaze(rows) {
  const tiles = rows.join('')
  if (tiles.split('S').length !== 2 || tiles.split('F').length !== 2) return false
  const queue = [tiles.indexOf('S')]
  const seen = new Set(queue)
  const width = rows[0].length
  for (const pos of queue) {
    if (tiles[pos] === 'F') return true
    for (const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      const tile = rows[Math.floor(pos/width)+dy]?.[pos%width+dx]
      const next = pos + dy*width + dx
      if (tile && tile !== '#' && !seen.has(next)) { seen.add(next); queue.push(next) }
    }
  }
  return false
}

// A program may compute arbitrary values. Validate before building any preview,
// including values from a program that used a type assertion.
function frameError(frame) {
  const invalid = 'Use one of the drawing functions from the guide.'
  if (!Array.isArray(frame)) return invalid
  const [kind, a, b, c, d] = frame
  const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max
  const whole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max
  const list = (min, max, valid) => Array.isArray(a) && whole(a.length, min, max) && a.every(valid)
  const grid = (min, max, pattern) => list(min,max,row => text(row,max) && row.length >= min && row.length === a[0].length && pattern.test(row))
  switch (kind) {
    case 'postcard':
      if (!text(a,32) || !text(b,120)) return 'Use a name of 1 to 32 characters and a message of 1 to 120.'
      if (!['coast','rail','town','night'].includes(c) || !whole(d,1,16)) return 'Choose a view from the guide and a stamp from 1 to 16.'
      break
    case 'ticket':
      if (!text(a,32) || !whole(b,1,8) || !whole(c,0,9999)) return 'Use a destination of 1 to 32 characters, 1 to 8 seats and 0 to 9999 whole coins.'
      break
    case 'lanterns':
      if (!list(1,12,color => inks.includes(color))) return 'Draw 1 to 12 lights using blue, mint, red, gold, white or off.'
      break
    case 'mosaic':
      if (!grid(1,16,/^[.BYRGWP]+$/)) return 'Use up to 16 equal rows of 1 to 16 pixels. Choose B, Y, R, G, W, P or a dot.'
      break
    case 'skyline':
      if (!list(1,16,height => whole(height,1,12))) return 'Use 1 to 16 buildings with 1 to 12 floors each.'
      break
    case 'sail':
      if (!list(2,32,point => Array.isArray(point) && point.length === 2 && point.every(n => whole(n,0,8)))) return 'Use 2 to 32 coordinate pairs with whole numbers from 0 to 8.'
      break
    case 'forecast':
      if (!list(2,12,t => whole(t,-10,40))) return 'Use 2 to 12 whole temperatures from -10 to 40.'
      break
    case 'maze':
      if (!grid(3,10,/^[.SF#]+$/)) return 'Use 3 to 10 equal rows, each 3 to 10 cells wide. Choose S, F, # or a dot.'
      if (!validMaze(a)) return 'Include one S and one F connected by an open path. Check for walls blocking the route.'
      break
    default: return invalid
  }
  return ''
}
