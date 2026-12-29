stopAt('Orchard Station', 'Arrays and data pipelines',
  'There’s a whole trainload of mail. Let’s start with the first sack.',
  'The stationmaster saved your ticket. She’s stamped it with the time of the first morning train.')

lesson('A list of towns', 'Square brackets hold a list, called an array. Choose the first town. Counting positions starts at zero.',
  'const towns = ["Elm", "Ash", "Oak"];\nconst firstTown = towns[§];', '0', ['1','3'],
  'The labels under those three towns would be 0, 1 and 2.',
  'An index is a position in an array. Position 0 holds Elm. Reading beyond the end gives `undefined`, a value that means nothing was there.',
  'firstTown','Elm')
typeLesson('All aboard', 'The train carries weights in kilograms. Write the type for an array of numbers by putting brackets after the item type.',
  'const weightsKg: § = [2, 5, 9];', 'number[]', ['number','string[]'],
  'One number has type `number`. Brackets mean we have a list of them.',
  '`number[]` allows any number of entries, including zero. TypeScript checks each item when you add it.',
  matches(['typeof weightsKg','number[]']))
lesson('Another sack', 'Use `push` to add the late sack to the end of the list.',
  'const sackIds = [4, 5];\nsackIds.§(6);', 'push', ['pop','unshift'],
  '`unshift` adds to the beginning. `pop` removes the last item.',
  'The array now holds 4, 5 and 6. `const` keeps the same array under this name. The contents can still change.',
  'sackIds',[4,5,6])
lesson('Platform total', 'A `for…of` loop visits each item in a list. Supply the bag counts from the three carriages in order.',
  'let totalBags = 0;\nfor (const bags of §) {\n  totalBags += bags;\n}', '[3, 5, 2]', ['[1, 2]','[]'],
  'The three carriages hold 3, 5 and 2 bags, in order. Put those counts after `of`.',
  'The running total starts at zero, becomes 3, then 8 and finally 10. An empty list would leave it at zero.',
  'totalBags',10)
lesson('Labels for each stop', 'The printer needs “To Elm” and “To Ash”. Use `map` to turn each town into a label.',
  'const towns = ["Elm", "Ash"];\nconst labels = towns.§(town => "To " + town);', 'map', ['filter','find'],
  'Choose the operation that builds one new item for each old one.',
  'A function passed to another function is called a callback. `map` calls ours once per town and collects the returned labels in order.',
  'labels',['To Elm','To Ash'])
lesson('Heavy freight', '`filter` keeps entries for which the callback returns true. Only weights above 5 kg belong on this cart.',
  'const weightsKg = [5, 8, 2, 7];\nconst heavy = weightsKg.filter(weight => §);', 'weight > 5', ['weight >= 5','weight < 5'],
  'The 5 kg sack travels with ordinary mail. Leave it off this cart.',
  '`filter` produces a new array. The original weights stay available if we need a second cart.',
  'heavy',[8,7])
lesson('First free locker', 'Find one locker with at least four free slots. `find` returns the first matching value.',
  'const freeSlots = [2, 4, 7];\nconst firstFit = freeSlots.§(slots => slots >= 4);', 'find', ['filter','map'],
  '`filter` would give a list. We only need one number here.',
  'The first match is 4. A search can fail, so the result type includes `undefined`. The next stop covers how to handle that.',
  'firstFit',4)
lesson('Total the train', '`reduce` combines items into one result. Write the expression that adds this bag’s weight to the running total. The final 0 is the starting total.',
  'function totalKg(weights: number[]) {\n  return weights.reduce(\n    (sumKg, weightKg) => §, 0\n  );\n}', 'sumKg + weightKg', [],
  'Each step receives the total so far, `sumKg`, and the next item, `weightKg`. Add them.',
  'The callback’s result becomes the next total. Providing a starting value also makes an empty train weigh zero.',
  '[totalKg([]),totalKg([2,4,8]),totalKg([3])]',[0,14,3])

stopAt('Sunflower Farm', 'Objects and interfaces',
  'Ada grows sunflowers. Her seed packets need a name, a count and sometimes a note.',
  'Ada’s envelope rattles. She tucked three sunflower seeds inside a folded planting calendar.')

