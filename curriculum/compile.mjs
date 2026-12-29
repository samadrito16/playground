import links from './links.mjs'
import { restrictions } from './restrictions.mjs'
import interview from './interview.mjs'
import internals from './internals.mjs'
import async from './async.mjs'
import modern from './modern.mjs'
import { format } from 'prettier'
import { writeFile } from 'node:fs/promises'
import { execute } from '../src/engine.js'
import basics from './basics.mjs'
import menu from './menu.mjs'
import flow from './flow.mjs'
import kitchen from './kitchen.mjs'
const sections = [
  ['Opening the stall', basics],
  ['Building the menu', menu],
  ['Taking orders', flow],
  ['Inside the kitchen', kitchen],
  ['Modern JavaScript', modern],
  ['Asynchronous JavaScript', async],
  ['Under the hood', internals],
  ['Interview practice', interview],
]

const chapters = []
let unique = 0
const makeURL = (s) =>
  'data:text/javascript;base64,' + Buffer.from(s).toString('base64') + '#' + unique++
const pretty = (code) =>
  format(code, { parser: 'babel', semi: false, singleQuote: true, printWidth: 62 })
for (const [section, group] of sections)
  for (const chapter of group) {
    chapter.section = section
    chapters.push(chapter)
    chapter.source = 'https://labs.chaicode.com/learn/javascript/' + links[chapters.length - 1]
    for (const [index, task] of chapter.tasks.entries()) {
      task.forbidden = restrictions(chapters.length, index + 1)
      task.prediction =
        /predict/i.test(task.name) ||
        (['basicOrder', 'kitchenTickets', 'classicQuiz'].includes(task.name) &&
          chapters.length === 41) ||
        chapters.length === 51 ||
        task.name === 'newResults'
      try {
        task.solution = await pretty(task.solution)
        task.starter = await pretty(task.starter)
        if (task.modules)
          for (const file of Object.keys(task.modules))
            task.modules[file] = await pretty(task.modules[file])
        const original = Object.getOwnPropertyDescriptors(Array.prototype)
        const globals = Object.getOwnPropertyDescriptors(globalThis)
        const result = await execute(task.solution, task.probe, task.modules, makeURL)
        Object.defineProperties(Array.prototype, original)
        for (const k of ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'])
          Object.defineProperty(globalThis, k, globals[k])
        if (result.error) throw Error(result.error)
        task.expected = result.value
        if (chapters.length === 1) task.calls = result.calls
        const expr = task.probe.startsWith(':')
          ? task.probe.slice(1)
          : 'return [' + task.probe + ']'
        task.sample = (await pretty('async function sample(){' + expr + '\n}'))
          .split('\n')
          .slice(1, -2)
          .map((s) => s.slice(2))
          .join('\n')
      } catch (e) {
        console.error(chapter.title, task.name)
        throw e
      }
    }
  }
console.log(chapters.length, 'chapters', chapters.flatMap((c) => c.tasks).length, 'tasks')
await writeFile('src/chapters.json', JSON.stringify(chapters, null, 2) + '\n')
