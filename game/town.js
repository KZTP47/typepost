stopAt('Maple Quay', 'Promises and safe inputs',
  'A reply from the far bank takes a little while. We can keep working while we wait.',
  'The boatman sent a maple leaf with your receipt. Across the back he’s written tomorrow’s tide times.')

typeLesson('Mail in transit', 'A Promise stands for a result that may arrive later. Complete the type for a promised string.',
  'const reply: Promise<§> = Promise.resolve("Here");', 'string', ['number','Promise<string>'],
  'The angle brackets hold the type you’ll have if the operation succeeds. Look at the quoted reply.',
  'A promise can fulfill with a value or reject with an error. `Promise.resolve` gives us a convenient practice reply without a network request.',
  matches(['typeof reply','Promise<string>']))
lesson('Wait for a name', 'An `async` function returns a promise. Use `await` inside it to get the name before adding a greeting.',
  'async function greet(reply: Promise<string>) {\n  const name = § reply;\n  return "Hello " + name;\n}', 'await', ['typeof','new'],
  'Use the word for waiting. It pauses this function while other work can continue.',
  'Calling `greet` returns a promise of text. After the input succeeds, the function joins the greeting to the actual name.',
  'greet(Promise.resolve("Ada"))','Hello Ada')
lesson('Follow the reply', 'The `then` method runs a callback with a fulfilled value. Turn a promised name into capital letters.',
  'const reply = Promise.resolve("ada");\nconst label = reply.§(name => name.toUpperCase());', 'then', ['catch','finally'],
  'Use the success handler. `catch` handles rejection and `finally` takes no reply as input.',
  '`then` returns a new promise for the transformed value. Returning that promise lets the next caller wait for the full chain.',
  'label','ADA')
lesson('Two ferries', 'We need both scheduled arrival times, in route order. Choose the Promise method that collects them.',
  'const early = Promise.resolve(6);\nconst late = Promise.resolve(9);\nconst arrivals = Promise.§([early, late]);', 'all', ['race','allSettled'],
  '`race` returns the first settled result. `allSettled` wraps each outcome in a status object. We want both raw values.',
  '`Promise.all` keeps input order even if the second ferry arrives first. One rejection rejects the combined promise.',
  'arrivals',[6,9])
lesson('A missed crossing', 'A rejected promise throws at `await`. Which block can return a fallback when that happens?',
  'async function readTime(reply: Promise<number>) {\n  try { return await reply; }\n  § { return 0; }\n}', 'catch', ['finally','else'],
  'A catch block handles an error. A return inside finally would replace even a successful result.',
  'Awaiting inside the try block lets this function handle the rejection here. A real schedule should give missing times a distinct meaning.',
  'Promise.all([readTime(Promise.resolve(6)),readTime(Promise.reject("late"))])',[6,0])
lesson('Check the manifest', 'Parsing JSON turns stored text into a value. Treat it as unknown. Write a type check before accepting a numeric bag count.',
  'function readCount(text: string) {\n  const count: unknown = JSON.parse(text);\n  return § ? count : 0;\n}', 'typeof count === "number"', [],
  'Compare `typeof count` to the quoted word number. This test assumes the input is valid JSON.',
  'A type annotation alone cannot validate incoming data. A runtime check protects later calculations. Malformed JSON would also need a catch block.',
  '[readCount("4"),readCount("null"),readCount("true")]',[4,0,0])
typeLesson('A reusable check', 'Tell TypeScript what a true result proves. The return type of this guard should read “value is string”.',
  'function isName(value: unknown): § {\n  return typeof value === "string";\n}', 'value is string', ['boolean','string'],
  'Use a type predicate. It names the parameter first and then says which type it proves.',
  'A boolean annotation alone hides the narrowing from callers. A predicate carries that information across the function boundary. Its implementation must tell the truth.',
  'declare const guest: unknown;\nif (isName(guest)) { const name: string = guest; }')
lesson('A reliable arrival', 'Write an async function body that returns the promised name in uppercase. Return "Delayed" if the promise rejects.',
  'async function label(reply: Promise<string>) {\n  §\n}', 'try {\n  const name = await reply;\n  return name.toUpperCase();\n} catch { return "Delayed"; }', [],
  'Inside `try`, await the name and call `toUpperCase()` on it. Use `catch` to return the fallback.',
  'A caller can wait for one predictable string in either case. The tests include both an ordinary name and a rejected promise.',
  'Promise.all([label(Promise.resolve("ivy")),label(Promise.reject("lost"))])',['IVY','Delayed'])