lesson('A seed packet', 'An object keeps related facts in named fields inside braces. Use a dot to read the number of seeds.',
  'const packet = { crop: "Sunflower", seeds: 12 };\nconst seedCount = packet.§;', 'seeds', ['crop','count'],
  'Look for the field name immediately before the colon and 12.',
  'A field has a name and a value. `packet.seeds` gives 12. The field `crop` holds the text Sunflower.',
  'seedCount',12)
typeLesson('A shape for packets', 'An interface describes the fields an object needs. Set the missing field type for the crop name.',
  'interface Packet {\n  crop: §;\n  seeds: number;\n}\nconst order: Packet = { crop: "Pea", seeds: 5 };', 'string', ['number','boolean'],
  'The value for crop is quoted text. Its type needs to accept other plant names too.',
  'A type name like `Packet` starts with a capital. A value like `order` starts small. This convention makes them easy to tell apart.',
  matches(['Packet["crop"]','string']))
typeLesson('Sometimes a note', 'The note can be absent. Put a question mark after the field name to make it optional.',
  'interface SeedOrder {\n  count: number;\n  note§: string;\n}\nconst order: SeedOrder = { count: 6 };', '?', ['!','[]'],
  'Optional means an order without a note is still complete.',
  'Reading an absent note returns `undefined`. With exact optional types, leaving the field out and explicitly writing undefined are different promises.',
  matches(['SeedOrder["note"]','string | undefined']))
lesson('An absent note', 'The `??` operator supplies a fallback when a value is missing. Keep a deliberately empty note as it is.',
  'function readNote(order: { note?: string }) {\n  return order.note § "No note";\n}', '??', ['||','&&'],
  '`||` would replace an empty string too. Only null or undefined should trigger this fallback.',
  '`??` lets an empty string, zero or false stay in place. The distinction matters when a customer clears a field on purpose.',
  '[readNote({}),readNote({note:""}),readNote({note:"Dry"})]',['No note','','Dry'])
lesson('Look inside gently', 'A parcel may have no address yet. Use optional chaining to read the farm only when an address is present.',
  'type Parcel = { address?: { farm: string } };\nfunction findFarm(parcel: Parcel) {\n  return parcel.address§farm ?? "Depot";\n}', '?.', ['.','??'],
  'A question mark followed by a dot stops the lookup if the address is missing.',
  '`type` gives a name to a type. Here it names an object shape. The optional lookup yields undefined for missing addresses, so the depot can hold those parcels.',
  '[findFarm({}),findFarm({address:{farm:"West"}})]',['Depot','West'])
typeLesson('Protect the serial', 'The seed count can change. The packet serial must stay fixed through this interface. Mark just that field read-only.',
  'interface Packet {\n  § serial: number;\n  seeds: number;\n}', 'readonly', ['private','static'],
  'Use the word `readonly` before the field name.',
  'A readonly field can be set when an object is made. It blocks later assignments through this type. It doesn’t freeze the actual object at runtime.',
  'declare let packet: Packet;\npacket.seeds = 5;\n// @ts-expect-error The serial must be protected\npacket.serial = 9;')
lesson('Keep the original', 'Copy all the fields with `...`, then change the count on the new object. Keep the old order intact.',
  'const order = { crop: "Pea", seeds: 3 };\nconst refill = { §, seeds: 8 };', '...order', ['order','...order.crop'],
  'The three dots spread the fields of the object into the new braces.',
  'Fields on the right replace earlier ones. This is a shallow copy. An object inside the order would still be shared.',
  '[order.seeds,refill.seeds,refill.crop]',[3,8,'Pea'])
lesson('Print Ada’s labels', 'Write an expression that uses both fields. Ada wants the crop name, a space, a slash, a space and the seed count.',
  'type Order = { crop: string; seeds: number };\nfunction label(order: Order) {\n  return §;\n}', 'order.crop + " / " + order.seeds', [],
  'Read each field through `order`. Join them with the quoted separator `" / "`. A template string works too.',
  'The name `Order` keeps the function signature short. The field names let a reader see the label format directly.',
  '[label({crop:"Pea",seeds:2}),label({crop:"Rice",seeds:9})]',['Pea / 2','Rice / 9'])

