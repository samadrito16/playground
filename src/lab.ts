import data from './chapters.json'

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
export const chapters: Chapter[] = data.map((c, index) => ({ ...c, index }))
export const sections = [...new Set(chapters.map((c) => c.section))].map((section) =>
  chapters.filter((c) => c.section === section),
)
export const key = (c: number, t: number) => c + '-' + t
export const link = (c: number, t = 0) => '#/javascript/' + (c + 1) + '/' + (t + 1)
export const tasks = chapters.flatMap((c) =>
  c.tasks.map((task, t) => ({ task, chapter: c, t, id: key(c.index, t), url: link(c.index, t) })),
)
export const pad = (i: number) => String(i).padStart(2, '0')
export const prefix = 'tapri.js.v1.'
export function save(k: string, value: string) {
  try {
    localStorage.setItem(prefix + k, value)
  } catch {
    document.getElementById('storage')?.removeAttribute('hidden')
  }
}
export function read(k: string) {
  try {
    return localStorage.getItem(prefix + k)
  } catch {
    return null
  }
}
export function route() {
  const [, lang, chapter, task] = location.hash.split('/')
  const c = chapters[Number(chapter) - 1],
    t = Number(task) - 1
  return lang === 'javascript' && c?.tasks[t] ? { c, t } : null
}
export type Progress = Record<string, 'easy' | 'hard'>
export function stats(done: Progress) {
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
  const resume = tasks.find((x) => x.id === read('recent') && !done[x.id]) ?? next ?? tasks[0]
  return { firstOpen, completedChapters, total, count, finished, points, percent, next, resume }
}
export type Stats = ReturnType<typeof stats>
