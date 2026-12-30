import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import chapters from '../src/react.json' with { type: 'json' }
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
await server.listen()
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log(e.message.slice(0, 150)))
  page.on('console', (m) => {
    if (m.type() === 'log') console.log(m.text())
  })
  await page.goto(server.resolvedUrls.local[0])
  const result = await page.evaluate(
    async ({ chapters, start }) => {
      const { runReact } = await import('/src/reactRunner.ts')
      const failures = []
      let passed = 0
      for (const [i, c] of chapters.entries()) {
        if (i + 1 < start) continue
        console.log('Testing ' + (i + 1) + ' ' + c.title)
        for (const t of c.tasks) {
          for (const field of ['solution', 'starter', 'preview']) {
            const preview =
              field === 'preview' ? document.body.appendChild(document.createElement('div')) : null
            const session = runReact(preview ? t.solution : t[field], t, preview)
            const result = await session.promise
            if (preview) {
              session.stop()
              preview.remove()
            }
            if (
              field === 'solution'
                ? result.value !== 'passed'
                : field === 'starter'
                  ? result.value === 'passed'
                  : result.error
            ) {
              const f = [i + 1, t.name, field, result.error?.slice(0, 200)]
              failures.push(f)
              console.log(JSON.stringify(f))
            } else passed++
            if (failures.length > 12) return { failures, passed }
          }
        }
      }
      return { failures, passed }
    },
    { chapters, start: Number(process.env.START || 1) },
  )
  console.log(result.passed, 'cases passed')
  assert.equal(result.failures.length, 0)
} finally {
  await browser.close()
  await server.close()
}
