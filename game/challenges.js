'use strict'

// The first two cases are worked examples. Submitting checks all the others too.
const challenges = []
function challenge(id, title, difficulty, topic, goal, signature, hint, body, cases) {
  const [, name, args, returns] = signature.match(/^(\w+)(\(.*\)): (.+)$/)
  const wrap = lines => 'function ' + signature + ' {\n  ' + lines.replaceAll('\n', '\n  ') + '\n}'
  challenges.push({
    id, title, difficulty, topic, goal, signature, name, hint,
    starter: wrap('// Write your solution here'),
    solution: wrap(body),
    contract: 'const checkSignature: ' + args + ' => ' + returns + ' = ' + name,
    cases: cases.map(([inputs, expected]) => ({inputs, expected}))
  })
}

challenge('bag-total', 'Count the mail', 'Easy', 'Arrays',
  'Each bag holds a nonnegative number of letters. Return the total across all bags. An empty cart carries zero letters.',
  'countMail(bags: number[]): number',
  'Start with zero. Visit each bag with a `for...of` loop and add its count to your running total.',
  'let total = 0;\nfor (const count of bags) total += count;\nreturn total;',
  [[[[3, 1, 4]],8],[[[]],0],[[[0]],0],[[[8]],8],[[[2,0,2,7]],11],[[[1000,8,90]],1098]])

function single(...pairs) {
  return pairs.map(([value, expected]) => [[value], expected])
}

challenge('gate', 'Last ferry', 'Easy', 'Logic',
  'Boarding closes at 18:00. Given the hour from 0 to 23, allow boarding before 18 only if the rider has a ticket.',
  'canBoard(hour: number, ticket: boolean): boolean',
  'Both conditions need to hold. The `&&` operator joins two yes or no tests.',
  'return ticket && hour < 18;',
  [[[17,true],true],[[18,true],false],[[10,false],false],[[0,true],true],[[23,false],false],[[19,true],false]])

challenge('postage', 'Buy a stamp roll', 'Easy', 'Math',
  'A roll holds 12 stamps. Return the fewest whole rolls needed for a nonnegative number of letters. Each letter needs one stamp.',
  'rolls(letters: number): number',
  'Rounding up with `Math.ceil` keeps the last partial roll.',
  'return Math.ceil(letters / 12);',
  single([13,2],[24,2],[0,0],[11,1],[12,1],[97,9]))

challenge('label', 'Tidy the label', 'Easy', 'Strings',
  'Remove spaces from both ends of a name. Capitalize the first letter and lowercase the rest. An empty label stays empty.',
  'tidy(name: string): string',
  'Use `trim()` first. `charAt(0)` safely returns an empty string on an empty label.',
  'const clean = name.trim();\nreturn clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();',
  single(['  pIP ','Pip'],['aDA','Ada'],['   ',''],['q','Q'],['BELL LANE','Bell lane'],['','']))

challenge('heavy', 'Keep the carry-ons', 'Easy', 'Arrays',
  'Keep only bags that weigh at most the limit. Return their weights in the original order, including duplicates.',
  'carryOn(weights: number[], limit: number): number[]',
  'Use `filter` with an inclusive comparison. A bag exactly at the limit travels.',
  'return weights.filter(weight => weight <= limit);',
  [[[[5,12,8],8],[5,8]],[[[9],2],[]],[[[],5],[]],[[[0,2,0],0],[0,0]],[[[4,4],4],[4,4]],[[[9,1,7,3],8],[1,7,3]]])

challenge('vowels', 'Listen for vowels', 'Easy', 'Strings',
  'Count the letters a, e, i, o and u in a message. Count both upper and lower case. Ignore punctuation.',
  'countVowels(message: string): number',
  'Change the message to lowercase, then test each letter with `"aeiou".includes(letter)`.',
  'let count = 0;\nfor (const letter of message.toLowerCase()) {\n  if ("aeiou".includes(letter)) count++;\n}\nreturn count;',
  single(['Gull Bay',2],['PIER',2],['',0],['AEIOU',5],['rhythm!',0],['Coast, sea & sky',4]))

challenge('first-slot', 'Find a locker', 'Easy', 'Search',
  'Find the first locker with enough room for a parcel. Return its zero-based index, or -1 if none fits.',
  'firstLocker(capacities: number[], size: number): number',
  '`findIndex` stops on the first match. An exact fit counts.',
  'return capacities.findIndex(room => room >= size);',
  [[[[2,6,9],6],1],[[[3,4],5],-1],[[[],1],-1],[[[0,0],0],0],[[[9,1,7],7],0],[[[1,2,3],3],2]])

challenge('reverse', 'Read the mirror', 'Easy', 'Strings',
  'A sign is reflected in the water. Return its characters in reverse order, keeping spaces, punctuation and case. Inputs are ASCII.',
  'mirror(sign: string): string',
  'Turn the string into an array, reverse the array, then join without a separator.',
  'return [...sign].reverse().join("");',
  single(['Pier','reiP'],['A B!','!B A'],['',''],['z','z'],['1221','1221'],['a  b','b  a']))

challenge('unique', 'One card per island', 'Easy', 'Counting',
  'Return each island name once in the order it first appears. Names are case-sensitive.',
  'uniqueIslands(names: string[]): string[]',
  'A `Set` remembers insertion order and stores each name just once.',
  'return [...new Set(names)];',
  single([['Bay','Elm','Bay'],['Bay','Elm']],[[],[]],[['A','a'],['A','a']],[['B','B','B'],['B']],[['Z','B','A','Z','A'],['Z','B','A']],[['Dock'],['Dock']]))

challenge('mileage', 'Milestones', 'Easy', 'Arrays',
  'Each number is the distance of one leg in km. Return the total distance traveled after each leg, starting from zero.',
  'milestones(legs: number[]): number[]',
  'Update a running total once per leg. Store a copy of the total each time.',
  'let km = 0;\nreturn legs.map(leg => {\n  km += leg;\n  return km;\n});',
  single([[3,2,4],[3,5,9]],[[5],[5]],[[],[]],[[0,0],[0,0]],[[9,1,0,1],[9,10,10,11]],[[100,200],[100,300]]))

