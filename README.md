# JavaScript, inside out

Local practice edition of the [ChaiCode JavaScript lab](https://labs.chaicode.com/learn/javascript). All 51 chapters are available, with 263 individually runnable tasks across eight sections. The first page opens directly to the course.

## Start

Use Node 22.12 or newer. Run `npm ci` if the dependencies are missing, then `npm run dev`. Open [the lab](http://127.0.0.1:5173/). No account or API keys are needed.

- Choose **Start lab** or open any chapter. Search by title, chapter number or function name with ⌘K or Ctrl+K.
- Each numbered task has its own file and draft. Read the lesson and open **Test case** to see how the exercise is called.
- **Run** executes the sample. The console input evaluates a JavaScript expression against a fresh run of your draft. For example, try `logOrder("Mira", "chai")` in the first exercise.
- **Check** or ⌘/Ctrl+Enter evaluates the task and records a pass. Use **Next task** to continue. Reset restores only the current starter, leaving earned progress intact.
- Easy mode makes worked solutions available. A first pass earns 10 points in Easy mode or after viewing a solution. An unassisted Hard pass earns 20.
- Progress, mode and drafts stay in local storage for this browser and address. Switching ports, browser profiles or using localhost instead of 127.0.0.1 creates separate storage. Clearing site data erases it.

## Scope and attribution

The chapter sequence and task interfaces follow the public JavaScript outline and chapter pages. Each lesson links back to its public source. The [cover](https://labs.chaicode.com/covers/javascript.webp) is from ChaiCode. The explanations, starter files, prediction snippets, reference implementations and checks are local adaptations. Some multi-file exercises use supplied, read-only companion modules. No paid lesson files, private tests, login data or student records are included.

The browser runs modules in disposable workers inside sandboxed frames. Each run has a 4.5-second limit. There is no server terminal, AI tutor, account synchronization, official certification or other language lab in this edition. Checks compare outcomes for the supplied cases and selected API constraints. They cannot establish correctness for all possible inputs. Solutions are shipped locally, so Hard mode is a study preference.

## Development

- `npm run curriculum` regenerates `src/chapters.json` from the eight source groups under `curriculum/`. It executes the maintained reference answers in Node. Learner drafts are evaluated only in the browser.
- `npm run build` type-checks and produces a static site in `dist/`. Serve that directory over HTTP, or run `npm run preview`.
- `npm test` runs every solution and every starter in a fresh Chrome profile and verifies the loop timeout. It uses the installed Google Chrome.
- `npm run smoke` checks the interface against the running development server. Set `URL` to test a preview build.
- For WebKit, first run `npx playwright install webkit`. Then run `WEBKIT=1 npm test` and `WEBKIT=1 npm run smoke`.