stopAt('Clocktower', 'Generics and constraints',
  'The clockmaker ships gears and instruction cards. Both fit the same box. Can the label remember which went in?',
  'A small brass gear turns inside the envelope. The clockmaker has drawn an arrow showing which way it spins.')

typeLesson('Keep the input type', 'A generic gives a type a temporary name. Reuse `Item` so a numeric input stays numeric and text stays text.',
  'function keep<Item>(item: Item): § {\n  return item;\n}', 'Item', ['unknown','string'],
  'The name between the angle brackets stands for the type the caller supplies.',
  'A descriptive type parameter tells you what varies. `Item` connects the input and the output without listing every possible type.',
  matches(['ReturnType<typeof keep<number>>','number'],['ReturnType<typeof keep<string>>','string']))
typeLesson('A reusable box', 'Give the contents the type passed between the brackets. A box of gears holds a number and a box of notes holds text.',
  'type Box<Contents> = { inside: § };\ntype GearBox = Box<number>;','Contents',['string','Box<Contents>'],
  'The field should hold the contents directly. A second Box would be a box inside a box.',
  'A generic type is a pattern. `Box<number>` fills in the pattern with number everywhere Contents appears.',
  matches(['GearBox["inside"]','number'],['Box<string>["inside"]','string']))
lesson('Unbox a parcel', 'Use the field on the input. TypeScript can infer the contents from the box the caller gives you.',
  'type Box<Item> = { inside: Item };\nfunction unpack<Item>(box: Box<Item>): Item {\n  return §;\n}', 'box.inside', ['box','Item'],
  '`Item` is a type, so it is gone when the code runs. Use the actual box value.',
  'The type argument can often be inferred from the function argument. The same operation now works on a note and on a number.',
  '[unpack({inside:"note"}), unpack({inside:12})]',['note',12])
typeLesson('A minimum requirement', 'A constraint says what every allowed input must have. Require a numeric `length` field using `extends`.',
  'function size<Item § { length: number }>(item: Item) {\n  return item.length;\n}', 'extends', ['=','in'],
  'A default type after `=` could still be replaced by an incompatible input. Use a constraint.',
  'Text and arrays both have lengths. A plain number doesn’t. Keep the constraint as small as the operation needs.',
  'size("ticket"); size([1, 2]);\n// @ts-expect-error No length\nsize(5);')
typeLesson('The usual label', 'Make text the default type when a caller writes `Tag` without brackets. Allow an explicit numeric tag too.',
  'type Tag<Value § string> = { value: Value };', '=', ['extends','|'],
  'A default type uses the same symbol as a default value in a function.',
  'Defaults make a common use brief. Constraints restrict which types can be supplied. They do different jobs.',
  matches(['Tag["value"]','string'],['Tag<number>["value"]','number']))
lesson('First in line', 'Write the expression for the first item. The output also allows undefined because a list may be empty.',
  'function first<Item>(items: readonly Item[]): Item | undefined {\n  return §;\n}', 'items[0]', [],
  'Index zero is the first position. Reading a missing position returns undefined.',
  'The readonly input documents that looking at a list won’t change it through this parameter. An explicit return type makes the empty case visible to callers.',
  '[first([4,8]),first(["Kit"]),first([]) === undefined]',[4,'Kit',true])
typeLesson('A pair with a place', 'A tuple gives each position its own type. Return a pair containing the item first and its station second.',
  'function tag<Item>(item: Item, station: string): § {\n  return [item, station];\n}', '[Item, string]', ['[string, Item]','(Item | string)[]'],
  'A fixed pair uses brackets around the two types in their exact order.',
  'A general array loses the connection between position and meaning. A two-slot tuple remembers both the order and length.',
  matches(['ReturnType<typeof tag<number>>','[number, string]']))
lesson('Wrap the whole batch', 'Write one return statement that wraps every item in an object with an `inside` field. Leave the input alone.',
  'type Box<Item> = { inside: Item };\nfunction pack<Item>(items: readonly Item[]): Box<Item>[] {\n  §\n}', 'return items.map(item => ({ inside: item }));', [],
  'Use `map`. Put parentheses around the object after the arrow so the braces are read as an object, not a function body.',
  '`Item` carries each element’s type through the transformation. The same implementation handles empty batches, parts and names.',
  '[pack([2]),pack(["gear","bell"]),pack([])]',[[{inside:2}],[{inside:'gear'},{inside:'bell'}],[]])

