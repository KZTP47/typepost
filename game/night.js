stopAt('Lantern Trail', 'Conditional types and inference',
  'The lantern keeper left a sorting rule for us. This time we’ll sort types before the program runs.',
  'A cut-paper lantern arrives flat in the mail. Fold along the creases and a fox appears in the light.')

typeLesson('A rule for types', 'A conditional type asks whether the left type fits the right one. Use the keyword that performs that test.',
  'type Lane<Item> = Item § string ? "text" : "other";', 'extends', ['===','in'],
  'Read the condition as “can an Item be assigned to string?” The question mark separates the two outcomes.',
  'This is a decision at type-checking time. `Lane<"letter">` becomes "text". `Lane<number>` becomes "other".',
  matches(['Lane<"letter">','"text"'],['Lane<number>','"other"']))
typeLesson('One test per item', 'A bare type parameter on the left distributes the check over a union. What does the rule produce for a number or a string?',
  'type Lane<Item> = Item extends string ? "text" : "other";\ntype Result = Lane<number | string>;\ntype Prediction = §;', '"other" | "text"', ['"other"','"text"'],
  'Test number first, then string. Join the two answers with a vertical bar.',
  'A distributive conditional type treats each union member as a separate input and collects the outputs. The order of members in a union doesn’t matter.',
  matches(['Prediction','Result']))
typeLesson('Test the whole bag', 'Wrap the input in a one-element tuple to prevent distribution. A mixed bag should fail the all-text check.',
  'type AllText<Item> = § extends [string] ? true : false;', '[Item]', ['Item','[string]'],
  'The right side is already wrapped. Use the same brackets on the left with the type parameter inside.',
  'The tuple makes this a single comparison. A tuple holding either a string or a number cannot promise to hold only a string.',
  matches(['AllText<string | number>','false'],['AllText<"a" | "b">','true']))
typeLesson('Filter the union', 'A branch that returns `never` contributes no members to a union. Keep just the text types.',
  'type TextOnly<Item> = Item extends string ? Item : §;', 'never', ['unknown','string'],
  'Choose the type with no possible values. The empty branch will disappear when the results are combined.',
  'This is the idea behind `Extract<Item, string>`. Reversing the branches gives the idea behind `Exclude`.',
  matches(['TextOnly<"oak" | 2 | "elm">','"oak" | "elm"'],['TextOnly<null>','never']))
typeLesson('Read the wrapping', 'Use `infer` to name the type found inside an array. Return that name in the true branch.',
  'type ElementOf<List> =\n  List extends readonly (infer §)[] ? Item : never;', 'Item', ['List','Array'],
  'The new name must match the name used after the question mark.',
  '`infer` captures part of a matching type pattern. A readonly array pattern also accepts ordinary mutable arrays.',
  matches(['ElementOf<readonly [1,2]>','1 | 2'],['ElementOf<boolean[]>','boolean'],['ElementOf<number>','never']))
typeLesson('Read a function', 'Fill the return position in this function pattern. Capture the output under the name `Result`.',
  'type Output<Callable> = Callable extends\n  (...args: never[]) => § ? Result : never;', 'infer Result', [],
  'Introduce the name with `infer`. The rest parameter lets this pattern match functions with different inputs.',
  'We only inspect the output here. The function isn’t being called. Inferring from an overloaded function uses its last signature.',
  matches(['Output<(weight:number)=>string>','string'],['Output<() => 5>','5'],['Output<false>','never']))
typeLesson('Only numeric fields', 'Remap each key to itself if its field is numeric. Remap the other keys to never so they disappear.',
  'type Counts<Shape> = {\n  [Key in keyof Shape as §]: Shape[Key]\n};', 'Shape[Key] extends number ? Key : never', [],
  'Check `Shape[Key]` against number. Keep `Key` on the true side of the conditional and drop the key on the false side.',
  'A mapped type can inspect values while choosing names. This rule deliberately drops a field whose type might also be text.',
  matches(['Counts<{name:string;bags:number;code:number|string}>','{bags:number}'],['Counts<{sealed:boolean}>','{}']))