challenge('maximum', 'Tallest mast', 'Easy', 'Arrays',
  'Return the tallest mast height in a nonempty list of positive numbers. Several masts can have the same height.',
  'tallest(heights: number[]): number',
  'Keep the tallest height seen so far and replace it whenever you see a taller one.',
  'let best = heights[0];\nfor (const height of heights) best = Math.max(best, height);\nreturn best;',
  single([[2,7,4],7],[[8,8],8],[[1],1],[[9,3,7],9],[[1,2,3,10],10],[[3.5,2],3.5]))

challenge('initials', 'Monogram the bag', 'Easy', 'Strings',
  'Return the uppercase initial of each word in a label. Words are separated by one or more spaces. Ignore spaces at the ends.',
  'initials(label: string): string',
  'Split at spaces. Ignore empty words, then join the first letters.',
  'return label.split(" ").filter(Boolean)\n  .map(word => word[0].toUpperCase()).join("");',
  single(['Gull bay','GB'],['  bell  lane ','BL'],['',''],['   ',''],['pip','P'],['tHE old Post office','TOPO']))

challenge('balance', 'Coin purse', 'Easy', 'Math',
  'Start with the given coin balance. Apply each signed change in order. Return false as soon as the balance drops below zero, even if a later deposit would fix it.',
  'canPay(balance: number, changes: number[]): boolean',
  'Check the starting balance too. Negative changes are payments.',
  'if (balance < 0) return false;\nfor (const change of changes) {\n  balance += change;\n  if (balance < 0) return false;\n}\nreturn true;',
  [[[3,[-2,4,-5]],true],[[2,[-3,5]],false],[[0,[]],true],[[-1,[5]],false],[[6,[-6,0]],true],[[1,[4,-5,-1]],false]])

challenge('evens', 'Even-numbered houses', 'Easy', 'Arrays',
  'Return all even house numbers in ascending numeric order. Keep duplicates. Zero is even.',
  'evenHouses(houses: number[]): number[]',
  'An even number has no remainder after division by 2. Supply a numeric comparison to `sort`.',
  'return houses.filter(n => n % 2 === 0).sort((a, b) => a - b);',
  single([[12,3,2,5],[2,12]],[[1,9],[]],[[],[]],[[0,4,0],[0,0,4]],[[10,100,2],[2,10,100]],[[6,2,6],[2,6,6]]))

challenge('palindrome', 'Two-way signal', 'Easy', 'Strings',
  'Decide whether a signal reads the same forward and backward. Ignore case and spaces. The signal contains only English letters and spaces.',
  'sameBothWays(signal: string): boolean',
  'Clean the signal before comparing it with its reverse. An empty signal matches itself.',
  'const clean = signal.toLowerCase().replaceAll(" ", "");\nreturn clean === [...clean].reverse().join("");',
  single(['A baa B A',true],['Port',false],['',true],['x',true],['Step on no pets',true],['aa b',false]))

challenge('frequent', 'Count the calls', 'Easy', 'Counting',
  'Return how many times the specified call sign appears in the log. Match complete entries with the same case.',
  'calls(log: string[], target: string): number',
  'Check equality with `===`. Count each matching entry once.',
  'return log.filter(entry => entry === target).length;',
  [[[['A','B','A'],'A'],2],[[['C'],'B'],0],[[[],'A'],0],[[['a','A','AA'],'A'],1],[[['','','B'],''],2],[[['C','C','C'],'C'],3]])

challenge('pair-label', 'Address labels', 'Easy', 'Objects',
  'Each address has a house number and street. Return a label for each one with the house number first, followed by one space and the street.',
  'labels(addresses: {house: number, street: string}[]): string[]',
  'Use `map` to return one string per address. The dot reads a field on that address.',
  'return addresses.map(address => address.house + " " + address.street);',
  single([[{house:2,street:'Bay'}],['2 Bay']],[[{house:1,street:'Oak Lane'},{house:8,street:'Pier'}],['1 Oak Lane','8 Pier']],[[],[]],[[{house:0,street:'Elm'}],['0 Elm']],[[{house:74,street:'Main'}],['74 Main']],[[{house:9,street:'A'},{house:9,street:'A'}],['9 A','9 A']]))

challenge('rain', 'Dry spell', 'Easy', 'Arrays',
  'A true entry means a rainy day. Return the length of the longest uninterrupted run of dry days.',
  'drySpell(rain: boolean[]): number',
  'Reset a counter whenever it rains. Keep the highest value the counter ever reaches.',
  'let run = 0, best = 0;\nfor (const wet of rain) {\n  run = wet ? 0 : run + 1;\n  best = Math.max(run, best);\n}\nreturn best;',
  single([[false,true,false,false],2],[[true,true],0],[[],0],[[false],1],[[false,false,true,false],2],[[true,false,false,false,true],3]))

challenge('pin', 'Mailbox code', 'Easy', 'Strings',
  'A valid code has exactly four ASCII digits. Leading zeros are allowed. Reject spaces, signs, decimal points and letters.',
  'validCode(code: string): boolean',
  'Check the length and verify that each character is between `"0"` and `"9"`.',
  'return code.length === 4 && [...code].every(c => c >= "0" && c <= "9");',
  single(['0123',true],['32a1',false],['',false],[' 321',false],['12345',false],['0000',true],['123\n',false]))

challenge('interleave', 'Alternate the queues', 'Easy', 'Arrays',
  'Serve the east queue first, then the west, alternating one rider at a time. When one queue empties, append everyone left in the other queue.',
  'boarding(east: string[], west: string[]): string[]',
  'Loop up to the longer length and check each index before appending.',
  'const order: string[] = [];\nfor (let i = 0; i < Math.max(east.length, west.length); i++) {\n  if (i < east.length) order.push(east[i]);\n  if (i < west.length) order.push(west[i]);\n}\nreturn order;',
  [[[['Jo','Pip'],['Kit']],['Jo','Kit','Pip']],[[[],['A']],['A']],[[[],[]],[]],[[['A'],['B','C','D']],['A','B','C','D']],[[['x'],[]],['x']],[[['A','C'],['B','D']],['A','B','C','D']]])