stopAt('Iron Bridge', 'Unions and narrowing',
  'A bridge pass can be a number or a word. We need to read both without guessing.',
  'Under the bridge keeper’s sketch, a note reads “If you count the rivets, I owe you tea.”')

typeLesson('Two kinds of pass', 'A union allows either type. Join the two permitted types with a single vertical bar.',
  'type Pass = string § number;\nconst guestPass: Pass = 17;', '|', ['&','||'],
  'A type union uses a single bar. Two bars perform a logical operation on values.',
  'When reading a union, start with what all its members allow. Check which member you have before using a more specific operation.',
  matches(['Pass','number | string']))
lesson('Which kind arrived?', '`typeof` reports the kind of a value. Check for text before calling the string method that changes it to uppercase.',
  'function printPass(pass: string | number) {\n  if (typeof pass === §) {\n    return pass.toUpperCase();\n  }\n  return pass;\n}', '"string"', ['"number"','"text"'],
  'Inside the first branch we need a string. `typeof` spells its answer in lowercase text.',
  'This is narrowing. Inside the branch TypeScript knows the value is text. After the early return only the number case remains.',
  '[printPass("west"),printPass(7)]',['WEST',7])
typeLesson('Which bank?', 'A literal type allows a particular value. Only "east" or "west" may go on this label.',
  'type Bank = "east" | §;', '"west"', ['string','"north"'],
  'A plain string type lets every word through. Use the other permitted word in quotes.',
  'A union of literal types describes a closed set of choices. It catches mistakes such as a misspelled destination while you type.',
  matches(['Bank','"east" | "west"']))
lesson('Two kinds of mail', 'The `kind` field identifies each shape. Check for the parcel before reading its weight.',
  'type Mail = { kind: "card"; ink: string }\n  | { kind: "parcel"; weightKg: number };\nfunction weight(mail: Mail) {\n  return mail.kind === § ? mail.weightKg : 0;\n}', '"parcel"', ['"card"','"bag"'],
  'Look at which object has the `weightKg` field and read the quoted tag beside it.',
  'This is a discriminated union. A shared field with different literal values lets TypeScript connect each tag to its other fields.',
  '[weight({kind:"card",ink:"red"}),weight({kind:"parcel",weightKg:6})]',[0,6])
lesson('Check for a field', 'Older labels have no tag. Ask whether the field called `pier` exists before reading it.',
  'type Stop = { pier: number } | { farm: string };\nfunction describe(stop: Stop) {\n  if ("pier" § stop) return stop.pier;\n  return stop.farm;\n}', 'in', ['of','==='],
  'The operator reads like English. Is "pier" in this object?',
  'An `in` check looks for a property, including inherited properties. Here the two shapes have distinct required fields.',
  '[describe({pier:4}),describe({farm:"Elm"})]',[4,'Elm'])
lesson('Unmarked box', 'A value of type `unknown` must be checked before using it. Accept numbers and return zero for every other input.',
  'function safeCount(value: unknown): number {\n  if (§) return value;\n  return 0;\n}', 'typeof value === "number"', ['value !== null','typeof value === "string"'],
  'Ruling out null still leaves strings and many other values. Prove the exact type you need.',
  'Use `unknown` at a boundary you don’t control. Even after checking the type, a real counter may still need rules for negative or fractional numbers.',
  '[safeCount(8),safeCount(null),safeCount("8")]',[8,0,0])
typeLesson('The last possibility', 'After both banks return, there should be no possible value left. Use the type for an impossible value.',
  'function bankNumber(bank: "east" | "west") {\n  if (bank === "east") return 1;\n  if (bank === "west") return 2;\n  const missed: § = bank;\n  return missed;\n}', 'never', ['number','unknown'],
  '`never` has no possible values. An assignment to it checks that we handled every case.',
  'If a third bank is added, the assignment to never fails. That gives the next maintainer an exact place to update.',
  matches(['ReturnType<typeof bankNumber>','1 | 2']))
lesson('Bridge signal', 'The signal accepts text or a numeric code. Write a guard that returns text in lowercase. Let numbers reach the final line.',
  'function signal(code: string | number) {\n  §\n  return code + 1;\n}', 'if (typeof code === "string") return code.toLowerCase();', [],
  'Use `if` with a `typeof` check. End the text branch with `return code.toLowerCase();`.',
  'An early return keeps the number path on the left margin. Reading the function top to bottom reveals one rule per case.',
  '[signal("OPEN"),signal(9),signal("Go")]', ['open',10,'go'])

