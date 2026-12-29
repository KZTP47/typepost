stopAt('Gull Bay', 'Text, numbers and names',
  'I’m Kit, your mail carrier. I’ll help you read your first line of code.',
  'Pip writes back, “I’m pinning this above my desk. It’s the first letter anyone’s sent to the lighthouse.”')

lesson('A letter for Pip', 'In TypeScript, we put quotes around text. Choose the piece with quotes around Pip, then send the letter.',
  'const recipientName = §;', '"Pip"', ['Pip','42'],
  'Look for a quote on each side of Pip. Without quotes, the computer looks for something already named Pip.',
  'Read it as “keep the text Pip under the name recipientName.” `const` gives a value a name, `=` connects them and `;` ends the instruction. Programmers call text a `string`.',
  'recipientName','Pip')
lesson('Three stamps', 'Pip needs three stamps. Write the count as a number so we could add another stamp to it.',
  'const stampCount = §;', '3', ['"3"','three'],
  'Choose the digit on its own. Quotes turn even digits into text.',
  '`3` is a number. `"3"` is a string that looks like a number. The name `stampCount` tells us exactly what we counted.',
  'stampCount',3)
lesson('The seal is on', 'The envelope is sealed. TypeScript uses `true` for yes and `false` for no. Set the answer to “Is it sealed?”',
  'const isSealed = §;', 'true', ['"true"','false'],
  'Yes is written in lowercase, without quotes.',
  'A yes or no value is called a `boolean`. Starting a name with `is` or `has` makes the question easy to read.',
  'isSealed',true)
lesson('Use the name again', 'The first line remembers who sent the letter. Reuse that name on the return label so both change together.',
  'const senderName = "Jo";\nconst returnLabel = §;', 'senderName', ['"senderName"','recipientName'],
  'A name without quotes asks for the value it holds. Look between `const` and `=` on line one.',
  'The name `senderName` stands for the text Jo. Typing `"senderName"` would print the word senderName on the envelope.',
  'returnLabel','Jo','type Linked = Check<Same<typeof returnLabel, typeof senderName>>')
lesson('One more letter', 'There were two letters. Now there are three. Use `let` for a name whose value you plan to change.',
  '§ letterCount = 2;\nletterCount = 3;', 'let', ['const','change'],
  '`const` fixes a name to its first value. The second line needs to give it another one.',
  'A variable is a name for a value. The second `=` updates this variable. Prefer `const` unless there’s a reason to change what the name holds.',
  'letterCount',3)
typeLesson('A label for text', 'After a colon, tell TypeScript what kind of value is allowed. The address is text. Its type is `string`.',
  'const streetName: § = "Bell Lane";', 'string', ['number','boolean'],
  'Read the colon as “has the type.” A street name can include letters and spaces.',
  'TypeScript checks this rule before the code runs. It can often work out the type on its own. That’s why the earlier lines worked without a colon.',
  matches(['typeof streetName','string']))
lesson('House number', 'The house number is 12. The part after the colon asks for a number. Choose the value that fits.',
  'const houseNumber: number = §;', '12', ['"12"','true'],
  'Use the two digits by themselves. Quotes would turn them into text.',
  '`number` is the rule. `12` is the value. The name `houseNumber` gives that value a purpose.',
  'houseNumber',12)
lesson('Write the return address', 'Your turn at the keyboard. In the gap, type the town name Gull Bay as text, including both quotes.',
  'const townName: string = §;', '"Gull Bay"', [],
  'Type a double quote, then Gull Bay with a space, then a second double quote. Keep both capital letters.',
  'Single or double quotes work when they match. The quotes tell TypeScript where the text starts and ends. They stay off the envelope.',
  'townName','Gull Bay')

stopAt('Sailcloth Pier', 'Expressions and comparisons',
  'The ferry charges by weight. Let’s put the units right in the names.',
  'The captain slips a folded timetable into your bag. One crossing is marked in blue pencil.')

lesson('Two bundles', 'One bag holds four letters and another holds two. Use the plus sign to find their total.',
  'const totalLetters = 4 § 2;', '+', ['-','*'],
  '`+` adds numbers. `-` takes one number away and `*` multiplies.',
  '`4 + 2` is an expression. The computer works it out first, then stores 6 as `totalLetters`.',
  'totalLetters',6)
lesson('Make change', 'A customer pays 10 coins for 3 coins of postage. Subtract the cost from the payment.',
  'const paidCoins = 10;\nconst postageCoins = 3;\nconst changeCoins = §;', 'paidCoins - postageCoins', ['postageCoins - paidCoins','paidCoins + postageCoins'],
  'Start with the amount you received. Take the price away from it.',
  'The order matters for subtraction. Naming both amounts in coins also helps us avoid mixing units.',
  'changeCoins',7)
lesson('Ferry fare', 'Every bag costs 3 coins. Use the multiplication sign in code to price four bags.',
  'const bagCount = 4;\nconst fareCoins = bagCount § 3;', '*', ['+','/'],
  'The star means multiply. A forward slash divides.',
  'Multiplying a count by a price per bag gives the total. If the price changes often, give it a name like `coinsPerBag`.',
  'fareCoins',12)