challenge('minute', 'Clock on the pier', 'Easy', 'Math',
  'Format the minutes since midnight as a 24-hour time with two digits for each part. Inputs are whole numbers from 0 to 1439.',
  'clock(minutes: number): string',
  'Use division for the hours and remainder for the minutes. `padStart(2, "0")` supplies a leading zero.',
  'const two = (n: number) => String(n).padStart(2, "0");\nreturn two(Math.floor(minutes / 60)) + ":" + two(minutes % 60);',
  single([75,'01:15'],[540,'09:00'],[0,'00:00'],[1439,'23:59'],[5,'00:05'],[600,'10:00']))

challenge('all-signed', 'Check the signatures', 'Easy', 'Objects',
  'Can the courier leave? Every letter marked required must be signed. Other letters can travel unsigned. An empty bag is ready.',
  'ready(mail: {required: boolean, signed: boolean}[]): boolean',
  'A letter is ready if its signature is optional or it has already been signed.',
  'return mail.every(letter => !letter.required || letter.signed);',
  single([[{required:true,signed:false}],false],[[{required:false,signed:false}],true],[[],true],[[{required:true,signed:true}],true],[[{required:false,signed:true},{required:true,signed:false}],false],[[{required:true,signed:true},{required:false,signed:false}],true]))

challenge('vanished', 'Missing parcel tag', 'Easy', 'Counting',
  'Tags run from 1 through `tags.length + 1`. Exactly one is missing. Return its number. The others are distinct and in any order.',
  'missingTag(tags: number[]): number',
  'Find the sum of all expected numbers, then subtract every tag you have.',
  'const n = tags.length + 1;\nreturn tags.reduce((left, tag) => left - tag, n * (n + 1) / 2);',
  single([[4,1,3],2],[[],1],[[1],2],[[2],1],[[1,2,3,4],5],[[3,6,2,1,5],4]))

challenge('bill', 'Receipt total', 'Easy', 'Objects',
  'Every line lists the number of items and the price per item in cents. Calculate the full receipt in cents.',
  'bill(lines: {quantity: number, cents: number}[]): number',
  'Multiply the two fields for each line before adding the result to the total.',
  'return lines.reduce((sum, line) => sum + line.quantity * line.cents, 0);',
  single([[{quantity:2,cents:75}],150],[[{quantity:1,cents:8},{quantity:3,cents:4}],20],[[],0],[[{quantity:0,cents:99}],0],[[{quantity:100,cents:25}],2500],[[{quantity:3,cents:0},{quantity:2,cents:16}],32]))

challenge('shared-fare', 'Share the fare', 'Medium', 'Counting',
  'Find two different coins that add to the fare. Return their zero-based indices in increasing order. Choose the earliest second index, then the earliest first index. Return [] if there is no pair.',
  'payFare(coins: number[], fare: number): number[]',
  'Look up the missing value in a map before recording the current coin. Keep the first index for each value.',
  'const seen = new Map<number, number>();\nfor (const [i, coin] of coins.entries()) {\n  const j = seen.get(fare - coin);\n  if (j !== undefined) return [j, i];\n  if (!seen.has(coin)) seen.set(coin, i);\n}\nreturn [];',
  [[[[3,6,2,7],9],[0,1]],[[[5],10],[]],[[[5,5],10],[0,1]],[[[],3],[]],[[[1,1,6],7],[0,2]],[[[9,4,8,2],10],[2,3]],[[[8,1,6,3,7],9],[0,1]]])

challenge('prefix', 'Common street prefix', 'Medium', 'Strings',
  'Return the longest starting text shared by all street names, preserving case. Return an empty string for an empty list.',
  'commonStart(streets: string[]): string',
  'Start with the first street. Trim the end of the candidate until each next street starts with it.',
  'let prefix = streets[0] ?? "";\nfor (const street of streets) {\n  while (!street.startsWith(prefix)) prefix = prefix.slice(0, -1);\n}\nreturn prefix;',
  single([['Seaview','Seaside','Seal'],'Sea'],[['Bay','Hill'],''],[[],''],[['Dock'],'Dock'],[['AB','Ab'],'A'],[['Pine','Pi',''],'']))

challenge('compress', 'Short signals', 'Medium', 'Strings',
  'Encode consecutive runs of uppercase letters as the letter followed by the run length, including runs of length one. Keep separate runs in order.',
  'encode(signal: string): string',
  'Walk from one run to the next. Count how far the first different letter is from the start.',
  'let out = "";\nfor (let i = 0; i < signal.length;) {\n  let end = i + 1;\n  while (signal[end] === signal[i]) end++;\n  out += signal[i] + (end - i);\n  i = end;\n}\nreturn out;',
  single(['AAABBC','A3B2C1'],['ABA','A1B1A1'],['',''],['Q','Q1'],['AAAAAAAAAAA','A11'],['CCDDCC','C2D2C2']))

challenge('rotate', 'Rotate the shifts', 'Medium', 'Arrays',
  'Rotate a roster to the right by a nonnegative number of shifts. Each shift moves the last worker to the front. The number can be very large.',
  'rotate(roster: string[], shifts: number): string[]',
  'A whole turn leaves the order unchanged. Use remainder and split at the new starting point.',
  'if (!roster.length) return [];\nconst start = roster.length - shifts % roster.length;\nreturn roster.slice(start).concat(roster.slice(0, start));',
  [[[['A','B','C'],1],['C','A','B']],[[['A','B'],4],['A','B']],[[[],1],[]],[[['A'],0],['A']],[[['A','B','C'],1000000001],['B','C','A']],[[['x','y','z','w'],2],['z','w','x','y']]])

challenge('cancel', 'Undo the manifest', 'Medium', 'Stacks',
  'Each entry adds a label to a stack. The special command `undo` removes the most recent remaining label, if any. Return the final labels in insertion order.',
  'manifest(entries: string[]): string[]',
  'Use `push` for each label and `pop` for an undo, even on an empty stack.',
  'const labels: string[] = [];\nfor (const entry of entries) {\n  if (entry === "undo") labels.pop();\n  else labels.push(entry);\n}\nreturn labels;',
  single([['Kit','Jo','undo','Ada'],['Kit','Ada']],[['undo'],[]],[[],[]],[['A','B','undo','undo','C'],['C']],[['undo','undo','X'],['X']],[['A','A','undo'],['A']]))

