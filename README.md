# Typepost

[**Play Typepost**](https://kztp47.github.io/typepost/) in your browser. Help Kit deliver the island’s mail, from putting quotes around Pip’s name to designing a typed sorting machine. The route has 128 deliveries at 16 stops. Each stop earns an illustrated stamp and a reply from someone on the island.

## Play

Open [game/index.html](game/index.html) in a browser with JavaScript, Web Workers and WebAssembly enabled. All the game files, fonts, artwork, TypeScript declarations and the code runner are included. A player needs no account, development tools, API key or application server.

- Choose a code piece, drag it into the editor or type an answer. Press **Send letter** to check it. Enter submits a single line. Ctrl + Enter or Command + Enter submits several lines.
- **Walk me through it** traces a concrete example. **Hint** gives a smaller nudge. Both offer a worked solution. There are no timers, lives or penalties.
- **Route map** opens every topic. **Stamp book** shows replies. **Settings** can hide the suggested pieces so you write from the start.

Switch activities at any time. Select the active tab again to browse its list or guide.

| Activity | What to try |
| --- | --- |
| **Route** | Learn one concept at a time with Kit. Visit any of the 16 stops or replay a delivery. |
| **Typing** | Type any of 128 complete programs. The model points to the first mismatch. Hide it to practice from memory. |
| **Challenges** | Search 64 problems by topic, difficulty and progress. Run the two examples or try your own JSON arguments. Submit for more cases, inspect the first mismatch and revisit your last accepted code. |
| **Sorter** | Write the rule that sends eight parcels to the right bins. Watch them move, fix mistakes and start the next shift with a new rule. |
| **Projects** | Work through eight three-step builds. Make postcards, train tickets, lantern signals, pixel art, a skyline, a sailing route, a forecast or a playable maze. |
| **Playground** | Remix a project or start a named program. Print results with `console.log`, open the drawing guide or call a drawing function in a loop to make a flipbook. Save up to 24 programs and download TypeScript source. The drawing functions belong to Typepost. |

On narrow screens, **Solve** opens Challenges and **Lab** opens the Playground. In Challenges, choose **Daily** for one easy, one medium and one hard problem. Submit all three on the same local calendar day to earn a postmark in the stamp book.

In the full editor, **Ctrl + Enter** runs code or checks typing. **Ctrl + Shift + Enter** submits a challenge. **Tab** inserts two spaces. Press **Esc** then **Tab** to move focus out of the editor. On Mac, use **Command** instead of **Ctrl**.

## Save and move progress

Typepost autosaves your current activity, drafts, completed work, programs and settings in the browser. The disk button at the top shows save status. Open it or choose **Settings** then **Save progress or transfer JSON**.

1. Choose **Save now** for a manual checkpoint or **Export JSON** for a file you can keep. The file contains your code and settings.
2. To restore or move your work, choose **Import JSON**, select the file and review the counts. You can export your current progress before replacing it.
3. Choose **Replace progress** to apply it. The save dialog can restore your previous progress until you reload or close the tab. Imported code runs only when you ask.

The website and a local file have separate saves. Browser profiles and devices also have separate saves. Typepost reads existing route saves and keeps a recovery copy in browser storage when possible. If saving is blocked or another tab has changed your save, export your work before leaving. Clearing site data or closing a private session can remove browser copies. Keep a JSON backup for anything you want to keep long term.

## Releases

GitHub Pages serves the root of `main`. Work on `developer` or send a feature PR there. Only a PR from this repository’s `developer` branch can release to `main`. The game tests run on the proposed merge. KZTP47 reviews that revision in Actions and merges the PR. After release, GitHub syncs `developer` automatically unless new work has arrived. See the [release and test guide](CONTRIBUTING.md) for the steps, including how to replace an outdated test.

To serve a copy, keep `index.html`, `.nojekyll` and the complete `game/` folder together at the publishing root. The site uses relative URLs, including at project paths like `/typepost/`. See GitHub’s [branch publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## What the route teaches

| Stops | Practice |
| --- | --- |
| 1 to 4 | Text, numbers, booleans, variables, types, comparisons, branching, loops and functions |
| 5 to 8 | Arrays, data transformations, objects, interfaces, optional values, unions, narrowing, classes and composition |
| 9 to 12 | Async work, JSON, safe inputs, generics, constraints, indexed access, utilities, key remapping and template literal types |
| 13 to 16 | Conditional inference, distribution, variadic tuples, recursive parsing, branding, variance, type-only imports, correlated commands and a generic mail processor |

Lessons model self-documenting code. `weightKg` names the unit, `isSealed` poses a yes-or-no question, `printTicket` names an action and `signedLetters` explains an intermediate filter. Type parameters such as `Content` are words the reader can follow through a function. The game checks behavior and types. Judging whether a particular name is clear still takes a reader.

## How it works

The build uses [HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything/tree/e6ae89180eda4937193448948601775b6346e087) in native creation mode. The `ga start` scaffold supplied the package, and `ga kit` supplied two MIT components. [Pointer drag](game/vendor/pointer-drag/index.mjs) handles code-piece drops. [Object storage](game/vendor/object-storage/index.mjs) tracks each letter moving between the bag and the delivered inventory. The original component files and licenses are included. [ga.json](ga.json) contains a replay for the Game-Anything player.

- [route.js](game/route.js) defines the lessons and constructs checks. [coast.js](game/coast.js), [rail.js](game/rail.js), [town.js](game/town.js) and [night.js](game/night.js) contain the curriculum. The § symbol marks an editable gap.
- [checker-worker.js](game/checker-worker.js) uses TypeScript 5.9.3 with strict checking and exact optional properties, along with ES2022 standard declarations. Type exercises use compile-time tests. Runtime exercises also run the transpiled answer in a separate QuickJS context with resource limits and test inputs. Some lessons intentionally exclude explicit type assertions and shortcuts that silence checking.
- The challenges are small, focused programs. They use a finite set of examples. Passing those examples cannot establish every property of an arbitrary solution.
- [game.js](game/game.js) handles the route editor and deliveries. [menus.js](game/menus.js) contains the guide, stamp book and navigation. [letters.js](game/letters.js) contains Kit’s dialogue. [walkthroughs.js](game/walkthroughs.js) contains the worked steps.
- [workbench.js](game/workbench.js) shares an editor across the other modes. [practice.js](game/practice.js) manages drills and the [challenge bank](game/challenges.js). [sorter.js](game/sorter.js) generates parcel batches and animates the results.
- [studio.js](game/studio.js) runs [guided projects](game/projects.js) and free programs. [previews.js](game/previews.js) displays the validated frames and handles maze controls.
- [progress.js](game/progress.js) validates saves, migrates existing route progress and uses local storage plus IndexedDB. [backups.js](game/backups.js) handles manual saves and JSON transfers.
- The [asset manifest](game/assets/manifest.json) records the generated illustrations and typefaces. The winged envelope and interface symbols are local SVG artwork. Sound effects are brief, synthesized feedback for a selection or a successful delivery.
- The official TypeScript Handbook explains [conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) and [mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html) in more depth.

## Developer checks

The game is ready to serve as checked in. To run the same checks as GitHub Actions, use Node.js 24 and run these commands from the project root.

```sh
npm ci
npx playwright install chromium
npm run check
```

The checks cover the asset manifest, route answers and distractors, alternate solutions, loop interruption, challenge cases, sorting rules and every project step. The browser suite plays the full route, exercises all activities at phone, tablet and desktop widths, and checks autosave recovery, JSON transfer and blocked storage. Set `TYPEPOST_OUT` to an absolute directory to keep its screenshots. The Pages suite uses a temporary loopback static server to check a repository-style prefix, reopen the game, verify checker startup and reject requests outside that prefix. It shuts down after the test. Use `npm run vendor` to rebuild the included runtime from the pinned packages and both Game-Anything kits.

A separate Game-Anything checkout with its dependencies installed can run `node harness/cli/ga.mjs verify <package-dir> --only packageSafety,assets,player`. Use a staging directory containing `ga.json`, `LICENSE` and `game/` for this check, with the path substituted for the placeholder. The optional GameHub community submission process has separate licensing requirements. No submission is needed to play or to host the site.