typeLesson('A tower of promises', 'Write the true branch. If the promise contains another promise, keep opening until you reach the final value.',
  'type Unwrap<Value> = Value extends Promise<infer Inner>\n  ? §\n  : Value;', 'Unwrap<Inner>', [],
  'Use the same type again on the smaller piece named Inner. The false branch is the stopping case.',
  'Recursion applies a rule to a smaller input. For everyday code prefer the built-in `Awaited`, which also handles promise-like objects.',
  matches(['Unwrap<Promise<Promise<"lamp">>>','"lamp"'],['Unwrap<7>','7'],['Unwrap<Promise<boolean>>','boolean']))

stopAt('Moonrise Pass', 'Tuples and recursive types',
  'The night train has a fixed order of stops. Let’s keep every name in its proper place.',
  'The conductor returned your route strip. Each stop has a different moon phase punched through it.')

typeLesson('Preserve the route', 'Keep the literal names and their exact order. Add a const assertion to this array literal.',
  'const stops = ["Elm", "Moon"] §;\ntype Route = typeof stops;', 'as const', ['satisfies string[]','as string[]'],
  'A const assertion asks the checker to keep this literal’s narrowest shape. The result is a readonly tuple.',
  '`const` protects the variable binding. `as const` also preserves the literal values and readonly positions here. Neither freezes the data at runtime.',
  matches(['Route','readonly ["Elm","Moon"]']))
typeLesson('A union of stations', 'Index a tuple with the type for all numeric positions. Collect every possible stop name.',
  'type Route = readonly ["Elm", "Moon", "Hill"];\ntype Station = Route[§];', 'number', ['0','length'],
  'A single index gives one name. Use the number type as the index for all elements.',
  '`Route[number]` produces "Elm", "Moon" or "Hill". This keeps a list of allowed names synchronized with a fixed route.',
  matches(['Station','"Elm" | "Moon" | "Hill"']))
typeLesson('Add a final stop', 'A variadic tuple can expand another tuple in place. Put the original stops before "Home".',
  'type ReturnTrip<Stops extends readonly string[]> =\n  [§, "Home"];', '...Stops', ['Stops','Stops[number]'],
  'Use three dots to spread the individual positions. Without the dots you would nest the list.',
  'The spread preserves each original position and makes room for one more. The result here is a fresh mutable tuple.',
  matches(['ReturnTrip<["Elm","Hill"]>','["Elm","Hill","Home"]'],['ReturnTrip<[]>','["Home"]']))
typeLesson('First car', 'Infer the first tuple member. Use a rest pattern for the remaining positions. Empty tuples should yield never.',
  'type First<Train extends readonly unknown[]> =\n  Train extends readonly [§, ...unknown[]]\n    ? Engine : never;', 'infer Engine', [],
  'Bind the name Engine where the first value would go.',
  'This pattern needs at least one member. A general array might be empty, so this particular rule is best for known tuples.',
  matches(['First<readonly ["red",7]>','"red"'],['First<[]>','never']))
typeLesson('The trailing cars', 'Capture every position after the engine under the name `Cars`.',
  'type Tail<Train extends unknown[]> =\n  Train extends [unknown, §] ? Cars : [];', '...infer Cars', ['infer Cars','...unknown[]'],
  'A rest pattern starts with three dots. Follow them with the keyword that introduces a name.',
  'The first position is ignored. Rest inference preserves the exact types of the remaining cars, even when there are none.',
  matches(['Tail<[1,"bag",true]>','["bag",true]'],['Tail<[0]>','[]']))
typeLesson('Reverse the journey', 'Move the first station to the front of the accumulated return trip. Continue with the remaining stations.',
  'type Reverse<Stops extends unknown[], Trip extends unknown[] = []> =\n  Stops extends [infer First, ...infer Rest]\n    ? § : Trip;', 'Reverse<Rest, [First, ...Trip]>', [],
  'Recurse on Rest. The second argument is a tuple starting with First followed by all of Trip.',
  'Trip starts empty. After A it is [A], and after B it is [B, A]. Carrying the result in a parameter keeps the recursive call in the final position.',
  matches(['Reverse<["A","B","C"]>','["C","B","A"]'],['Reverse<[]>','[]']))