challenge('brackets', 'Nested parcels', 'Medium', 'Stacks',
  'Wrapping instructions contain only `()[]{}`. Check that every opener is closed by its matching kind in the proper nesting order. Empty instructions are valid.',
  'wrapped(instructions: string): boolean',
  'Push the expected closer for every opener. Each closer must match the top of the stack.',
  'const closers: Record<string, string> = {"(": ")", "[": "]", "{": "}"};\nconst stack: string[] = [];\nfor (const mark of instructions) {\n  if (closers[mark]) stack.push(closers[mark]);\n  else if (stack.pop() !== mark) return false;\n}\nreturn stack.length === 0;',
  single(['[{}]()',true],['([)]',false],['',true],['(()',false],[']',false],['(([]))',true],['{[}',false]))

challenge('insertion', 'Insert a ticket', 'Medium', 'Search',
  'The ticket numbers are sorted in ascending order. Find the first index where a new ticket can go before any equal numbers. Aim for logarithmic time.',
  'ticketIndex(tickets: number[], value: number): number',
  'Search a half-open range. When the middle value is at least the target, keep that index as a possible answer.',
  'let low = 0, high = tickets.length;\nwhile (low < high) {\n  const mid = Math.floor((low + high) / 2);\n  if (tickets[mid] < value) low = mid + 1;\n  else high = mid;\n}\nreturn low;',
  [[[[3,6,8],7],2],[[[1,4,4,6],4],1],[[[],2],0],[[[1,2],3],2],[[[2,3],0],0],[[[1,1,1],1],0]])

challenge('quiet', 'First clear signal', 'Medium', 'Counting',
  'Return the zero-based index of the first letter that appears exactly once in an uppercase signal. Return -1 if there is none.',
  'clearSignal(signal: string): number',
  'Count letters first. A second pass in the original order finds the earliest unique one.',
  'const counts = new Map<string, number>();\nfor (const ch of signal) counts.set(ch, (counts.get(ch) ?? 0) + 1);\nreturn [...signal].findIndex(ch => counts.get(ch) === 1);',
  single(['ABACB',3],['XX',-1],['',-1],['ABB',0],['Z',0],['AABBCCF',6]))

challenge('busiest', 'Busiest stretch', 'Medium', 'Sliding window',
  'Find the largest total deliveries across exactly k consecutive days. Daily counts are nonnegative. Return 0 when k is not a positive length that fits.',
  'busiest(days: number[], k: number): number',
  'Keep a rolling total. Add the newest day and remove the day that just left the window.',
  'if (k < 1 || k > days.length) return 0;\nlet total = 0, best = 0;\nfor (let i = 0; i < days.length; i++) {\n  total += days[i];\n  if (i >= k) total -= days[i - k];\n  if (i >= k - 1) best = Math.max(best, total);\n}\nreturn best;',
  [[[[4,1,7,2],2],9],[[[1,2],3],0],[[[],0],0],[[[5],1],5],[[[4,5,0],2],9],[[[1,2,3],3],6],[[[8,2],0],0]])

challenge('anagrams', 'Scrambled addresses', 'Medium', 'Counting',
  'Group lowercase words made of the same letters with the same counts. Keep each group in input order. Order the groups by their first appearance.',
  'groupWords(words: string[]): string[][]',
  'Sorting the letters in a word gives a shared map key. A map remembers when a group was first added.',
  'const groups = new Map<string, string[]>();\nfor (const word of words) {\n  const key = [...word].sort().join("");\n  const group = groups.get(key) ?? [];\n  group.push(word);\n  groups.set(key, group);\n}\nreturn [...groups.values()];',
  single([['sea','port','ase'],[['sea','ase'],['port']]],[['a','aa','a'],[['a','a'],['aa']]],[[],[]],[['',''],[['','']]],[['bag','gab','bay','yab'],[['bag','gab'],['bay','yab']]],[['c','a','b'],[['c'],['a'],['b']]]))

challenge('platforms', 'Merge arrivals', 'Medium', 'Arrays',
  'Two lists of arrival times are already sorted. Return one sorted list, keeping every duplicate. Try to visit each time only once.',
  'arrivals(a: number[], b: number[]): number[]',
  'Keep an index in each list. Take the smaller next time until one list is empty.',
  'let i = 0, j = 0;\nconst merged: number[] = [];\nwhile (i < a.length && j < b.length) {\n  merged.push(a[i] <= b[j] ? a[i++] : b[j++]);\n}\nreturn merged.concat(a.slice(i), b.slice(j));',
  [[[[2,6],[1,4]],[1,2,4,6]],[[[2],[2]],[2,2]],[[[],[]],[]],[[[],[7]],[7]],[[[3,4],[]],[3,4]],[[[1,1,5,9],[1,2,3]],[1,1,1,2,3,5,9]]])

challenge('fold', 'Fold the timetable', 'Medium', 'Matrix',
  'Swap the rows and columns of a rectangular timetable. Every row has the same length. Empty input or rows of length zero give [].',
  'transpose(table: number[][]): number[][]',
  'Each column index in the first row produces a new row. Read that index from every original row.',
  'return (table[0] ?? []).map((_, column) => table.map(row => row[column]));',
  single([[[1,2,3],[4,5,6]],[[1,4],[2,5],[3,6]]],[[[8],[9]],[[8,9]]],[[],[]],[[[],[]],[]],[[[4,2]],[[4],[2]]],[[[1,2],[5,4]],[[1,5],[2,4]]]))

challenge('priority', 'Express line', 'Medium', 'Objects',
  'Dispatch riders in descending priority order. When priorities tie, preserve arrival order. Return the names only.',
  'dispatch(riders: {name: string, priority: number}[]): string[]',
  'A stable numeric sort leaves ties in place. Map the sorted records to their names.',
  'return [...riders].sort((a, b) => b.priority - a.priority)\n  .map(rider => rider.name);',
  single([[{name:'Kit',priority:2},{name:'Pip',priority:5}],['Pip','Kit']],[[{name:'Z',priority:2},{name:'A',priority:2}],['Z','A']],[[],[]],[[{name:'A',priority:-1}],['A']],[[{name:'B',priority:2},{name:'A',priority:10},{name:'C',priority:2}],['A','B','C']],[[{name:'R',priority:0},{name:'S',priority:-1},{name:'T',priority:2}],['T','R','S']]))

