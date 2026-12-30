import { useEffect, useState, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  Atom,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Code2,
  Flame,
  Layers,
  LibraryBig,
  List,
  Medal,
  Moon,
  Search,
  Sun,
  Trophy,
  X,
  Zap,
} from 'lucide-react'
import { key, pad, useLab, type Progress, type Stats } from './lab'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
const Workspace = lazy(() => import('./Workspace'))
const milestones = [
  { Icon: Zap, title: 'First task' },
  { Icon: Medal, title: 'First chapter' },
  { Icon: Trophy, title: 'Lab complete' },
]
function Root() {
  const { id } = useLab()
  return <App key={id} />
}
function App() {
  const { read, save, stats, route, home, title } = useLab()
  const [current, navigate] = useState(route)
  const [search, setSearch] = useState(false)
  const [light, setLight] = useState(read('theme') === 'light')
  const [hard, setHard] = useState(read('mode') !== 'easy')
  const [done, setDone] = useState<Progress>(() => JSON.parse(read('done') || '{}'))
  const summary = stats(done)
  useEffect(() => {
    const change = () => {
      navigate(route())
      setSearch(false)
      window.scrollTo(0, 0)
    }
    const find = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', find)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', find)
    }
  }, [])
  useEffect(() => {
    document.title = (current ? current.c.title + ' · ' : '') + title + ' · ChaiCode Labs'
    if (current) save('recent', key(current.c.index, current.t))
  }, [current])
  function pass(id: string) {
    if (done[id]) return
    const latest = JSON.parse(read('done') || '{}')
    const next: Progress = {
      ...done,
      ...latest,
      [id]: hard && !read(id + '-revealed') ? 'hard' : 'easy',
    }
    setDone(next)
    save('done', JSON.stringify(next))
  }
  return (
    <div className={'app' + (light ? ' light' : '') + (current ? ' in-lab' : '')}>
      <div id="storage" hidden>
        Browser storage unavailable. Changes may be lost on reload.
      </div>
      <header>
        <nav>
          <a className="logo" aria-label="ChaiCode Labs overview" href={home}>
            <img src="/flask.svg" alt="" />
            <span>
              ChaiCode <b>Labs</b>
            </span>
          </a>
          {current ? (
            <button className="subnav" onClick={() => setSearch(true)}>
              <List /> Chapters <ChevronDown />
            </button>
          ) : (
            <>
              <a className="active navlink" href={home}>
                Learn
              </a>
              <a className="navlink" href={summary.resume.url}>
                Practice
              </a>
            </>
          )}
          <div className="stretch" />
          <button
            className="icon"
            title="Search chapters (⌘K)"
            aria-label="Search chapters"
            onClick={() => setSearch(true)}
          >
            <Search />
          </button>
          <label className="mode">
            {hard ? <Flame /> : <BookOpen />}
            <select
              aria-label="Difficulty"
              value={hard ? 'hard' : 'easy'}
              onChange={(e) => {
                setHard(e.target.value === 'hard')
                save('mode', e.target.value)
              }}
            >
              <option value="hard">Hard mode</option>
              <option value="easy">Easy mode</option>
            </select>
            <ChevronDown />
          </label>
          <button
            className="icon round"
            title="Toggle theme"
            aria-label="Toggle theme"
            onClick={() => {
              save('theme', light ? 'dark' : 'light')
              setLight(!light)
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </nav>
      </header>
      {current ? (
        <Suspense fallback={<div className="loading">Opening editor…</div>}>
          <Workspace
            key={key(current.c.index, current.t)}
            {...current}
            done={done}
            light={light}
            hard={hard}
            pass={pass}
            summary={summary}
          />
        </Suspense>
      ) : (
        <Overview summary={summary} search={() => setSearch(true)} hard={hard} />
      )}
      {search && <Finder close={() => setSearch(false)} summary={summary} />}
    </div>
  )
}

function Overview({
  summary: s,
  search,
  hard,
}: {
  summary: Stats
  search: () => void
  hard: boolean
}) {
  const { link, sections, chapters, read, tasks, title, name, id, isReact } = useLab()
  const recent = !!read('recent') || s.total > 0
  const [expanded, setExpanded] = useState(() => new Set([s.resume.chapter.section]))
  const all = expanded.size === sections.length
  return (
    <main className="home">
      <div className="lab-switch">
        <span>
          <LibraryBig /> Labs
        </span>
        <a href="#/javascript" aria-current={!isReact ? 'page' : undefined}>
          <span className="js">JS</span> JavaScript
        </a>
        <a href="#/react" aria-current={isReact ? 'page' : undefined}>
          <Atom /> React
        </a>
      </div>
      <section className={'hero' + (isReact ? ' reactHero' : '')}>
        <div className="copy">
          <div className="meta">
            {isReact ? <Atom className="atom" /> : <span className="js">JS</span>} {name} <i />{' '}
            Self-paced
          </div>
          <h1>{title}</h1>
          <p>
            {isReact
              ? 'Rebuild Parda’s ticket booking app for Pune’s cinemas and stages. Start with JSX and finish with a working seat picker, checkout and ticket.'
              : 'Take Tapri, a neighborhood chai stall, online. Build the menu, handle orders and run the kitchen as you learn JavaScript.'}
          </p>
          <div className="actions">
            <a className="primary" href={s.resume.url}>
              {!s.next ? 'Review lab' : recent ? 'Continue lab' : 'Start lab'} <ArrowUpRight />
            </a>
            <button
              className="secondary"
              onClick={() =>
                document.querySelector('#curriculum')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              <List /> View chapters
            </button>
          </div>
          <div className="counts">
            <span>
              <BookOpen />
              {chapters.length} chapters
            </span>
            <span>
              <Layers />
              {sections.length} sections
            </span>
            <span>
              <Code2 />
              {tasks.length} tasks
            </span>
          </div>
        </div>
        <div className="visual">
          <img
            src={'/' + id + '.webp'}
            alt={isReact ? 'React · Parda' : 'Tapri chai stall at sunset'}
          />
        </div>
      </section>
      <div className="homegrid">
        <section id="curriculum">
          <div className="sectiontop">
            <h2>Lab curriculum</h2>
            <button
              className="mutedbtn"
              onClick={() => setExpanded(new Set(all ? [] : sections.map((g) => g[0].section)))}
            >
              {all ? 'Collapse' : 'Expand'} all
            </button>
            <button className="icon" aria-label="Find a chapter" onClick={search}>
              <Search />
            </button>
          </div>
          {sections.map((group, i) => {
            const name = group[0].section,
              open = expanded.has(name)
            return (
              <article className="group" key={name}>
                <button
                  className="groupTitle"
                  aria-expanded={open}
                  onClick={() => {
                    const n = new Set(expanded)
                    open ? n.delete(name) : n.add(name)
                    setExpanded(n)
                  }}
                >
                  <span className="num">{pad(i + 1)}</span>
                  <strong>{name}</strong>
                  <small>
                    {group.filter(s.finished).length} / {group.length}
                  </small>
                  <ChevronDown className={open ? 'flip' : ''} />
                </button>
                {open &&
                  group.map((c) => {
                    const t = s.firstOpen(c)
                    return (
                      <a
                        key={c.index}
                        className={'row' + (s.next?.chapter === c ? ' current' : '')}
                        href={link(c.index, t)}
                      >
                        {s.finished(c) ? (
                          <CircleCheck className="green" />
                        ) : (
                          <span className="dot" />
                        )}
                        <span className="chNum">{pad(c.index + 1)}</span>
                        {c.title}
                        <small>
                          {s.count(c) > 0 ? s.count(c) + ' / ' : ''}
                          {c.tasks.length} tasks
                        </small>
                        <ChevronRight />
                      </a>
                    )
                  })}
              </article>
            )
          })}
        </section>
        <aside>
          <div className="progress card">
            <div className="sectiontop">
              <h3>Your progress</h3>
              <strong className="accent">{s.percent}%</strong>
            </div>
            <progress value={s.total} max={tasks.length} />
            <div className="summary">
              {s.completedChapters} of {chapters.length} chapters <i /> {s.total} of {tasks.length}{' '}
              tasks
            </div>
            <div className="level">
              <span className="award">
                <Trophy />
              </span>
              <div>
                <b>{!s.next ? 'Lab complete' : 'Level ' + (1 + Math.floor(s.points / 100))}</b>
                <small>
                  {s.points} points{' '}
                  {s.next ? '· ' + (100 - (s.points % 100)) + ' to next level' : ''}
                </small>
              </div>
            </div>
          </div>
          <div className="card guide">
            <h3>
              {hard ? <Flame /> : <BookOpen />} {hard ? 'Hard' : 'Easy'} mode
            </h3>
            <p>
              {hard
                ? 'Solve each task without viewing the solution to earn 20 points.'
                : 'View worked solutions as you go. Each task earns 10 points.'}{' '}
              Switch modes in the top bar at any time.
            </p>
          </div>
          <div className="card badges">
            <h3>Milestones</h3>
            {milestones.map(({ Icon, title }, i) => {
              const earned = [s.total > 0, s.completedChapters > 0, !s.next][i]
              return (
                <div key={title} className={earned ? 'green' : ''}>
                  <Icon />
                  {title}
                  {earned && <Check style={{ marginLeft: 'auto' }} />}
                </div>
              )
            })}
          </div>
          <p className="local">Progress and drafts are saved in this browser.</p>
        </aside>
      </div>
      <footer>
        Local practice edition{' '}
        <a href={'https://labs.chaicode.com/learn/' + id} target="_blank" rel="noreferrer">
          Original lab <ArrowUpRight />
        </a>
      </footer>
    </main>
  )
}

function Finder({ close, summary }: { close: () => void; summary: Stats }) {
  const { chapters, link } = useLab()
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  const q = query.toLowerCase().trim()
  const rows = chapters.flatMap((c) => {
    const t = c.tasks.findIndex((task) => task.name.toLowerCase().includes(q))
    const match =
      (pad(c.index + 1) + ' ' + c.title + ' ' + c.section).toLowerCase().includes(q) ||
      Number(q) === c.index + 1
    return match || t >= 0 ? [{ c, t: match ? summary.firstOpen(c) : t, byTask: !match }] : []
  })
  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="findbar">
        <Search />
        <input
          aria-label="Find chapter or task"
          autoFocus
          placeholder="Search chapters or tasks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && rows[0]) {
              location.hash = link(rows[0].c.index, rows[0].t)
              close()
            }
          }}
        />
        <button className="icon" onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      <div className="results">
        {rows.map(({ c, t, byTask }) => (
          <a className="row" key={c.index} href={link(c.index, t)} onClick={close}>
            <span className="chNum">{pad(c.index + 1)}</span>
            {c.title}
            {byTask && <small>{c.tasks[t].name}</small>}
            {summary.finished(c) && <Check />}
          </a>
        ))}
        {!rows.length && <p>No matching chapters</p>}
      </div>
    </dialog>
  )
}
createRoot(document.getElementById('root')!).render(<Root />)