typeLesson('Split the station code', 'A template pattern can infer both sides of a slash. Return a tuple containing the district and platform.',
  'type Split<Code extends string> =\n  Code extends `${infer District}/${infer Platform}`\n    ? § : never;', '[District, Platform]', [],
  'Put the two captured names in brackets with a comma. Keep them in their original order.',
  'A missing slash fails the pattern. With more slashes the first capture stops at the first separator and the second keeps the remainder.',
  matches(['Split<"Elm/3">','["Elm","3"]'],['Split<"Elm">','never'],['Split<"a/b/c">','["a","b/c"]']))
typeLesson('Parse the route', 'Write a recursive true branch. Split a dotted route like "hill.moon.home" into a tuple of all its stations.',
  'type Stations<Path extends string> =\n  Path extends `${infer Head}.${infer Rest}`\n    ? § : [Path];', '[Head, ...Stations<Rest>]', [],
  'Keep Head as the first member. Apply Stations to Rest, then spread that tuple into the remaining positions.',
  'Each step consumes one separator. The base case keeps the final name. Recursive types need a stopping case and have compiler depth limits.',
  matches(['Stations<"hill.moon.home">','["hill","moon","home"]'],['Stations<"port">','["port"]']))

stopAt('Star Observatory', 'Type-safe API design',
  'The observatory and the post office share one log. A mix-up between two kinds of ID could lose a letter.',
  'The astronomer marked a double star on a tiny chart. “From here,” she writes, “they look like a pair of eyes.”')

typeLesson('Check without widening', 'Validate the department table and keep the exact keys the object really has. Use the operator that checks compatibility without replacing the inferred type.',
  'const offices = {\n  dome: 3, desk: 1\n} § Record<string, number>;\ntype Office = keyof typeof offices;', 'satisfies', ['as',':'],
  'Use `satisfies` after the expression. A broad annotation could lose the specific keys.',
  'This table must have numeric values, yet its keys stay "dome" and "desk". The target can still influence how an expression is inferred.',
  matches(['Office','"desk" | "dome"']))
typeLesson('Keep the caller’s literals', 'Use a const type parameter to infer a readonly tuple from an inline list without asking callers for an assertion.',
  'function register<§ Names extends readonly string[]>(names: Names) {\n  return names;\n}\nconst scopes = register(["north", "south"]);', 'const', ['readonly','let'],
  'Write the keyword immediately before the type parameter name. The readonly constraint lets the narrow tuple fit.',
  'Const inference preserves literal detail for an inline argument. It cannot recover exact names from a variable that is already a general string array.',
  matches(['typeof scopes','readonly ["north","south"]']))
typeLesson('One source of truth', 'The list should control which office names are allowed. Stop the default choice from widening the inferred union.',
  'function choose<Office extends string>(\n  offices: Office[], preferred: §<Office>\n) { return preferred; }', 'NoInfer', ['Promise','Uppercase'],
  'Use the utility whose name means “do not infer from here.” The second argument still has to fit.',
  '`NoInfer` blocks candidates from the marked position. The caller must now pick from the office names supplied in the first argument.',
  'choose(["dome","desk"],"desk");\n// @ts-expect-error Cannot add a new office this way\nchoose(["dome","desk"],"moon");')
typeLesson('Separate two IDs', 'Brand a string with a phantom field keyed by a unique symbol. Use the label as the field type so two labels stay distinct.',
  'declare const brand: unique symbol;\ntype Id<Label extends string> = string & {\n  readonly [brand]: §\n};\ntype StarId = Id<"star">;\ntype LetterId = Id<"letter">;', 'Label', ['string','boolean'],
  'The label type needs to survive inside the structure. A general string would make the two IDs interchangeable.',
  'Branding creates a distinction in a structural type system. The phantom field has no runtime validation. Create IDs only after checking real input at a trusted boundary.',
  'declare const star: StarId;\nconst text: string = star;\n// @ts-expect-error IDs must differ\nconst letter: LetterId = star;\n// @ts-expect-error Plain text is not validated\nconst fake: StarId = "raw";')
typeLesson('Safe callbacks', 'A handler for all mail must accept plain letters too. Choose the widest safe parameter for the callback.',
  'type Mail = { to: string };\ntype Parcel = Mail & { weight: number };\nconst handle: (item: Mail) => string =\n  (item: §) => item.to;', 'Mail', ['Parcel','unknown'],
  'A caller is allowed to give only a destination. A function requiring weight would make that call unsafe.',
  'Strict function types check function parameters contravariantly. A callback can accept more inputs than promised. Method declarations have a historical exception.',
  matches(['ReturnType<typeof handle>','string']))