challenge('layover', 'Overlapping shifts', 'Medium', 'Intervals',
  'Each shift is a pair of start and end times. Combine overlapping or touching shifts and return the merged pairs in ascending time order.',
  'combine(shifts: number[][]): number[][]',
  'Sort by starting time. Compare each next start with the end of the last combined shift.',
  'const result: number[][] = [];\nfor (const [start, end] of shifts.sort((a, b) => a[0] - b[0])) {\n  const last = result.at(-1);\n  if (last && last[1] >= start) last[1] = Math.max(last[1], end);\n  else result.push([start, end]);\n}\nreturn result;',
  single([[[1,4],[3,6],[9,10]],[[1,6],[9,10]]],[[[5,7],[1,5]],[[1,7]]],[[],[]],[[[1,8],[2,5],[6,9]],[[1,9]]],[[[4,4]],[[4,4]]],[[[5,8],[1,2],[5,7]],[[1,2],[5,8]]]))

challenge('profit', 'Best run of days', 'Medium', 'Dynamic programming',
  'Choose a nonempty stretch of consecutive days with the largest sum of profits. A loss is negative. The input has at least one day. Return the sum.',
  'bestRun(profits: number[]): number',
  'At each day, choose the better of starting fresh or extending yesterday’s best ending. Track the best sum anywhere.',
  'let ending = profits[0], best = ending;\nfor (const value of profits.slice(1)) {\n  ending = Math.max(value, ending + value);\n  best = Math.max(best, ending);\n}\nreturn best;',
  single([[-1,4,-2,7,-9],9],[[-5,-2,-4],-2],[[8],8],[[1,2,3],6],[[5,-9,4],5],[[-5,0,-1],0]))

challenge('rise', 'Sell the tickets', 'Medium', 'Arrays',
  'You may buy a ticket on one day and sell it on a later day. Return the highest possible profit, or zero if it is better to skip the trade.',
  'bestTrade(prices: number[]): number',
  'Remember the cheapest earlier price as you scan. Compare the profit from selling today with the best so far.',
  'let best = 0, low = Infinity;\nfor (const price of prices) {\n  best = Math.max(best, price - low);\n  low = Math.min(low, price);\n}\nreturn best;',
  single([[7,2,8,1,6],6],[[5,4,3],0],[[],0],[[4],0],[[2,2,2],0],[[0,3,6,9],9]))

challenge('bundles', 'Fewest boats', 'Medium', 'Greedy',
  'Each boat carries up to two parcels with a combined weight at most the limit. Every parcel fits alone. Return the minimum number of boats to carry them all.',
  'boats(weights: number[], limit: number): number',
  'Sort the parcels. Always send the heaviest one and add the lightest if it fits.',
  'weights.sort((a, b) => a - b);\nlet light = 0, heavy = weights.length - 1, total = 0;\nwhile (light <= heavy) {\n  if (weights[light] + weights[heavy] <= limit) light++;\n  heavy--;\n  total++;\n}\nreturn total;',
  [[[[3,1,2,2],4],2],[[[4,4,4],5],3],[[[],5],0],[[[1],6],1],[[[1,2,3,4,5],5],3],[[[7,1,1,1,7,5],8],3]])

challenge('distinct', 'Unbroken call signs', 'Medium', 'Sliding window',
  'Find the length of the longest consecutive section of a lowercase message with no repeated letter.',
  'distinctLength(message: string): number',
  'Record the last index of each letter. Slide the left edge past duplicates without ever moving it backward.',
  'const seen = new Map<string, number>();\nlet start = 0, best = 0;\nfor (let i = 0; i < message.length; i++) {\n  start = Math.max(start, (seen.get(message[i]) ?? -1) + 1);\n  best = Math.max(best, i - start + 1);\n  seen.set(message[i], i);\n}\nreturn best;',
  single(['abca',3],['aaaa',1],['',0],['abba',2],['abcdef',6],['abccdef',4],['dvdf',3]))

challenge('diagonal', 'Signal flags', 'Medium', 'Matrix',
  'Return the sum of both diagonals of a square grid. Count a shared center only once. An empty grid gives zero.',
  'flagSum(grid: number[][]): number',
  'Row i contributes columns i and `grid.length - 1 - i`. Check if these refer to the same cell.',
  'let sum = 0;\nfor (let i = 0; i < grid.length; i++) {\n  const other = grid.length - 1 - i;\n  sum += grid[i][i];\n  if (i !== other) sum += grid[i][other];\n}\nreturn sum;',
  single([[[1,2,3],[4,5,6],[7,8,9]],25],[[[2,3],[4,1]],10],[[],0],[[[7]],7],[[[0,-2],[-1,5]],2],[[[1,1,1],[1,0,1],[1,1,1]],4]))

challenge('batches', 'Pack in batches', 'Medium', 'Arrays',
  'Split a list of parcel IDs into consecutive batches of a positive maximum size. Fill each batch except possibly the last. Do not add an empty batch.',
  'batches(ids: number[], size: number): number[][]',
  'Step forward by the batch size. `slice` gracefully stops at the end of the array.',
  'const groups: number[][] = [];\nfor (let i = 0; i < ids.length; i += size) {\n  groups.push(ids.slice(i, i + size));\n}\nreturn groups;',
  [[[[1,2,3,4,5],2],[[1,2],[3,4],[5]]],[[[8,7],3],[[8,7]]],[[[],1],[]],[[[3,3],1],[[3],[3]]],[[[4,2,1,9],2],[[4,2],[1,9]]],[[[7],1],[[7]]]])

challenge('refill', 'Return to zero', 'Medium', 'Counting',
  'Positive numbers are incoming parcels and negative numbers are outgoing parcels. Count the nonempty consecutive stretches with a net change of zero.',
  'balancedRuns(changes: number[]): number',
  'Equal running totals mark the ends of a balanced stretch. Include the starting total of zero once.',
  'const counts = new Map([[0, 1]]);\nlet sum = 0, pairs = 0;\nfor (const delta of changes) {\n  sum += delta;\n  const previous = counts.get(sum) ?? 0;\n  pairs += previous;\n  counts.set(sum, previous + 1);\n}\nreturn pairs;',
  single([[2,-2,2],2],[[0,0],3],[[],0],[[4,3,1],0],[[1,2,-3,3,-3],4],[[-1,1,0],3]))

