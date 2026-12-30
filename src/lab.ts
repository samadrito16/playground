import javascript from './chapters.json'
import react from './react.json'
import { useSyncExternalStore } from 'react'

export interface Task {
  name: string
  instructions: string
  starter: string
  solution: string
  sample: string
  probe: string
  expected: string
  modules?: Record<string, string | undefined>
  forbidden: string[]
  prediction: boolean
  preview?: string
  required?: string[]
  filename?: string
  calls?: string
}
export type Chapter = {
  source: string
  title: string
  section: string
  lesson: string
  example: string
  tasks: Task[]
  index: number
}
export const key = (c: number, t: number) => c + '-' + t
export const pad = (i: number) => String(i).padStart(2, '0')
export type Progress = Record<string, 'easy' | 'hard'>

function makeLab(id: 'react' | 'javascript', data: Omit<Chapter, 'index'>[]) {
  const isReact = id === 'react'
  const title = isReact ? 'React' : 'JavaScript, inside out'
  const name = isReact ? 'React' : 'JavaScript'
  const home = '#/' + id
  const prefix = isReact ? 'parda.react.v1.' : 'tapri.js.v1.'
  const storageKey = (k: string) => (k === 'theme' ? 'tapri.js.v1.' : prefix) + k
  const chapters: Chapter[] = data.map((c, index) => ({ ...c, index }))
  const sections = [...new Set(chapters.map((c) => c.section))].map((section) =>
    chapters.filter((c) => c.section === section),
  )

  const link = (c: number, t = 0) => home + '/' + (c + 1) + '/' + (t + 1)
  const tasks = chapters.flatMap((c) =>
    c.tasks.map((task, t) => ({ task, chapter: c, t, id: key(c.index, t), url: link(c.index, t) })),
  )

  function save(k: string, value: string) {
    try {
      localStorage.setItem(storageKey(k), value)
    } catch {
      document.getElementById('storage')?.removeAttribute('hidden')
    }
  }
  function read(k: string) {
    try {
      return localStorage.getItem(storageKey(k))
    } catch {
      return null
    }
  }
  function route() {
    const [, lang, chapter, task] = location.hash.split('/')
    const c = chapters[Number(chapter) - 1],
      t = Number(task) - 1
    return lang === id && c?.tasks[t] ? { c, t } : null
  }

  function stats(done: Progress) {
    const completed = tasks.filter((x) => done[x.id])
    const count = (chapter: Chapter) =>
      chapter.tasks.filter((_, t) => done[key(chapter.index, t)]).length
    const firstOpen = (chapter: Chapter) =>
      Math.max(
        0,
        chapter.tasks.findIndex((_, t) => !done[key(chapter.index, t)]),
      )
    const finished = (c: Chapter) => count(c) === c.tasks.length
    const completedChapters = chapters.filter(finished).length
    const total = completed.length
    const points = completed.reduce((sum, x) => sum + (done[x.id] === 'hard' ? 20 : 10), 0)
    const percent = Math.floor((1000 * total) / tasks.length) / 10
    const next = tasks.find((x) => !done[x.id])
    const recent = read('recent')
    const resume = tasks.find((x) => x.id === recent && !done[x.id]) ?? next ?? tasks[0]
    return { firstOpen, completedChapters, total, count, finished, points, percent, next, resume }
  }

  return {
    id,
    isReact,
    title,
    name,
    home,
    link,
    tasks,
    sections,
    chapters,
    stats,
    save,
    read,
    route,
  }
}
const labs = { javascript: makeLab('javascript', javascript), react: makeLab('react', react) }
const subscribe = (callback: () => void) => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
export function useLab() {
  return useSyncExternalStore(subscribe, () =>
    location.hash.split('/')[1] === 'react' ? labs.react : labs.javascript,
  )
}
export type Stats = ReturnType<typeof labs.javascript.stats>
