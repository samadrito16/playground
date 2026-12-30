// Scrapes the public Build your own coding agent lab pages from labs.chaicode.com into src/coding-agent-python.json.
// Run with: node curriculum/coding-agent-python/scrape.mjs
import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'

const base = 'https://labs.chaicode.com'
const overviewURL = base + '/learn/coding-agent-python'

async function fetchHTML(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`)
  return res.text()
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.goto('about:blank')

try {
  const overviewHTML = await fetchHTML(overviewURL)
  const overview = await page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const root = doc.querySelector('main')
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim()
    if (!root) throw new Error('No main element in overview')
    const paragraphs = [...root.querySelectorAll(':scope > p')].map((p) => clean(p.textContent))
    const teachesHeading = [...root.querySelectorAll('h2')].find(
      (h) => clean(h.textContent) === 'What you will learn',
    )
    const teaches = [...(teachesHeading?.nextElementSibling?.querySelectorAll('li') || [])].map(
      (li) => clean(li.textContent),
    )
    const parts = []
    const headings = [...root.querySelectorAll('h3')].filter((h) =>
      /^Part \d+:/.test(clean(h.textContent)),
    )
    for (const h of headings) {
      const match = clean(h.textContent).match(/^Part (\d+): (.*)$/)
      const list = h.nextElementSibling
      const chapters = [...list.querySelectorAll('li')].map((li) => {
        const a = li.querySelector('a')
        const href = a.getAttribute('href')
        return {
          slug: href.split('/').pop(),
          title: clean(a.textContent),
          free: /\(free\)/.test(li.textContent),
          href,
        }
      })
      parts.push({ number: Number(match[1]), title: match[2], chapters })
    }
    return {
      title: clean(root.querySelector('h1')?.textContent),
      description: clean(paragraphs[0]),
      story: clean(paragraphs[1]),
      summary: clean(paragraphs[2]),
      metaDescription: doc.querySelector('meta[name="description"]')?.content || '',
      teaches,
      parts,
    }
  }, overviewHTML)

  const total = overview.parts.reduce((n, p) => n + p.chapters.length, 0)
  const chapters = []
  for (const part of overview.parts) {
    for (const entry of part.chapters) {
      const html = await fetchHTML(base + entry.href)
      const data = await page.evaluate(
        ({ html, slug, partNumber, partTitle }) => {
          const doc = new DOMParser().parseFromString(html, 'text/html')
          const dx = (html) => {
            const d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html')
            const root = d.body.firstElementChild
            root.querySelectorAll('script,style,iframe').forEach((el) => el.remove())
            root.querySelectorAll('a').forEach((a) => {
              const href = a.getAttribute('href') || ''
              const m = href.match(/^\/learn\/coding-agent-python\/([^/?#]+)/)
              if (m) a.setAttribute('href', '#/coding-agent-python/' + m[1])
              else if (href.startsWith('/'))
                a.setAttribute('href', 'https://labs.chaicode.com' + href)
              if (href.startsWith('http')) {
                a.setAttribute('target', '_blank')
                a.setAttribute('rel', 'noreferrer')
              }
            })
            root.querySelectorAll('*').forEach((el) => {
              for (const attr of [...el.attributes]) {
                if (/^on/i.test(attr.name) || attr.name === 'style') el.removeAttribute(attr.name)
              }
            })
            return root.innerHTML.trim()
          }
          const clean = (s) => (s || '').replace(/\s+/g, ' ').trim()
          const hero = doc.querySelector('.hero-text')
          if (!hero) throw new Error('No hero in chapter ' + slug)
          const facts = [...hero.querySelectorAll('.facts li')].map((li) => clean(li.textContent))
          const why = doc.querySelector('section[aria-labelledby="why-h"] .prose')
          const lesson = doc.querySelector('section[aria-labelledby="lesson-h"] .prose')
          const taskSec = doc.querySelector('section[aria-labelledby="tasks-h"]')
          const tasks = [...(taskSec?.querySelectorAll('ol.tasks > li.card') || [])].map((li) => {
            const label = clean(li.querySelector('.tn')?.textContent)
            const title = clean(li.querySelector('h3')?.textContent)
            const body = [...li.querySelectorAll(':scope > p')].map((p) => dx(p.innerHTML))
            return { label, title, interview: /interview/i.test(label), body }
          })
          const learn = [...doc.querySelectorAll('section.learn li')].map((li) =>
            clean(li.textContent),
          )
          const pagerLinks = [...doc.querySelectorAll('nav.pager a')].map((a) => ({
            href: a.getAttribute('href'),
            text: clean(a.textContent),
          }))
          return {
            slug,
            partNumber,
            partTitle,
            title: clean(hero.querySelector('h1')?.textContent),
            eyebrow: clean(hero.querySelector('.eyebrow')?.textContent),
            lead: dx(hero.querySelector('.lead')?.innerHTML || ''),
            leadText: clean(hero.querySelector('.lead')?.textContent),
            facts,
            why: dx(why?.innerHTML || ''),
            lesson: dx(lesson?.innerHTML || ''),
            tasks,
            taskHeading: clean(taskSec?.querySelector('h2')?.textContent),
            learn,
            pager: pagerLinks,
            metaDescription: doc.querySelector('meta[name="description"]')?.content || '',
          }
        },
        { html, slug: entry.slug, partNumber: part.number, partTitle: part.title },
      )
      data.free = entry.free
      data.source = base + entry.href
      data.index = chapters.length
      data.number = chapters.length + 1
      chapters.push(data)
      console.log(`${chapters.length}/${total} ${data.title} (${data.tasks.length} tasks)`)
    }
  }

  const taskCount = chapters.reduce((n, c) => n + c.tasks.length, 0)
  const result = {
    ...overview,
    id: 'coding-agent-python',
    source: overviewURL,
    chapterCount: chapters.length,
    taskCount,
    parts: overview.parts.map((p) => ({
      number: p.number,
      title: p.title,
      chapters: p.chapters.map((c) => c.slug),
    })),
    chapters,
    scrapedAt: new Date().toISOString(),
  }
  await mkdir('src', { recursive: true })
  await writeFile('src/coding-agent-python.json', JSON.stringify(result, null, 2) + '\n')
  console.log(
    `Saved ${result.chapterCount} chapters, ${result.parts.length} parts, ${taskCount} tasks to src/coding-agent-python.json`,
  )
} finally {
  await browser.close()
}