challenge('next-tide', 'Next higher tide', 'Medium', 'Stacks',
  'For each day return the number of days until a strictly higher tide. Use zero when no later tide is higher.',
  'nextTide(levels: number[]): number[]',
  'Keep unresolved indices on a stack. A new high tide can resolve more than one earlier day.',
  'const waits: number[] = levels.map(() => 0);\nconst stack: number[] = [];\nfor (const [day, height] of levels.entries()) {\n  while (stack.length && levels[stack[stack.length - 1]] < height) {\n    const earlier = stack.pop()!;\n    waits[earlier] = day - earlier;\n  }\n  stack.push(day);\n}\nreturn waits;',
  single([[2,1,3,2],[2,1,0,0]],[[1,1,2],[2,1,0]],[[],[]],[[4],[0]],[[3,2,1],[0,0,0]],[[1,2,3,4],[1,1,1,0]]))

challenge('tower', 'Steps up the tower', 'Medium', 'Dynamic programming',
  'You can climb one or two steps at a time. How many different sequences reach the top exactly? Heights range from 0 to 40. Staying put is one way to climb zero steps.',
  'climbs(height: number): number',
  'The last move started one or two steps below the goal. Add those counts and keep only the latest two.',
  'let a = 1, b = 1;\nfor (let i = 0; i < height; i++) [a, b] = [b, a + b];\nreturn a;',
  single([3,3],[4,5],[0,1],[1,1],[2,2],[10,89],[40,165580141]))

challenge('factor', 'Divide the stock', 'Medium', 'Math',
  'Split two positive stamp counts into as many identical packs as possible without leftovers. Each pack gets an equal share of both kinds. Return the number of packs.',
  'packCount(red: number, blue: number): number',
  'Find the greatest common divisor. Replacing the pair by the second count and the remainder preserves it.',
  'while (blue !== 0) [red, blue] = [blue, red % blue];\nreturn red;',
  [[[12,18],6],[[7,11],1],[[9,9],9],[[1,34],1],[[96,36],12],[[48,144],48]])

challenge('change', 'Fewest stamps', 'Hard', 'Dynamic programming',
  'Make an exact postage amount with the fewest stamps. Each positive denomination is available in unlimited quantity. Amounts range from 0 to 500. Return -1 if impossible.',
  'fewestStamps(values: number[], amount: number): number',
  'Start with zero stamps for zero postage. For each total, try every stamp as the last one used. Keep unreachable totals at Infinity.',
  `const cost = Array<number>(amount + 1).fill(Infinity);
cost[0] = 0;
for (let total = 1; total <= amount; total++) {
  for (const value of values) {
    if (value <= total) cost[total] = Math.min(cost[total], cost[total - value] + 1);
  }
}
return cost[amount] === Infinity ? -1 : cost[amount];`,
  [[[[1,3,4],6],2],[[[2,6],5],-1],[[[],0],0],[[[],3],-1],[[[5,7,10],14],2],[[[2,5,10],27],4],[[[1,8,11],40],5]])

challenge('bridge', 'Cross the archipelago', 'Hard', 'Graphs',
  'Islands are numbered from 0. Each list at index i contains the islands reachable in one hop from i. Return the fewest hops from 0 to the last island, or -1 if unreachable. At least one island exists.',
  'hops(links: number[][]): number',
  'Visit islands in breadth-first order. Record the distance when adding an island to the queue so a cycle cannot add it twice.',
  `const distance = links.map(() => -1);
const queue = [0];
distance[0] = 0;
for (let i = 0; i < queue.length; i++) {
  const from = queue[i];
  for (const to of links[from]) {
    if (distance[to] !== -1) continue;
    distance[to] = distance[from] + 1;
    queue.push(to);
  }
}
return distance[links.length - 1];`,
  single([[[1,2],[3],[1],[]],2],[[[1],[0],[]],-1],[[[]],0],[[[1,3],[2],[3],[]],1],[[[0,1],[0,2],[1,3],[]],3],[[[],[0]],-1]))

challenge('light-houses', 'Light the islands', 'Hard', 'Matrix',
  'A rectangular chart uses 1 for land and 0 for water. Count islands made of land cells connected up, down, left or right. Diagonals do not connect.',
  'islandCount(chart: number[][]): number',
  'Each unvisited land cell starts an island. Mark it and its connected neighbors as water with a stack of coordinates.',
  `let islands = 0;
for (const [y, row] of chart.entries()) {
  for (let x = 0; x < row.length; x++) {
    if (row[x] !== 1) continue;
    islands++;
    const todo = [[x, y]];
    while (todo.length) {
      const [a, b] = todo.pop()!;
      if (chart[b]?.[a] !== 1) continue;
      chart[b][a] = 0;
      todo.push([a-1,b], [a+1,b], [a,b-1], [a,b+1]);
    }
  }
}
return islands;`,
  single([[[1,1,0],[0,0,1]],2],[[[1,0],[0,1]],2],[[],0],[[[0,0,0]],0],[[[1],[1],[1]],1],[[[1,0,1],[1,1,1],[0,0,0],[1,0,1]],3]))

challenge('edit', 'Repair a message', 'Hard', 'Dynamic programming',
  'Find the fewest single-letter insertions, deletions and replacements that turn the first lowercase message into the second. Both have at most 60 letters.',
  'repairs(from: string, to: string): number',
  'For each pair of prefixes, compare the cost of dropping a letter on either side or matching the last letters. An empty prefix costs the other length.',
  `let row = Array.from({length: to.length + 1}, (_, i) => i);
for (let i = 1; i <= from.length; i++) {
  const next = [i];
  for (let j = 1; j <= to.length; j++) {
    const change = from[i-1] === to[j-1] ? 0 : 1;
    next[j] = Math.min(row[j] + 1, next[j-1] + 1, row[j-1] + change);
  }
  row = next;
}
return row[to.length];`,
  [[['bay','day'],1],[['pier','pie'],1],[['',''],0],[['boat',''],4],[['','kit'],3],[['post','spot'],2],[['tide','tide'],0],[['sand','stand'],1]])