stopAt('Cedar Summit', 'Classes and composition',
  'There’s a little machine up here that stamps tickets. Let’s give it a counter.',
  'A pressed cedar sprig falls out of the ticket envelope. It still smells of the summit.')

lesson('Build a counter', 'A class describes how to build objects. Create one counter with `new` and read its starting value.',
  'class Counter {\n  count = 0;\n}\nconst counter = § Counter();','new',['class','typeof'],
  '`new` asks the class to make one instance. The parentheses run its setup.',
  'Each new counter starts with its own count. Changing one counter leaves the others alone.',
  'counter.count',0)
lesson('The current machine', 'A method is a function on an object. Use `this` to update the count on the machine that received the call.',
  'class Counter {\n  count = 0;\n  stamp() { §.count += 1; }\n}', 'this', ['Counter','self'],
  'Within a method called as `counter.stamp()`, the name `this` refers to that counter.',
  'A field stores state over time. A method gives the change a name, so callers can ask to stamp a ticket.',
  '(()=>{const counter=new Counter();counter.stamp();return counter.count})()',1)
lesson('Set it up', 'A constructor runs once when an object is created. Give each machine its station name.',
  'class Printer {\n  station: string;\n  §(station: string) {\n    this.station = station;\n  }\n}', 'constructor', ['start','create'],
  'Use the reserved name for the setup method. TypeScript checks that the field is initialized.',
  'The input `station` exists during construction. The field `this.station` stays on the instance after the constructor finishes.',
  'new Printer("Hill").station','Hill')
typeLesson('One way in', 'Keep the serial counter private to this class. Only its methods should change the counter.',
  'class TicketPress {\n  § serial = 0;\n  issue() { return ++this.serial; }\n}', 'private', ['public','readonly'],
  '`private` keeps this member out of the public interface. A readonly counter couldn’t increase.',
  'TypeScript’s private modifier limits access while checking code. JavaScript fields with a # prefix also enforce privacy at runtime.',
  'const press = new TicketPress();\npress.issue();\n// @ts-expect-error Not a public field\npress.serial = 3;')
lesson('Name the unit', 'Every machine uses the same unit. Read this `static` field through the class itself.',
  'class Scale {\n  static unit = "kg";\n}\nconst label = §.unit;', 'Scale', ['new Scale()','this'],
  'A static field belongs to the class. No machine needs to be built.',
  'Static members are shared at the class level. Use an ordinary field when each instance needs its own value.',
  'label','kg')
typeLesson('Two jobs together', 'A clerk needs both a name and a station. Intersect the two shapes using an ampersand.',
  'type Person = { name: string };\ntype Posting = { station: string };\ntype Clerk = Person § Posting;', '&', ['|','&&'],
  'A union accepts one or the other. An intersection requires both sets of fields together.',
  'TypeScript checks structure. Any object with both required fields fits here, even if it wasn’t created by a particular class.',
  matches(['keyof Clerk','"name" | "station"']))
lesson('A common printer', 'The class promises to meet an interface. Use `implements` to check the promise.',
  'interface Labeler { label(): string }\nclass SummitPress § Labeler {\n  label() { return "Summit"; }\n}', 'implements', ['extends','instanceof'],
  '`implements` checks an interface. `extends` on a class inherits behavior from another class.',
  'The interface tells a caller what is available. The class supplies the working method. You can swap one implementation for another.',
  'new SummitPress().label()','Summit')
lesson('Keep your own count', 'Write the body of `issue`. Add one to this machine’s count, then return the new value.',
  'class TicketPress {\n  private count = 0;\n  issue(): number {\n    §\n  }\n}', 'this.count += 1;\nreturn this.count;', [],
  'Use `this.count` twice. First change it with `+= 1`, then return it. Each press starts at zero.',
  'Two presses on the same machine give 1 and 2. A separate machine still begins at 1. This is why the count belongs to each instance.',
  '(()=>{const first=new TicketPress();return [first.issue(),first.issue(),new TicketPress().issue()]})()',[1,2,1])
