import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
await server.listen()
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto(server.resolvedUrls.local[0])
  const data = JSON.parse(await readFile('src/chapters.json', 'utf-8'))
  const result = await page.evaluate(async (chapters) => {
    const { run } = await import('/src/runner.ts')
    const failures = []
    let passed = 0
    for (const [i, c] of chapters.entries()) {
      for (const task of c.tasks) {
        for (const field of ['solution', 'starter']) {
          const result = await run(task[field], task.probe, task.modules, task.forbidden).promise
          const ok =
            !result.error &&
            result.value === task.expected &&
            (!task.calls || result.calls === task.calls)
          if (ok !== (field === 'solution'))
            failures.push([i + 1, task.name, field, result, task.expected])
          else passed++
          if (failures.length >= 8) return { failures, passed }
        }
      }
    }
    const loop = await run('while(true){}', '1').promise
    if (!loop.error?.includes('Time limit')) failures.push(['loop', loop])
    return { failures, passed }
  }, data)
  console.log(JSON.stringify(result, null, 2))
  assert.equal(result.failures.length, 0)
  assert.equal(result.passed, 526)
} finally {
  await browser.close()
  await server.close()
}