challenge('trade-winds', 'Wind at your back', 'Hard', 'Dynamic programming',
  'Sail on any days in order, skipping as many as you wish. Each chosen wind speed must be strictly higher than the last. Return the longest possible sequence length. There are at most 300 days.',
  'rising(winds: number[]): number',
  'For each day find the best sequence that ends on that day. Earlier days can extend it only if their wind speed is lower.',
  `const lengths = Array<number>(winds.length).fill(1);
for (let i = 0; i < winds.length; i++) {
  for (let j = 0; j < i; j++) {
    if (winds[j] < winds[i]) lengths[i] = Math.max(lengths[i], lengths[j] + 1);
  }
}
return Math.max(0, ...lengths);`,
  single([[3,1,4,2,5],3],[[5,5,5],1],[[],0],[[7,4,2,0],1],[[1,3,2,4,7,5,6],5],[[-5,-2,-4,-1],3]))

challenge('cargo', 'Load the cargo hold', 'Hard', 'Dynamic programming',
  'Each parcel is a pair [weight, value] of positive integers. Carry each parcel at most once. Return the greatest total value within the weight limit, which is an integer from 0 to 500.',
  'cargo(parcels: number[][], limit: number): number',
  'Track the best value for each capacity. Update capacities from high to low so the same parcel is never counted twice.',
  `const best = Array<number>(limit + 1).fill(0);
for (const [weight, value] of parcels) {
  for (let room = limit; room >= weight; room--) {
    best[room] = Math.max(best[room], best[room - weight] + value);
  }
}
return best[limit];`,
  [[[[[2,7],[3,9],[4,10]],5],16],[[[[3,5]],6],5],[[[],5],0],[[[[1,3]],0],0],[[[[4,20],[2,11],[2,11]],4],22],[[[[1,2],[3,7],[2,8]],3],10]])

challenge('decode', 'Nested radio code', 'Hard', 'Stacks',
  'Decode lowercase text and repetitions written as a positive count followed by brackets. Groups can nest and counts can have multiple digits. Inputs are well formed and decode to at most 1000 letters.',
  'decode(code: string): string',
  'Save the text read so far and the count on each opening bracket. On closing, repeat the inner text and append it to the saved prefix.',
  `const stack: [string, number][] = [];
let text = "", count = 0;
for (const ch of code) {
  if (ch >= "0" && ch <= "9") count = count * 10 + Number(ch);
  else if (ch === "[") {
    stack.push([text, count]);
    text = "";
    count = 0;
  } else if (ch === "]") {
    const [prefix, times] = stack.pop()!;
    text = prefix + text.repeat(times);
  } else text += ch;
}
return text;`,
  single(['2[ab]z','ababz'],['2[a3[b]]','abbbabbb'],['',''],['abc','abc'],['10[q]','qqqqqqqqqq'],['x2[a]2[bc]d','xaabcbcd']))

challenge('storm', 'Rain between roofs', 'Hard', 'Arrays',
  'Neighboring roofs have unit width and nonnegative integer heights. How many units of water can collect between them after rain? Water runs off either end.',
  'rainwater(heights: number[]): number',
  'Water at each roof reaches the lower of the tallest barriers on its two sides. Precompute the right maxima, then scan from the left.',
  `const right = heights.slice();
for (let i = right.length - 2; i >= 0; i--) {
  right[i] = Math.max(right[i], right[i+1]);
}
let left = 0, water = 0;
for (const [i, h] of heights.entries()) {
  left = Math.max(left, h);
  water += Math.min(left, right[i]) - h;
}
return water;`,
  single([[4,1,3],2],[[2,0,2,0,3],4],[[],0],[[5,4,2,1],0],[[3,1,1,3],4],[[4,2,0,3,2,5],9]))

challenge('schedule', 'Order the repairs', 'Hard', 'Graphs',
  'There are n jobs numbered from 0 to n - 1. Each pair [a, b] means a must finish before b. Can every job be finished? A job cannot precede itself.',
  'canFinish(n: number, rules: number[][]): boolean',
  'Count outstanding prerequisites. Begin with jobs that have none. Finishing a job removes one prerequisite from each of its dependents.',
  `const next = Array.from({length: n}, (): number[] => []);
const pending = Array<number>(n).fill(0);
for (const [a, b] of rules) {
  next[a].push(b);
  pending[b]++;
}
const ready = pending.flatMap((count, i) => count === 0 ? [i] : []);
for (let i = 0; i < ready.length; i++) {
  for (const job of next[ready[i]]) {
    if (--pending[job] === 0) ready.push(job);
  }
}
return ready.length === n;`,
  [[[3,[[0,1],[1,2]]],true],[[2,[[0,1],[1,0]]],false],[[1,[[0,0]]],false],[[0,[]],true],[[4,[[2,3],[3,2]]],false],[[4,[[0,1],[0,2],[1,3],[2,3]]],true]])

challenge('capacity', 'Size the mail van', 'Hard', 'Search',
  'Ship positive integer weights in order within the given number of days. Load any consecutive portion each day, without splitting any parcel. Return the smallest possible daily capacity. Days is positive. Weights may be empty.',
  'capacity(weights: number[], days: number): number',
  'Try loading in order at a fixed capacity. If it takes too many days, smaller capacities also fail. Search between the heaviest parcel and the total.',
  `let low = Math.max(0, ...weights);
let high = weights.reduce((sum, w) => sum + w, 0);
while (low < high) {
  const size = Math.floor((low + high) / 2);
  let used = 1, load = 0;
  for (const w of weights) {
    if (load + w > size) { used++; load = 0; }
    load += w;
  }
  if (used > days) low = size + 1;
  else high = size;
}
return low;`,
  [[[[2,4,3,1],2],6],[[[5,3],1],8],[[[],5],0],[[[1,2,3],5],3],[[[3,2,2,4,1,4],3],6],[[[7,2,5,10,8],2],18]])