lesson('Join two lines', 'The address should read Pier 8. The first piece ends with a space. Join the two pieces of text.',
  'const pierNumber = "8";\nconst address = "Pier " § pierNumber;', '+', ['-','==='],
  'The same symbol that adds numbers joins strings.',
  'With text, `+` puts one piece after the other. The space inside the quotes is a real character.',
  'address','Pier 8')
lesson('Personal greeting', 'Backticks let us put a value inside a sentence. Put the name into the gap so Pip sees “Hello, Pip”.',
  'const guestName = "Pip";\nconst greeting = `Hello, ${§}`;', 'guestName', ['"guestName"','greeting'],
  'Inside the curly braces we’re back in code. Use the name from line one, without quotes.',
  'This is a template string. The dollar sign and braces mark the part to fill in. The rest becomes ordinary text.',
  'greeting','Hello, Pip')
lesson('The weight limit', 'Bags weighing exactly 20 kg can travel too. Use the sign for “less than or equal to”.',
  'const weightKg = 20;\nconst fitsOnFerry = weightKg § 20;', '<=', ['<','>'],
  'The little `=` includes the boundary. `<` alone would turn away a bag weighing exactly 20.',
  'A comparison returns a boolean. `fitsOnFerry` is true, so the captain can take this bag.',
  'fitsOnFerry',true)
lesson('Same destination', 'Three equals signs ask if two values match. Check whether this ferry goes to the pier.',
  'const destination = "Pier";\nconst isPierFerry = destination § "Pier";', '===', ['=','!=='],
  'One equals sign assigns. Three ask a question. `!==` asks whether the values differ.',
  'Strict equality checks the type as well as the value. For example, the number 8 and the text "8" are different.',
  'isPierFerry',true)
lesson('Last boarding call', 'Both checks must pass. Type the two ampersands for “and” between them.',
  'const hasTicket = true;\nconst isOnTime = false;\nconst canBoard = hasTicket § isOnTime;', '&&', [],
  'Type `&&`. The alternative `||` would allow either condition alone.',
  'The ticket is valid, but the boat has left. `true && false` gives false. Code can work perfectly even when its answer is no.',
  'canBoard',false)

stopAt('Postbox Row', 'Decisions and loops',
  'I’ve got two mail slots and a pile of letters. Which ones go where?',
  'A shopkeeper sends you a tiny brass key. “For the side door, in case you get here before I open.”')

lesson('After dark', 'An `if` runs the lines between braces when its check is true. Switch the lamp on after dark.',
  'const isDark = true;\nlet lamp = "off";\nif (§) {\n  lamp = "on";\n}', 'isDark', ['!isDark','false'],
  'Use the name that asks whether it’s dark. A leading `!` reverses the answer.',
  'The braces group several instructions into a block. When the check is false, the computer skips that block.',
  'lamp','on')
lesson('A dry place', 'When there’s no rain, leave the parcel on the step. Use `else` for the other path.',
  'const isRaining = false;\nlet dropSpot: string;\nif (isRaining) {\n  dropSpot = "shed";\n} § {\n  dropSpot = "step";\n}', 'else', ['then','if'],
  'The first block handles rain. The second needs one word that means “otherwise”.',
  'Only one branch runs. Both branches give `dropSpot` a value, so it’s ready when we read it.',
  'dropSpot','step')
lesson('Either key works', 'Kit can open the side door with the shop key or the spare. Use the symbol for “or”.',
  'const hasShopKey = false;\nconst hasSpare = true;\nconst canOpen = hasShopKey § hasSpare;', '||', ['&&','==='],
  'Two upright bars let either true value through.',
  'For boolean checks, `||` gives true if at least one check passes. `&&` needs both.',
  'canOpen',true)
lesson('A free slot', 'The slot is empty when it isn’t full. Which expression flips the answer?',
  'const isFull = false;\nconst hasRoom = §;', '!isFull', ['isFull','"false"'],
  'Put the exclamation mark directly before the name.',
  '`!` turns false into true. A positive name like `hasRoom` makes the next decision read naturally.',
  'hasRoom',true)
lesson('Two labels', 'A short choice uses `?` before the yes result and `:` before the no result. A fragile parcel needs the text “Handle gently”.',
  'const isFragile = true;\nconst label = isFragile ? § : "Standard";', '"Handle gently"', ['"Standard"','false'],
  'The first value belongs to the true branch.',
  'A conditional expression produces a value. This one reads “if fragile, Handle gently, otherwise Standard.”',
  'label','Handle gently')
lesson('Count down', 'A `while` loop repeats while its check is true. Take one letter out each time so it ends at zero.',
  'let lettersLeft = 3;\nwhile (lettersLeft > 0) {\n  lettersLeft § 1;\n}', '-=', ['+=','*='],
  '`-= 1` is short for taking one away and saving the new count. The other options never reach zero.',
  'The count goes 3, 2, 1, 0. Check that each trip through a loop brings its stopping condition closer.',
  'lettersLeft',0)