typeLesson('An import with no baggage', 'The shared file exports a type named Observation. Use a type-only import so this dependency disappears from the running JavaScript.',
  'import § { Observation } from "./records";\nconst entry: Observation = { star: "Vega" };','type', ['typeof','interface'],
  'Write `type` between import and the opening brace. The neighboring file provides `export type Observation = { star: string }`.',
  'Modules let files share a public contract. A type-only import is erased. For a function you plan to call you need a value import instead.',
  matches(['typeof entry.star','string']))
typeLesson('Convert a union', 'Place each member in a function input, then infer a single input that works for all those functions. Write the inferred name.',
  'type Merge<Parts> = (\n  Parts extends unknown ? (part: Parts) => void : never\n) extends (part: infer Combined) => void\n  ? § : never;', 'Combined', [],
  'The outer check captures one parameter type. Return that capture. The inner conditional has already distributed over the union.',
  'Inference from multiple parameter positions can produce an intersection. The combined input must meet every requirement. This trick is most useful with compatible record shapes.',
  matches(['Merge<{star:string}|{hour:number}>','{star:string} & {hour:number}']))
typeLesson('Typed dispatch', 'Write the type of the second argument. Pick the payload belonging to the selected event name, keeping the event and contents in sync.',
  'type Events = { sighting: number; note: string };\ndeclare function send<Key extends keyof Events>(\n  event: Key, payload: §\n): void;', 'Events[Key]', [],
  'The type map is Events. Index it with the generic Key. Valid examples include `send("note", "Clear")` and `send("sighting", 3)`.',
  'An indexed access type ties the two arguments together for literal keys. For a variable that could hold several event names, a union of paired tuples can preserve the relationship more precisely.',
  'send("note","clear");send("sighting",4);\n// @ts-expect-error Wrong payload\nsend("note",3);\n// @ts-expect-error Wrong payload\nsend("sighting","four");')

stopAt('Homeward Post', 'Capstone · the night mail',
  'Last bag of the night. Let’s put the whole route together, from incoming data to signed receipts.',
  'One letter left. It’s addressed to you. “You wrote the route that brought me home. See you at the first ferry. Kit.”')

lesson('Inspect an unknown parcel', 'Write a safe condition for the first check. Rule out null and non-objects before looking for a destination field.',
  'function hasAddress(value: unknown): boolean {\n  if (§) {\n    return "to" in value && typeof value.to === "string";\n  }\n  return false;\n}', 'typeof value === "object" && value !== null', [],
  'JavaScript reports null as an object. Combine the typeof test with an explicit null check using `&&`.',
  'The checks establish just enough structure to read the field. A full delivery validator would also check for empty destinations and validate every other required field.',
  '[hasAddress(null),hasAddress({}),hasAddress({to:3}),hasAddress("desk"),hasAddress({to:"Pip"})]',[false,false,false,false,true])
typeLesson('Correlated mail slots', 'Build a union of pairs. For each kind, the first position is its key and the second is that key’s payload type.',
  'type Slots = { print: string; weigh: number };\ntype Command = {\n  [Kind in keyof Slots]: §\n}[keyof Slots];', '[Kind, Slots[Kind]]', [],
  'Build a tuple inside the mapping. The lookup at the end collects those tuples into a union.',
  'Each pair is constructed before creating the union. A tuple of two separate unions would also allow the printer to receive a number.',
  matches(['Command','["print",string] | ["weigh",number]']))
lesson('Run the sorting machine', 'Write both paths. Print text in uppercase, or double a weight and return the resulting number. Check the first position to narrow the second.',
  'type Command = ["print", string] | ["weigh", number];\nfunction run(command: Command) {\n  const [kind, value] = command;\n  §\n}', 'if (kind === "print") return value.toUpperCase();\nreturn value * 2;', [],
  'The const destructuring keeps the pair related. Use an early return for the print case and let the number reach the end.',
  'A tag check on one variable can narrow another variable from the same discriminated tuple, provided their relationship stays intact.',
  '[run(["print","Pip"]),run(["weigh",4]),run(["print","Elm"])]',['PIP',8,'ELM'])
