# JavaScript and React labs

Local practice editions of two ChaiCode labs. JavaScript opens by default. Use the tabs on either overview to switch labs.

| Lab | Chapters | Tasks | Project |
| --- | ---: | ---: | --- |
| [JavaScript, inside out](http://127.0.0.1:5173/#/javascript) | 51 | 263 | Run Tapri, a neighborhood chai stall |
| [React](http://127.0.0.1:5173/#/react) | 26 | 106 | Build Parda, a cinema and theatre booking app |

## Start

Use Node 22.12 or newer. Run `npm ci` if dependencies are missing or have changed, then `npm run dev`. Open [the lab](http://127.0.0.1:5173/). No account or API keys are needed.

- Choose **Start lab** or open any chapter. Search by title, chapter number or task name with ⌘K or Ctrl+K.
- Each numbered task has its own file and draft. Open **Test case** to see how the exercise is called. Some tasks include read-only companion files.
- In JavaScript, **Run** executes the sample. The console evaluates an expression against a fresh run of your draft. Try `logOrder("Mira", "chai")` in the first exercise.
- In React, **Preview** renders your JSX as you type. **Run** restarts it with fresh state. Open **Preview input** for the sample props and data. In the samples, `m(props)` mounts the default component, `draw` renders JSX, `C` is the default export and `unit` contains all exports. The booking API uses local sample data. Use fictional contact details at checkout.
- **Check** or ⌘/Ctrl+Enter evaluates the task and records a pass. Use **Next task** to continue. Reset restores only the current starter, leaving earned progress intact.
- Easy mode makes worked solutions available. A first pass earns 10 points in Easy mode or after viewing a solution. An unassisted Hard pass earns 20.
- The labs save drafts, progress and difficulty separately and share your theme. Storage is local to this browser and address. Switching ports, browser profiles or using localhost instead of 127.0.0.1 creates separate storage. Clearing site data erases it.

## Scope and attribution

The chapter sequence and task interfaces follow the public [JavaScript](https://labs.chaicode.com/learn/javascript) and [React](https://labs.chaicode.com/learn/react) outlines. Each lesson links to its public chapter. The [JavaScript cover](https://labs.chaicode.com/covers/javascript.webp) and [React cover](https://labs.chaicode.com/covers/react.webp) are from ChaiCode. Explanations, starter files, prediction snippets, sample data, reference implementations and checks are local adaptations. No paid lesson files, private tests, login data or student records are included.

JavaScript exercises run in disposable workers with a 4.5-second limit. React uses Babel, React 19 and React Router in sandboxed browser previews. Each check starts with a fresh frame. The preview blocks network requests and includes loop guards, but some scripts can still freeze a tab. Only run code you trust. Checks cover selected cases and API requirements. They cannot establish correctness for all possible inputs. Solutions ship locally, so Hard mode is a study preference.

## Development

- `npm run curriculum` regenerates `src/chapters.json` and `src/react.json` from the source groups under `curriculum/`. To rebuild only React, run `node curriculum/react/build.mjs`.
- `npm run build` type-checks and produces a static site in `dist/`. Serve that directory over HTTP, or run `npm run preview`.
- `npm test` runs JavaScript solutions, starters and the timeout check. `npm run test:react` runs all React solutions, starters and solution previews. These tests start their own servers.
- `npm run smoke` and `npm run smoke:react` exercise the interface against the running development server. Set `URL` to test a preview build.
- Tests use installed Google Chrome in fresh browser profiles by default. To use WebKit, run `npx playwright install webkit` once, then prefix the desired command with `WEBKIT=1`.