challenge('paths', 'Blocked streets', 'Hard', 'Matrix',
  'Travel from the top left to the bottom right of a rectangular grid, only moving right or down. A 1 is blocked and a 0 is open. Count distinct routes. Each dimension is between 1 and 15.',
  'ways(grid: number[][]): number',
  'Each open square can be reached from above or the left. Store one row of counts and reset a cell to zero when it is blocked.',
  `const counts = Array<number>(grid[0].length).fill(0);
counts[0] = 1;
for (const row of grid) {
  for (const [i, blocked] of row.entries()) {
    if (blocked) counts[i] = 0;
    else if (i > 0) counts[i] += counts[i-1];
  }
}
return counts[counts.length - 1];`,
  single([[[0,0,0],[0,1,0],[0,0,0]],2],[[[0,1],[1,0]],0],[[[0]],1],[[[1]],0],[[[0,0,0],[0,0,0]],3],[[[0,0],[0,1]],0],[[[1,0],[0,0]],0]))

challenge('peak', 'Rolling gust record', 'Hard', 'Sliding window',
  'For every consecutive window of k wind readings, return its maximum, in order. Return [] if k is below 1 or larger than the list. Aim for linear time.',
  'gusts(wind: number[], k: number): number[]',
  'Keep candidate indices in descending order of speed. Evict old indices from the front and weaker candidates from the back.',
  `if (k < 1 || k > wind.length) return [];
const queue: number[] = [], result: number[] = [];
let head = 0;
for (const [i, value] of wind.entries()) {
  if (queue[head] <= i - k) head++;
  while (queue.length > head && wind[queue[queue.length - 1]] <= value) queue.pop();
  queue.push(i);
  if (i >= k - 1) result.push(wind[queue[head]]);
}
return result;`,
  [[[[5,1,4,3],2],[5,4,4]],[[[-2,-3,-1],3],[-1]],[[[5,5,5],2],[5,5]],[[[],1],[]],[[[4,6],1],[4,6]],[[[9,4,3,2,1],3],[9,4,3]],[[[1],0],[]]])

challenge('cover', 'Collect the flags', 'Hard', 'Sliding window',
  'Find the shortest consecutive section of a lowercase signal containing every letter in a required list, including repeats. Return the section itself. Choose the earliest tie. Return "" when impossible or when nothing is required.',
  'collect(signal: string, required: string): string',
  'Track how many copies of each letter are missing. Extend the right side until everything is covered, then shorten from the left.',
  `if (!required) return "";
const need: Record<string, number> = {};
for (const c of required) need[c] = (need[c] ?? 0) + 1;
let left = 0, missing = required.length, best = "";
for (let i = 0; i < signal.length; i++) {
  const c = signal[i];
  if (need[c] > 0) missing--;
  need[c] = (need[c] ?? 0) - 1;
  while (!missing) {
    if (!best || i - left + 1 < best.length) best = signal.slice(left, i + 1);
    if (++need[signal[left++]] > 0) missing++;
  }
}
return best;`,
  [[['cbaxbc','bc'],'cb'],[['abcaab','aab'],'aab'],[['x','yy'],''],[['',''],''],[['abc',''],''],[['zxyaqyb','yq'],'qy'],[['bbac','abc'],'bac']])

challenge('relay', 'Cheapest relay', 'Hard', 'Graphs',
  'A one-way route [from, to, cost] links two of n stations numbered from 0. Costs are positive. Return the cheapest total from 0 to n - 1, or -1 if unreachable. There are 1 to 50 stations.',
  'cheapest(n: number, routes: number[][]): number',
  'Initially only station 0 has a known fare. Each pass over all routes can find a cheaper trip with one more leg. At most n - 1 legs are needed.',
  `const cost = Array<number>(n).fill(Infinity);
cost[0] = 0;
for (let step = 1; step < n; step++) {
  for (const [from, to, price] of routes) {
    cost[to] = Math.min(cost[to], cost[from] + price);
  }
}
return Number.isFinite(cost[n - 1]) ? cost[n - 1] : -1;`,
  [[[3,[[0,2,9],[0,1,2],[1,2,3]]],5],[[2,[[1,0,1]]],-1],[[1,[]],0],[[4,[[2,3,5],[1,2,3],[0,1,2]]],10],[[3,[[0,1,3],[1,0,2]]],-1],[[2,[[0,1,8],[0,1,2]]],2]])

challenge('dictation', 'Split the telegram', 'Hard', 'Dynamic programming',
  'A lowercase telegram lost all its spaces. Return the fewest dictionary words that spell it in order. Words may repeat. Return -1 if impossible. An empty telegram needs zero words.',
  'wordCount(text: string, words: string[]): number',
  'For each reachable prefix, try matching each word at the next position. Remember the cheapest way to reach each new position.',
  `const best = Array<number>(text.length + 1).fill(Infinity);
best[0] = 0;
for (let i = 0; i < text.length; i++) {
  for (const word of words) {
    if (!text.startsWith(word, i)) continue;
    const end = i + word.length;
    best[end] = Math.min(best[end], best[i] + 1);
  }
}
return Number.isFinite(best[text.length]) ? best[text.length] : -1;`,
  [[['baybay',['bay','ba','y']],2],[['kit',['ki','tip']],-1],[['',[]],0],[['port',[]],-1],[['aaaaaa',['aaaa','aaa']],2],[['abc',['a','ab','bc']],2]])

challenge('yard', 'Largest loading bay', 'Hard', 'Stacks',
  'Adjacent piers have unit width and nonnegative integer lengths. A rectangular bay spans consecutive piers and reaches only as far as the shortest one. Return the maximum area, or 0 for no piers.',
  'maxBay(lengths: number[]): number',
  'Keep increasing heights with their earliest start. A shorter pier closes every taller rectangle. Add a final zero to close the remaining rectangles.',
  `const stack: [number, number][] = [];
let best = 0;
for (const [i, height] of [...lengths, 0].entries()) {
  let start = i;
  while (stack.length && stack[stack.length - 1][1] > height) {
    const [left, h] = stack.pop()!;
    best = Math.max(best, h * (i - left));
    start = left;
  }
  stack.push([start, height]);
}
return best;`,
  single([[2,1,5,6,2,3],10],[[3,3,3],9],[[],0],[[0],0],[[1,2,3,4],6],[[5,4,3,2,1],9],[[2,0,2],2]))