typeLesson('Extract a route parameter', 'A route segment beginning with a colon is a parameter. Capture its name and return it without the colon. Ordinary segments contribute nothing.',
  'type Parameter<Segment extends string> =\n  Segment extends `:${infer Name}` ? § : never;', 'Name', [],
  'The template pattern already stripped off the colon. Return the part it bound to Name.',
  'This small helper separates one decision from the recursive traversal that follows. A literal like ":town" gives "town", while "mail" gives never.',
  matches(['Parameter<":town">','"town"'],['Parameter<"mail">','never']))
typeLesson('Parse a delivery URL', 'Collect every parameter name from a path such as "mail/:town/:street". Write the true branch that processes the head and the rest.',
  'type Parameter<Part> = Part extends `:${infer Name}` ? Name : never;\ntype Keys<Path extends string> =\n  Path extends `${infer Head}/${infer Rest}`\n    ? § : Parameter<Path>;', 'Parameter<Head> | Keys<Rest>', [],
  'Use Parameter on just the first segment. Join it with the recursive result of Keys on Rest using a union.',
  'A literal segment contributes never and disappears from the union. Each recursive step removes one segment. Real routers also need runtime handling for missing or encoded values.',
  matches(['Keys<"mail/:town/:street">','"town" | "street"'],['Keys<"home">','never'],['Keys<":one">','"one"']))
typeLesson('Follow a nested address', 'Resolve a dotted path through nested fields. Write the recursive call for a valid head. The existing never branches reject unknown fields.',
  'type ReadAt<Data, Path extends string> =\n  Path extends `${infer Key}.${infer Tail}`\n    ? Key extends keyof Data\n      ? § : never\n    : Path extends keyof Data ? Data[Path] : never;', 'ReadAt<Data[Key], Tail>', [],
  'Move down one level with `Data[Key]`, then look up Tail on that smaller type. The key check makes this access safe.',
  'The recursion advances through both the text and the data shape. This version models required object properties. Optional fields need an explicit policy for missing values.',
  matches(['ReadAt<{home:{number:7}},"home.number">','7'],['ReadAt<{a:{b:{c:string}}},"a.b.c">','string'],['ReadAt<{home:{}}, "home.missing">','never']))
lesson('Collect the replies', 'Await all the letters together. Keep only the delivered names, in original order. Each promise fulfills with a string or null. A blank string must survive.',
  'async function recipients(\n  replies: Promise<string | null>[]\n): Promise<string[]> {\n  §\n}', 'const names = await Promise.all(replies);\nreturn names.filter(name => name !== null);', [],
  'Give the awaited array a name first. On the next line, filter with a precise null check. Testing truthiness would lose the empty string.',
  'The callback narrows out null, so the resulting array is typed as strings. `Promise.all` keeps the original order. A rejected input would still reject the whole operation.',
  'Promise.all([recipients(["Kit",null,"","Jo"].map(name=>Promise.resolve(name))),recipients([])])',[['Kit','','Jo'],[]])
lesson('The letter home', 'Write the body of this generic function. Keep only signed letters, then return their contents in order. Preserve the original content type and leave the mailbag unchanged.',
  'type Letter<Content> = {\n  signed: boolean;\n  contents: Content;\n};\nfunction deliver<Content>(\n  bag: readonly Letter<Content>[]\n): Content[] {\n  §\n}', 'const signedLetters = bag.filter(letter => letter.signed);\nreturn signedLetters.map(letter => letter.contents);', [],
  'Use `filter` to name the signed letters. Then `map` each one to its contents. A loop with a fresh results array works too.',
  'A name like `signedLetters` tells the next reader what passed the filter. Your function carried Kit’s note, preserved a count of zero and handled an empty mailbag.',
  '[deliver([{signed:true,contents:"Home"},{signed:false,contents:"Lost"},{signed:true,contents:"Kit"}]),deliver([{signed:true,contents:0},{signed:false,contents:9}]),deliver([]),deliver([{signed:true,contents:{id:3}}])]',[['Home','Kit'],[0],[],[{id:3}]],
  matches(['ReturnType<typeof deliver<"Pip">>','"Pip"[]'],['ReturnType<typeof deliver<number>>','number[]']))