stopAt('Airship Yard', 'Keys and utility types',
  'The airship crew keep changing the manifest. Let’s get our field names straight from it.',
  'A mechanic sends a square of red sailcloth. It’s lighter than the paper it’s wrapped in.')

typeLesson('Approved fields', 'The `keyof` operator extracts a union of field names. Ask which keys are available on a flight.',
  'type Flight = { pilot: string; seats: number };\ntype Field = § Flight;', 'keyof', ['typeof','readonly'],
  'Flight is a type already. We want the names of its properties.',
  '`keyof Flight` is "pilot" or "seats". Adding another field to Flight automatically updates the list.',
  matches(['Field','"pilot" | "seats"']))
typeLesson('Look up a field type', 'Use a key in brackets to get the type of the seat count.',
  'type Flight = { pilot: string; seats: number };\ntype Capacity = Flight[§];', '"seats"', ['"pilot"','keyof Flight'],
  'Index the type with the exact quoted name of the field.',
  'An indexed access type reads the value type at a key. Using all the keys at once would produce a union of all their value types.',
  matches(['Capacity','number']))
typeLesson('From value to type', 'This manifest already exists as a value. In a type position, `typeof` asks TypeScript for its inferred type.',
  'const manifest = { pilot: "Jo", seats: 4 };\ntype Flight = § manifest;', 'typeof', ['keyof','type'],
  'Use the type query before the variable’s name. Here we want a type, so no JavaScript is executed.',
  'A type query saves a repeated description. The mutable object fields widen to string and number because a future assignment could change them.',
  matches(['Flight','{pilot:string;seats:number}']))
typeLesson('Public timetable', 'Choose just the town and time fields with a built-in utility. Leave the pilot’s home number private.',
  'type Trip = { town: string; hour: number; phone: string };\ntype Board = §<Trip, "town" | "hour">;', 'Pick', ['Omit','Partial'],
  '`Pick` lists fields to keep. `Omit` lists fields to leave out.',
  'The public type describes a view. It doesn’t remove data from an existing object. Construct a fresh object with just those fields before sharing it.',
  matches(['keyof Board','"town" | "hour"'],['Board["hour"]','number']))
typeLesson('Patch a booking', 'Every field may be left out when sending an update. Use the utility that makes them all optional.',
  'type Booking = { seats: number; name: string };\ntype Change = §<Booking>;', 'Partial', ['Required','Readonly'],
  'A partial booking can contain just the changed seat count.',
  '`Partial` changes only the first level. `Required` removes optional markers and `Readonly` prevents assignment through the resulting type.',
  matches(['Change','{seats?:number;name?:string}']))
typeLesson('Two departure boards', 'Build a Record with one number per dock. Supply the key type and value type, separated by a comma.',
  'type Dock = "north" | "south";\ntype Times = Record<§>;', 'Dock, number', [],
  'The first argument says which keys must exist. The second says what every key holds.',
  'A finite key union makes missing entries a type error. An open-ended dictionary needs additional checks for missing keys at runtime.',
  matches(['Times','{north:number;south:number}']))
typeLesson('Read the result', 'Derive the receipt type from the function that makes it. Use a utility on the function type.',
  'function receipt() { return { seat: 3 }; }\ntype Receipt = §<typeof receipt>;', 'ReturnType', ['Parameters','Awaited'],
  '`Parameters` gives the inputs as a tuple. We want the value after return.',
  'Combining `typeof` with `ReturnType` keeps the receipt in sync when the function changes. `Awaited` can then unwrap a promised result.',
  matches(['Receipt','{seat:number}']))
typeLesson('A precise lookup', 'Write the return type that matches the actual key. A pilot lookup should give text, a seat lookup a number.',
  'function readField<Shape, Key extends keyof Shape>(\n  record: Shape, key: Key\n): § {\n  return record[key];\n}', 'Shape[Key]', [],
  'Index the type Shape with the type Key. Use the two capitalized parameters in the same pattern as the return line.',
  'The constraint rejects misspelled field names. The indexed result preserves the relationship between the key and its value.',
  'const flight = {pilot:"Ada",seats:8};\nconst pilot = readField(flight,"pilot");\nconst seats = readField(flight,"seats");\n// @ts-expect-error Only real keys\nreadField(flight,"fuel");\n' + matches(['typeof pilot','string'],['typeof seats','number']))