lesson('Number the boxes', 'A `for` loop sets a start, a check, then a change. Include box 3 in the printed list.',
  'let boxLabels = "";\nfor (let box = 1; box § 3; box++) {\n  boxLabels += box;\n}', '<=', ['<','>'],
  '`box++` adds one after each pass. Pick the check that is still true at 3.',
  'Three passes append 1, 2 and 3 to the text. Once box reaches 4, the loop stops.',
  'boxLabels','123')
lesson('The evening pickup', 'Pickup begins at 5. Type a comparison using `hour` that includes 5 and every later hour.',
  'const hour: number = 5;\nconst isPickupTime = §;', 'hour >= 5', [],
  'Start with `hour`. Greater than is `>`. Include the equals sign to allow exactly 5.',
  '`hour >= 5` makes the boundary clear. Try reading it aloud as “hour is at least five.”',
  'isPickupTime',true,'type IsRule = Check<Same<typeof isPickupTime, boolean>>')

stopAt('Gull Point', 'Reusable functions',
  'Every boat needs a label. Can we teach the printer once and let it do the rest?',
  'The gull patrol delivers a very small package. Inside is a train ticket with your name on it.')

lesson('A reusable greeting', 'A function is a named set of steps. `return` sends the result back. Fill in the missing word.',
  'function greet() {\n  § "Ahoy";\n}', 'return', ['const','let'],
  'Think of a printer. What comes back out is its return value.',
  'The parentheses after a name call the function. Every time we call `greet()`, it gives us "Ahoy".',
  'greet()','Ahoy')
lesson('Call the printer', 'The printer is ready. Call it by adding parentheses to its name.',
  'function printTicket() {\n  return "Gull Point";\n}\nconst ticket = §;', 'printTicket()', ['printTicket','"printTicket"'],
  'The name alone is the function itself. A pair of parentheses runs it.',
  'The function runs first. Its result, the text Gull Point, becomes the value of `ticket`.',
  'ticket','Gull Point')
lesson('Pass a name in', 'A parameter is a name for an input. Use the text input so the printer can greet different people.',
  'function greet(guestName: string) {\n  return "Hi " + §;\n}', 'guestName', ['"Kit"','"guestName"'],
  'Each call supplies a new value for the name inside the parentheses.',
  '`greet("Jo")` prints Hi Jo. `greet("Pip")` prints Hi Pip. A name inside a function can hold a different value on each call.',
  '[greet("Jo"),greet("Pip")]',['Hi Jo','Hi Pip'])
typeLesson('Promise a result', 'A type after the closing parenthesis describes the output. Multiplying two numbers gives a number.',
  'function double(count: number): § {\n  return count * 2;\n}', 'number', ['string','boolean'],
  'The input has a type inside the parentheses. What kind of value comes after `return`?',
  'A return type is a promise TypeScript can check. It helps another programmer know how to use the result.',
  matches(['ReturnType<typeof double>','number']))
lesson('Two inputs', 'Each badge costs 2 coins. Pass a count of 4 and a price of 2 in that order.',
  'function price(count: number, coinsEach: number) {\n  return count * coinsEach;\n}\nconst badgeCost = price(§);', '4, 2', ['4 + 2','"4", "2"'],
  'A comma separates the values in a call. Leave the numbers unquoted.',
  'The arguments 4 and 2 fill the parameters from left to right. Short names work when their meanings are precise.',
  'badgeCost',8)
lesson('Default passenger', 'Most tickets are for visitors. Give the input a default so a call with no name prints “Visitor”.',
  'function printName(name § "Visitor") {\n  return name;\n}', '=', [':','==='],
  'A default is a starting value. Use the assignment sign.',
  '`printName()` uses the default. `printName("Jo")` uses Jo instead. Passing `undefined` also selects the default.',
  '[printName(),printName("Jo")]',['Visitor','Jo'])
lesson('A shorter function', 'An arrow function can return one expression. Choose the arrow that joins input to result.',
  'const addStamp = (count: number) § count + 1;', '=>', ['->','>='],
  'The arrow is an equals sign followed by a greater-than sign.',
  'Without braces the expression after the arrow is returned automatically. With braces, write `return` explicitly.',
  '[addStamp(3),addStamp(0)]',[4,1])
lesson('Price the crossing', 'Write the return line. Each person pays 3 coins. The ferry office will try your code with different passenger counts.',
  'function fareCoins(passengers: number): number {\n  §\n}', 'return passengers * 3;', [],
  'Start with `return`, use the parameter `passengers` and multiply it by 3. Finish with a semicolon.',
  'A formula handles an empty boat, one person and a full deck. Naming the output unit makes it clear what the caller receives.',
  '[fareCoins(0),fareCoins(1),fareCoins(7)]',[0,3,21])
