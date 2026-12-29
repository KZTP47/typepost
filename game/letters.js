// The first scene of each stop is in the route book. These lines follow the mail.
const kitLines = [
  [
    'The name’s on. Can you help me count the stamps?',
    'Press the wax down with your thumb. There, it’s sealed.',
    'A return address helps the letter find its way back.',
    'Hang on, there’s another one under my hat.',
    'See that little colon? It tells us what kind of value fits.',
    'I can see the house. It’s the one with the blue door.',
    'I’ll hold the envelope while you write. You can peek at my example if you get stuck.'
  ], [
    'A sailor paid with a ten. How much should I hand back?',
    'Four bags for the ferry. The captain charges the same for each one.',
    'The sign says Pier 8. My label came out as Pier8. I missed a space.',
    'There’s Pip on deck. Let’s write him a greeting.',
    'This one weighs exactly twenty kilos. Does it make the cut?',
    'That boat over there has “Pier” painted on the bow.',
    'We’ve got tickets, but I think we just missed the whistle.'
  ], [
    'I promised to keep this parcel dry. Lucky for us the rain stopped.',
    'I left my key on the ferry. The shopkeeper lent me a spare.',
    'An empty slot is just what we need. This label only says whether it’s full.',
    'Careful with this one. There’s a teacup inside.',
    'Three letters in the box. Take them out one by one.',
    'I need new labels for all three boxes on this street.',
    'It’s five on the dot. Time to open the box?'
  ], [
    'I’ve set the type in the printer. How do we get a ticket out?',
    'Jo is waiting behind Pip. We need a greeting that works for both.',
    'The printer counts tickets in pairs. Can you tell it what to expect back?',
    'Four gull patrol badges, two coins each. I’ll count the change.',
    'Sometimes passengers leave the name blank. Let’s give them a friendly label.',
    'Just one more stamp. There’s a shorter way to write this one.',
    'Could you write the fare rule? I’ll try it with an empty boat first.'
  ], [
    'The scales show three weights. I’d like to keep them in a single list.',
    'The porter found sack number six. Put it behind the other two.',
    'I counted three bags, then five, then two. Let’s check my total.',
    'Elm and Ash sound like a pair of trees. They’re the next two stations.',
    'Leave the light bags with me. The heavy ones go on the cart.',
    'Four letters need a locker. The first one that fits will do.',
    'The guard wants the total weight, even for an empty carriage.'
  ], [
    'The next packet has peas in it. Can we reuse the same label design?',
    'Ada wants to add planting notes, but some of the packets are already sealed.',
    'Ada left one note empty on purpose. Let’s keep it that way.',
    'No farm address yet? That one stays here at the depot.',
    'The serial is already stamped into the paper. We shouldn’t change it.',
    'Ada ordered a refill. I need to keep the original receipt too.',
    'Time to print. I’ll try your label on a few different crops.'
  ], [
    'The gate reads names in capitals. Pass numbers can stay as they are.',
    'Which side of the river? There are only two places we can land.',
    'A postcard slipped in with the parcels. Only the parcels have a weight.',
    'The older slips don’t say what kind they are. Let’s look at their fields.',
    'Some joker put a word in the counting box. Check before we use it.',
    'I want a warning if the keeper adds a third bank someday.',
    'A word goes to the signal lamp. A number goes to the counter.'
  ], [
    'Every press should move the little dial on this machine.',
    'Before its first ticket, each printer needs to know where it lives.',
    'Please keep the dial behind the glass. Customers can use the lever.',
    'Kilos all the way up the mountain. One unit for every scale.',
    'The clerk wears two badges. One for her name and one for the station.',
    'We’re trying a new printer today. It needs to fit the old counter.',
    'Try the press twice, then the spare once. They each need their own count.'
  ], [
    'We can write the greeting as soon as the name arrives.',
    'The destination board uses capitals. Can we tidy the reply when it comes in?',
    'Both ferries sent their times. Keep the early route on the left.',
    'I can’t see the second ferry in the fog. We need a fallback.',
    'Our count arrived as stored text. What if someone sent a word instead?',
    'The boat crew want to borrow our name check. Let’s make its meaning clear.',
    'Even a delayed boat needs a label. Can you cover both outcomes?'
  ], [
    'The gears go in one box. The paper instructions go in another.',
    'I can tell what came out by looking at what went in.',
    'Both the names and the queues have a length. What else do we need?',
    'We usually use paper tags. Sometimes the clockmaker uses serial numbers.',
    'Who’s first? There might be nobody in line yet.',
    'Tie the item to its station. Keep the station in the second spot.',
    'A box for every item, please. Empty shelves can stay empty.'
  ], [
    'The pilot only wants the seat count. Can we look up its type directly?',
    'Someone already wrote the manifest. Let’s get its shape from the real thing.',
    'We can show the public the time and place. Keep the phone number off the board.',
    'Two passengers changed seats. That’s the only part of the booking that changed.',
    'One time for the north dock and one for the south. Make sure both are there.',
    'We’ve changed the receipt twice this week. Can its type follow automatically?',
    'The pilot wants a lookup that remembers exactly which field she asked for.'
  ], [
    'The old instructions are protected. Let’s make an editable version for today.',
    'The lock keeper wants a complete checklist before he opens the gates.',
    'On the radio we say gate-east and gate-west. No other call signs today.',
    'The switches need new names. Keep the old shapes underneath.',
    'The alarm listens for onOpen. It’s fussy about the capital O.',
    'The old register has numbered keys too. Only words go through this printer.',
    'One bell for depth and another for the gate. Each one needs its own message.'
  ], [
    'What happens if both kinds arrive together? Make a prediction before sending.',
    'A mixed bag has to stay here. Test the bag in one go.',
    'The lantern keeper only wants the words. Which branch should disappear?',
    'The crate says “array”. I want to know what’s inside.',
    'Can you tell what the printer returns without actually running it?',
    'The count sheet should have numbers only. Leave the mixed fields off.',
    'Another envelope inside this one. Keep opening until you reach the letter.'
  ], [
    'We’ve got the whole route. Now I need the names a ticket can show.',
    'Add Home after every other stop. Don’t lose their order.',
    'The engine is always in front unless the track is empty.',
    'The engine stays here. Send the remaining cars down to the yard.',
    'Time for the return trip. Our last stop becomes the first.',
    'The platform comes after the slash. Keep both pieces for the ticket.',
    'The night line has more than two stops. Take the route apart one dot at a time.'
  ], [
    'We want to remember north and south exactly as the astronomer wrote them.',
    'The default office has to be on the list. It can’t invent a new stop.',
    'The star catalogue and my letters both use strings for IDs. Don’t mix them up.',
    'A plain letter has no weight field. Can the handler take it anyway?',
    'The astronomer shared her record format in a separate file.',
    'Both teams have requirements. The final record must meet every one.',
    'A sighting sends a number. A note sends text. Link each message to its contents.'
  ], [
    'Pair the command and its cargo before giving them to the sorting machine.',
    'A print job and a weighing job just came in. Let’s run both.',
    'A colon marks a name to fill in. The rest of the address stays put.',
    'Town and street are both hiding in this path. Follow one slash at a time.',
    'The house number is inside the address record. Follow each dot to a field.',
    'Some replies never came. Keep the order of the ones that did.',
    'I see your name on the last envelope. I think you’ll know who signed it.'
  ]
]