stopAt('Canal Arch', 'Mapped types and templates',
  'Six lock gates have the same switches. We only need to describe the pattern once.',
  'The canal keeper sends a rubbing of the keystone. The date is older than the town.')

typeLesson('Switches for each gate', 'A mapped type visits each key in a union. Supply the word that reads “for each key in Gate”.',
  'type Gate = "upper" | "lower";\ntype Switches = { [Key § Gate]: boolean };', 'in', ['of','extends'],
  'Use `in` inside the square brackets. The key gets a new value type after the colon.',
  'This creates two required boolean fields. For a uniform result like this you could also use `Record<Gate, boolean>`.',
  matches(['Switches','{upper:boolean;lower:boolean}']))
typeLesson('Editable copy', 'Remove the readonly modifier with a minus sign. Keep each field’s original value type.',
  'type Editable<Shape> = {\n  §readonly [Key in keyof Shape]: Shape[Key]\n};', '-', ['+','?'],
  'A minus removes a modifier. A plus adds one. Here readonly is already written for you.',
  'The mapped type visits every key and uses `Shape[Key]` to carry its type along. A mutable view still refers to the same data unless you make a copy.',
  matches(['Editable<{readonly key:number}>','{key:number}']))
typeLesson('All fields present', 'Write the two symbols that remove optionality from every field.',
  'type Complete<Shape> = {\n  [Key in keyof Shape]§: Shape[Key]\n};', '-?', [],
  'Place a minus and a question mark after the closing bracket.',
  '`-?` makes the field required, like the standard `Required` utility. An explicitly declared undefined can still be a value.',
  matches(['Complete<{town?:string}>','{town:string}']))
typeLesson('Radio call signs', 'A template literal type combines text with a union. Insert the name of the type to allow gate-east and gate-west.',
  'type Bank = "east" | "west";\ntype CallSign = `gate-${§}`;', 'Bank', ['string','"east"'],
  'Use the union above as the moving part. A general string would permit too many names.',
  'The compiler expands the two possibilities without creating strings at runtime. Several unions multiply the number of possibilities.',
  matches(['CallSign','"gate-east" | "gate-west"']))
typeLesson('Rename each switch', 'Key remapping gives each key a different name. Insert `as` before the pattern for the new name.',
  'type Gate = "east" | "west";\ntype Events = {\n  [Key in Gate § `open-${Key}`]: boolean\n};', 'as', ['in','extends'],
  'Use the remapping keyword after the original union. It belongs inside the brackets.',
  'The old key is still available on the right. You can rename fields and keep their original value types in one pass.',
  matches(['Events','{"open-east":boolean;"open-west":boolean}']))
typeLesson('Names for handlers', 'Change the first letter of each key to uppercase. We need onOpen and onClose.',
  'type EventName = "open" | "close";\ntype Handler = `on${§<EventName>}`;', 'Capitalize', ['Uppercase','Lowercase'],
  'Uppercase would change the entire name. Choose the utility that touches the first character.',
  'TypeScript includes several operations on string literal types. These calculate names for the checker. They do not rename a real object.',
  matches(['Handler','"onOpen" | "onClose"']))
typeLesson('Keep only string keys', 'Keys can also be numbers or symbols. Intersect the keys with string before capitalizing them.',
  'type Names<Shape> = {\n  [Key in § as `get${Capitalize<Key>}`]: Shape[Key]\n};', 'keyof Shape & string', [],
  'Start with `keyof Shape` and use an ampersand to keep the part that overlaps with string.',
  'The intersection gives Capitalize only strings. Another spelling is `Extract<keyof Shape, string>`.',
  matches(['Names<{gate: number; 4: boolean}>','{getGate:number}']))
typeLesson('Write a listener type', 'Supply a function type. Each listener should take a parameter called `value` of the matching field type and return `void`.',
  'type Listeners<Shape> = {\n  [Key in keyof Shape & string as `on${Capitalize<Key>}`]:\n    §\n};', '(value: Shape[Key]) => void', [],
  'In a function type, write the parameter and its type inside parentheses. Follow them with an arrow and `void`, which tells callers to ignore the result.',
  'A caller of onDepth now supplies a number. The same pattern gives onGate a string. Each callback stays connected to the field it observes.',
  matches(['Listeners<{depth:number;gate:string}>','{onDepth:(value:number)=>void;onGate:(value:string)=>void}']))
