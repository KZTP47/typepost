// Each stop ends with a delivery the player writes. § is the editable part.
// Run probes live outside the lesson so a working alternative earns the same stamp.
const route = []
function stopAt(place, topic, message, postcard) {
  route.push({place, topic, message, postcard, deliveries: []})
}
function lesson(title, goal, template, answer, choices, hint, explanation, probe, expected, contracts = '') {
  const stop = route.at(-1)
  const id = route.length + '.' + (stop.deliveries.length + 1)
  const pieces = choices.length ? choices.slice() : null
  if (pieces) pieces.splice((route.length * 7 + stop.deliveries.length * 5 + Math.floor(route.length / 2)) % 3, 0, answer)
  stop.deliveries.push({id, title, goal, template, answer, pieces, hint, explanation, probe, expected, contracts})
}
function typeLesson(title, goal, template, answer, choices, hint, explanation, tests) {
  lesson(title, goal, template, answer, choices, hint, explanation, null, null, tests)
}
function matches(...examples) {
  return examples.map(([given, wanted], index) =>
    'type Test' + index + ' = Check<Same<' + given + ', ' + wanted + '>>').join('\n')
}
// Vary the printed data before inserting the player's code. A value copied
// from one label cannot count as a rule that handles different mail.
const additionalChecks = {
  '1.4': [['"Jo"', '"Ada"', 'Ada', 'The second envelope is from Ada. The return label still needs to match.']],
  '2.1': [['4 § 2', '1 § 6', 7, 'One letter and six more should make seven.']],
  '2.2': [
    ['10;', '8;', 5, 'Paying eight coins for three coins of postage should leave five.'],
    ['3;', '7;', 3, 'A price of seven coins should leave three in change.']
  ],
  '2.3': [['4;', '7;', 21, 'Seven bags should cost 21 coins.']],
  '2.4': [['"8"', '"12"', 'Pier 12', 'When we move the ferry to pier 12 the label needs to change too.']],
  '2.5': [['"Pip"', '"Kit"', 'Hello, Kit', 'A greeting for Kit should include Kit’s name.']],
  '2.6': [
    ['weightKg = 20', 'weightKg = 19', true, 'A lighter bag weighing 19 kg should fit too.'],
    ['weightKg = 20', 'weightKg = 21', false, 'A bag weighing 21 kg is too heavy for this ferry.']
  ],
  '2.7': [['destination = "Pier"', 'destination: string = "Bay"', false, 'A boat headed to the bay should fail the pier check.']],
  '2.8': [
    ['isOnTime = false', 'isOnTime = true', true, 'A passenger on time with a ticket can board.'],
    ['hasTicket = true', 'hasTicket = false', false, 'Without a ticket and after departure, boarding should be closed.']
  ],
  '3.1': [['isDark = true', 'isDark = false', 'off', 'Try daytime too. The lamp needs to stay off.']],
  '3.2': [['isRaining = false', 'isRaining = true', 'shed', 'On a rainy day the parcel needs the shed.']],
  '3.3': [
    ['hasSpare = true', 'hasSpare = false', false, 'Without either key the door stays shut.'],
    ['hasShopKey = false', 'hasShopKey = true', true, 'Having both keys should still let us in.']
  ],
  '3.4': [['isFull = false', 'isFull = true', false, 'A full slot has no room left.']],
  '3.8': [
    ['number = 5', 'number = 4', false, 'At 4 it’s still too early for pickup.'],
    ['number = 5', 'number = 6', true, 'At 6 pickup has already started.'],
    ['number = 5', 'number = 9', true, 'The same rule needs to work at 9.']
  ],
  '5.1': [['"Elm", "Ash", "Oak"', '"Pine", "Elm"', 'Pine', 'The first town can change when we take a different train.']],
  '5.3': [['[4, 5]', '[2]', [2,6], 'The new sack should go behind the sacks that are already there.']],
  '5.5': [['["Elm", "Ash"]', '["Moon"]', ['To Moon'], 'Print a label for Moon as well.']],
  '5.6': [['[5, 8, 2, 7]', '[4, 5, 6, 12]', [6,12], 'The second cart should carry 6 and 12 kg, leaving 4 and 5 behind.']],
  '5.7': [['[2, 4, 7]', '[3, 6, 4]', 6, 'If a locker with six slots comes before one with four, use the first one.']],
  '6.1': [['seeds: 12', 'seeds: 18', 18, 'The next packet has 18 seeds. Read the updated count.']]
}
function prepare(delivery, answer) {
  const prefix = delivery.template.split('§')[0].split('\n').at(-1)
  const indent = /^\s*$/.test(prefix) ? prefix : ''
  const fill = template => template.replace('§', () => answer.replaceAll('\n', '\n' + indent))
  const examples = (additionalChecks[delivery.id] || []).map(([from, to, expected, clue]) => ({
    source: fill(delivery.template.replace(from, to)), expected, clue
  }))
  return {source: fill(delivery.template), examples,
    contracts: delivery.contracts, probe: delivery.probe, expected: delivery.expected}
}
