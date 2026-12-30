import { format } from 'prettier'
import { writeFile } from 'node:fs/promises'
import links from './links.mjs'
import components from './components.mjs'
import state from './state.mjs'
import effects from './effects.mjs'
import apps from './apps.mjs'
const sections = {
  'Thinking in components': components,
  State: state,
  'Effects and data': effects,
  'Real apps': apps,
}
const chapters = []
const pretty = (source) =>
  format(source, { parser: 'babel', singleQuote: true, semi: false, printWidth: 72 })
for (const [section, group] of Object.entries(sections)) {
  for (const c of group) {
    c.section = section
    c.source = 'https://labs.chaicode.com/learn/react/' + links[chapters.length]
    for (const t of c.tasks) {
      try {
        t.solution = await pretty(t.solution)
        if (t.modules) for (const k in t.modules) t.modules[k] = await pretty(t.modules[k])
        t.starter = await pretty(t.starter)
        t.sample = (await pretty('async function check(){' + t.probe + '\n}'))
          .split('\n')
          .slice(1, -2)
          .map((s) => s.slice(2))
          .join('\n')
        t.preview = (await pretty('async function preview(){' + t.preview + '\n}'))
          .split('\n')
          .slice(1, -2)
          .map((s) => s.slice(2))
          .join('\n')
      } catch (err) {
        console.error(c.title, t.name)
        throw err
      }
    }
    chapters.push(c)
  }
}
console.log('React', chapters.length, 'chapters', chapters.flatMap((c) => c.tasks).length, 'tasks')
await writeFile('src/react.json', JSON.stringify(chapters, null, 2) + '\n')
