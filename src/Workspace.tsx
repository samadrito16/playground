import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { EditorView } from '@codemirror/view'
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Square,
  Terminal,
  TriangleAlert,
} from 'lucide-react'
import { key, pad, useLab, type Chapter, type Stats, type Progress } from './lab'
import * as fixtures from './sandbox/fixtures.js'
import { run, type Result } from './runner'

function PreviewInput({ preview, starter }: { preview: string; starter: string }) {
  const input =
    preview +
    '\n' +
    starter
      .split('\n')
      .filter((line) => line.includes("from './parda'"))
      .join('\n')
  return (
    <details className="sample">
      <summary>Preview input</summary>
      <pre>{preview}</pre>
      <p>
        {preview.includes('draw(')
          ? 'draw renders JSX. C is your default export and unit contains all your exports.'
          : 'm renders your default component with the given props.'}{' '}
        {preview.includes('log') && 'log prints a value below the preview.'} Use Run to restart.
      </p>
      {Object.entries(fixtures).map(([name, value]) => {
        if (!new RegExp('\\b' + name + '\\b(?!\\s*:)').test(input)) return null
        const list = Array.isArray(value)
        const index = Number(input.match(new RegExp('\\b' + name + '\\[(\\d+)\\]'))?.[1] ?? 0)
        return (
          <div key={name}>
            <b>{list ? name + '[' + index + ']' : name}</b>
            <pre>{JSON.stringify(list ? value[index] : value, null, 2)}</pre>
          </div>
        )
      })}
    </details>
  )
}
const ReactConsole = lazy(() => import('./ReactConsole'))
type Props = {
  c: Chapter
  t: number
  light: boolean
  hard: boolean
  done: Progress
  pass: (id: string) => void
  summary: Stats
}
export default function Workspace({ c, t, light, hard, done, pass, summary }: Props) {
  const { read, save, link, tasks, home, isReact, chapters } = useLab()
  const task = c.tasks[t],
    id = key(c.index, t)
  const [code, setCode] = useState(() => read(id) ?? task.starter)
  const [output, setOutput] = useState<(Result & { checked: boolean; ok: boolean }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [solution, setSolution] = useState(false)
  const [expression, setExpression] = useState('')
  const [lastExpression, setLastExpression] = useState('')
  const hideAnswer = task.prediction && hard && !done[id]
  const primary = task.filename ?? 'exercise.js'
  const [file, setFile] = useState(primary)
  const [showLesson, setLesson] = useState(t === 0)
  const stop = useRef<() => void>(() => {})
  const terminal = useRef<HTMLDivElement>(null)
  const pos = tasks.findIndex((x) => x.id === id)
  const next = tasks[pos + 1] ?? summary.next
  const finished = summary.finished(c)
  const extensions = useMemo(
    () => [
      javascript({ jsx: isReact }),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        'aria-label': isReact ? 'React editor' : 'JavaScript editor',
      }),
    ],
    [],
  )
  useEffect(() => () => stop.current(), [])
  function edit(value: string) {
    setCode(value)
    save(id, value)
    setOutput(null)
  }
  async function execute(checked: boolean, input = '') {
    if (busy) return
    setBusy(true)
    setOutput(null)
    setFile(primary)
    setLastExpression(input)
    const session = run(
      code,
      input ? ':return await (' + input + '\n)' : task.probe,
      task.modules,
      input ? [] : task.forbidden,
    )
    stop.current = session.stop
    const result = await session.promise
    const ok =
      !result.error &&
      result.value === task.expected &&
      (!task.calls || task.calls === result.calls)
    if (checked && ok) pass(id)
    setOutput({ ...result, checked, ok })
    setBusy(false)
    if (terminal.current) terminal.current.scrollTop = 0
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (!isReact && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        execute(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  })
  const success = output?.ok && output.checked
  return (
    <main className="workspace">
      <div className="worknav">
        <a href={home} className="back">
          <ArrowLeft /> <span>Lab overview</span>
        </a>
        <div className="worktitle">
          <span>Ch. {pad(c.index + 1)}</span> {c.title}
        </div>
        <div className="arrows">
          {pos > 0 && (
            <a className="icon" href={tasks[pos - 1].url} title="Previous task">
              <ChevronLeft />
            </a>
          )}
          <span>
            {pos + 1} / {tasks.length}
          </span>
          {next && (
            <a className="icon" href={next.url} title="Next task">
              <ChevronRight />
            </a>
          )}
        </div>
      </div>
      <div className="panels">
        <section className="lesson pane">
          <div className="lessonInner">
            <div className="overline">
              Chapter {pad(c.index + 1)} · {c.section}
            </div>
            <h2>{c.title}</h2>
            <details
              className="reading"
              open={showLesson}
              onToggle={(e) => setLesson(e.currentTarget.open)}
            >
              <summary>
                <BookOpen /> Lesson
              </summary>
              <p>{c.lesson}</p>
              <pre>{c.example}</pre>
              <a className="source" href={c.source} target="_blank" rel="noreferrer">
                Original chapter <ArrowUpRight />
              </a>
            </details>
            <div className="tasklist">
              {c.tasks.map((x, i) => (
                <a
                  href={link(c.index, i)}
                  aria-current={i === t ? 'step' : undefined}
                  className={done[key(c.index, i)] ? 'solved' : ''}
                  key={i}
                  title={x.name}
                >
                  {done[key(c.index, i)] ? <Check /> : i + 1}
                </a>
              ))}
              <small>
                {summary.count(c)} / {c.tasks.length} done
              </small>
            </div>
            <h3 className="taskname">
              {task.name} {done[id] && <CircleCheck className="green" />}
            </h3>
            <p className="instructions">{task.instructions}</p>
            {task.preview && <PreviewInput preview={task.preview} starter={task.starter} />}
            <details className="sample">
              <summary>Test case</summary>
              <pre>{task.sample}</pre>
              {!hideAnswer && !isReact && (
                <>
                  <b>Expected result</b>
                  <pre>{task.expected}</pre>
                </>
              )}
              {task.calls && (
                <>
                  <b>Expected console calls</b>
                  <pre>{task.calls}</pre>
                </>
              )}
            </details>
            {hard && !done[id] ? (
              <div className="locked">
                <Lock /> Solution unlocks after you pass in Hard mode.
              </div>
            ) : (
              <details
                className="sample"
                open={solution}
                onToggle={(e) => {
                  setSolution(e.currentTarget.open)
                  if (e.currentTarget.open) save(id + '-revealed', 'yes')
                }}
              >
                <summary>
                  <Lightbulb /> Solution
                </summary>
                <pre>{task.solution}</pre>
              </details>
            )}
            {finished && (
              <p className="green">
                <CircleCheck /> Chapter complete
              </p>
            )}
          </div>
        </section>
        <section className={isReact ? 'right pane reactPane' : 'right pane'}>
          <div className="tabbar">
            {[primary, ...Object.keys(task.modules ?? {})].map((f) => (
              <button className={file === f ? 'selected' : ''} onClick={() => setFile(f)} key={f}>
                {isReact ? <span className="atom">⚛</span> : <span className="js">JS</span>}
                {f}
              </button>
            ))}
            <div className="stretch" />
            <button
              className="icon"
              aria-label="Reset code"
              title="Reset to starter"
              disabled={busy || file !== primary}
              onClick={() => {
                if (confirm('Replace this draft with the starter code?')) edit(task.starter)
              }}
            >
              <RotateCcw />
            </button>
          </div>
          <div className="editor">
            <CodeMirror
              key={file}
              value={file === primary ? code : task.modules?.[file]}
              readOnly={busy || file !== primary}
              theme={light ? 'light' : oneDark}
              extensions={extensions}
              height="100%"
              onChange={(value) => {
                if (file === primary) edit(value)
              }}
              basicSetup={{
                foldGutter: false,
                highlightActiveLine: true,
                autocompletion: true,
                tabSize: 2,
              }}
            />
          </div>
          {isReact ? (
            <Suspense fallback={<p className="loading">Loading React…</p>}>
              <ReactConsole
                code={code}
                task={task}
                onPass={() => pass(id)}
                next={next?.url ?? home}
                nextText={
                  !next ? 'Review progress' : next.chapter === c ? 'Next task' : 'Next chapter'
                }
                complete={!summary.next}
                finished={finished}
                setBusy={setBusy}
              />
            </Suspense>
          ) : (
            <>
              <div className="controls">
                <span>
                  <Terminal /> Console
                </span>
                <div className="stretch" />
                {busy ? (
                  <button className="secondary" onClick={() => stop.current()}>
                    <Square /> Stop
                  </button>
                ) : (
                  <>
                    <button className="secondary" onClick={() => execute(false)}>
                      <Play /> Run
                    </button>
                    <button
                      className="primary"
                      onClick={() => execute(true)}
                      title="Check code (⌘ Enter)"
                    >
                      <Check /> Check
                    </button>
                  </>
                )}
              </div>
              <div className="consoleBody">
                <div className="terminal" ref={terminal} role="status">
                  {busy ? (
                    'Running…'
                  ) : !output ? (
                    <p>Run the test case to see output here. Use Check to save a pass.</p>
                  ) : (
                    <>
                      {lastExpression && <pre className="accent">&gt; {lastExpression}</pre>}
                      {output.error ? (
                        <strong className="red">
                          <TriangleAlert /> {output.error}
                        </strong>
                      ) : (
                        output.checked && (
                          <strong className={success ? 'green' : 'red'}>
                            {success ? (
                              <>
                                <CircleCheck />{' '}
                                {!summary.next
                                  ? 'All ' + chapters.length + ' chapters complete!'
                                  : finished
                                    ? 'Chapter complete!'
                                    : 'Task passed'}
                              </>
                            ) : (
                              <>
                                <TriangleAlert /> Check failed
                              </>
                            )}
                          </strong>
                        )
                      )}
                      {output.logs.map(([method, line], i) => (
                        <pre
                          key={i}
                          className={method === 'error' ? 'red' : method === 'warn' ? 'accent' : ''}
                        >
                          {line}
                        </pre>
                      ))}
                      {!output.error && (!success || !output.checked) && (
                        <>
                          <pre>Result {output.value}</pre>
                          {output.checked && !hideAnswer && task.expected !== output.value && (
                            <pre className="green">Expected {task.expected}</pre>
                          )}
                          {output.checked && task.calls && task.calls !== output.calls && (
                            <>
                              <pre>Calls {output.calls}</pre>
                              <pre className="green">Expected calls {task.calls}</pre>
                            </>
                          )}
                        </>
                      )}
                      {success && (
                        <a className="advance" href={next?.url ?? home}>
                          {!next
                            ? 'Review progress'
                            : next.chapter === c
                              ? 'Next task'
                              : 'Next chapter'}{' '}
                          <ArrowRight />
                        </a>
                      )}
                    </>
                  )}
                </div>
                <form
                  className="repl"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (expression.trim()) execute(false, expression.trim())
                  }}
                >
                  <ChevronRight />
                  <input
                    value={expression}
                    onChange={(e) => setExpression(e.target.value)}
                    placeholder="Try an expression with your code…"
                    aria-label="Evaluate expression"
                    spellCheck={false}
                    autoComplete="off"
                  />
                  <button
                    disabled={busy || !expression.trim()}
                    title="Evaluate expression"
                    aria-label="Evaluate"
                  >
                    <ArrowRight />
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
