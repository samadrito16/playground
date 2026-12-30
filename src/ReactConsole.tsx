import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleCheck,
  Maximize2,
  Minimize2,
  Monitor,
  Play,
  Square,
  Terminal,
  TriangleAlert,
} from 'lucide-react'
import { runReact } from './reactRunner'
import type { Task } from './lab'

type Props = {
  code: string
  task: Task
  onPass: () => void
  next: string
  nextText: string
  finished: boolean
  complete: boolean
  setBusy: (busy: boolean) => void
}
export default function ReactConsole({
  code,
  task,
  onPass,
  next,
  nextText,
  complete,
  finished,
  setBusy,
}: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const [refresh, bump] = useState(0)
  const [log, setLog] = useState('')
  const [preview, setPreview] = useState(true)
  const [expanded, expand] = useState(false)
  const [message, setMessage] = useState('')
  const [passed, setPassed] = useState(0)
  const [checking, check] = useState(false)
  const session = useRef<ReturnType<typeof runReact> | null>(null)
  useEffect(() => {
    setPassed(0)
    setMessage('')
    setPreview(true)
  }, [code])
  useEffect(() => {
    setLog('')
    let live: ReturnType<typeof runReact> | undefined
    const timer = setTimeout(
      () => {
        if (!stage.current) return
        live = runReact(code, task, stage.current, setLog)
      },
      refresh ? 250 : 500,
    )
    return () => {
      clearTimeout(timer)
      live?.stop()
    }
  }, [code, task, refresh])
  async function test() {
    if (session.current) return
    setPreview(false)
    expand(false)
    setMessage('')
    setPassed(0)
    check(true)
    setBusy(true)
    const run = runReact(code, task)
    session.current = run
    const result = await run.promise
    if (!session.current) return
    session.current = null
    check(false)
    setBusy(false)
    if (result.value === 'passed') {
      setPassed(Number(result.calls))
      onPass()
    } else setMessage(result.error ?? 'Check failed')
  }
  useEffect(
    () => () => {
      session.current?.stop()
      session.current = null
    },
    [],
  )
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        test()
      }
      if (e.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <div className={'react-console' + (expanded ? ' expanded' : '')}>
      <div className="controls">
        <button className="tabBtn" aria-pressed={preview} onClick={() => setPreview(true)}>
          <Monitor />
          Preview
        </button>
        <button className="tabBtn" aria-pressed={!preview} onClick={() => setPreview(false)}>
          {passed ? (
            <CircleCheck className="green" />
          ) : message ? (
            <TriangleAlert className="red" />
          ) : (
            <Terminal />
          )}
          Tests
        </button>
        <div className="stretch" />
        <button
          className="icon"
          title={expanded ? 'Restore panel' : 'Expand panel'}
          onClick={() => expand(!expanded)}
        >
          {expanded ? <Minimize2 /> : <Maximize2 />}
        </button>
        {checking ? (
          <button className="secondary" onClick={() => session.current?.stop()}>
            <Square /> Stop
          </button>
        ) : (
          <>
            <button
              className="secondary"
              onClick={() => {
                setPreview(true)
                bump((n) => n + 1)
              }}
            >
              <Play /> Run
            </button>
            <button className="primary" onClick={test} title="Check code (⌘ Enter)">
              <Check /> Check
            </button>
          </>
        )}
      </div>
      <div className="react-preview" hidden={!preview}>
        <div className="stage" ref={stage} />
        {log && <pre className="preview-log">{log}</pre>}
      </div>
      <div className="terminal" role="status" hidden={preview}>
        {checking ? (
          'Checking your component…'
        ) : passed ? (
          <>
            <strong className="green">
              <CircleCheck />
              {complete
                ? 'All 26 chapters complete!'
                : finished
                  ? 'Chapter complete!'
                  : 'Task passed'}
            </strong>
            <p>
              {passed} {passed === 1 ? 'assertion' : 'assertions'} passed.
            </p>
            <a className="advance" href={next}>
              {nextText}
              <ArrowRight />
            </a>
          </>
        ) : message ? (
          <>
            <strong className="red">
              <TriangleAlert /> Check failed
            </strong>
            <pre>{message}</pre>
          </>
        ) : (
          <p>Press Check to test your work. The test case is in the lesson panel.</p>
        )}
      </div>
    </div>
  )
}
