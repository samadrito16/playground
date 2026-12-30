import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const labs = await Promise.all(
  [
    'javascript',
    'react',
    'js-traps',
    'java',
    'postgres',
    'spring-boot',
    'sql',
    'docker',
    'redis',
    'git',
    'java-traps',
    'py-traps',
    'git-disasters',
    'races',
    'sql-traps',
    'node-traps',
    'react-traps',
    'ai-traps-python',
    'ai-traps-ts',
    'ts-traps',
    'go-traps',
    'py-traps-2',
    'parda-api',
    'dabba-api',
    'dabba-copilot',
    'dabba-agent',
    'dabba-extract',
    'dabba-mcp',
    'shikhar-grader',
    'chota-gpt',
    'parda-copilot',
    'parda-agent',
    'parda-extract',
    'parda-mcp',
    'shikhar-grader-ts',
    'chota-gpt-ts',
    'linux',
    'kubernetes',
    'postgres-drizzle',
    'matplotlib-python',
    'ml-python',
    'pandas-python',
    'numpy-python',
    'go',
    'rust',
    'c',
    'cpp',
    'js-unboxed',
    'html-css',
    'typescript',
    'nodejs',
    'express',
    'python',
    'fastapi-python',
    'langchain-python',
    'pydantic-ai-python',
    'openai-agents-python',
    'llm-python',
    'llm-ts',
    'rag-python',
    'agents-ts',
    'harness-python',
    'harness-ts',
    'voice-agent-python',
    'voice-agent-ts',
    'finetune-python',
    'finetune-ts',
    'ai-gateway-python',
    'ai-gateway-ts',
    'claude-python',
    'claude-ts',
    'vercel-ai-ts',
    'coding-agent-python',
    'coding-agent-ts',
    'ai-security-python',
    'ai-security-ts',
    'agents-python',
    'mcp-python',
    'mcp-ts',
    'evals-python',
    'evals-ts',
    'memory-python',
    'memory-ts',
    'rag',
  ].map(
    async (id) => JSON.parse(await readFile(`src/${id}.json`, 'utf8')),
  ),
)

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
await server.listen()
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1350, height: 875 } })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const base = server.resolvedUrls.local[0]

  await page.goto(base)
  await page.getByRole('heading', { name: 'JavaScript, inside out', exact: true }).waitFor()
  assert.equal(await page.locator('.cm-content').count(), 0)

  for (const data of labs) {
    const route = data.id
    await page.goto(base + '#/' + route)
    await page.getByRole('heading', { name: data.title, exact: true, level: 1 }).waitFor()
    await page.getByText(`${data.chapterCount} chapters`, { exact: true }).waitFor()
    await page.getByText(`${data.parts.length} parts`, { exact: true }).waitFor()
    await page.getByText(`${data.taskCount} tasks`, { exact: true }).waitFor()
    assert.equal(await page.locator('.group').count(), data.parts.length, route + ' parts')
    await page.getByRole('button', { name: 'Expand all' }).click()
    assert.equal(await page.locator('.javaRow').count(), data.chapterCount, route + ' chapters')
    assert.equal(await page.locator('.cm-content').count(), 0, route + ' no editor')

    const first = data.chapters[0]
    await page.goto(base + '#/' + route + '/' + first.slug)
    await page.getByRole('heading', { name: first.title, exact: true, level: 1 }).waitFor()
    await page.getByText(first.taskHeading, { exact: true }).waitFor()
    assert.equal(
      await page.getByRole('heading', { name: 'Why you need this' }).count(),
      first.why ? 1 : 0,
      route + ' first story',
    )
    await page.getByRole('heading', { name: 'The lesson' }).waitFor()
    assert.equal(await page.locator('.taskCard').count(), first.tasks.length, route + ' first tasks')

    const later = data.chapters.at(-1)
    await page.goto(base + '#/' + route + '/' + later.slug)
    await page.getByRole('heading', { name: later.title, exact: true, level: 1 }).waitFor()
    await page.getByText(later.taskHeading, { exact: true }).waitFor()
    assert.equal(await page.getByRole('heading', { name: 'The lesson' }).count(), later.lesson ? 1 : 0, route + ' later lesson')
    assert.equal(
      await page.getByRole('heading', { name: 'Why you need this' }).count(),
      later.why ? 1 : 0,
      route + ' later story',
    )
    assert.equal(await page.locator('.taskCard').count(), later.tasks.length, route + ' later tasks')
    if (!data.source) {
      assert.equal(await page.getByRole('link', { name: /Original (lab|chapter)/ }).count(), 0, route + ' no external source')
      await page.getByText('This original lesson is read-only. Write and run the exercises on your own computer.').waitFor()
    }
  }

  await page.setViewportSize({ width: 390, height: 844 })
  for (const data of labs) {
    await page.goto(base + '#/' + data.id)
    await page.getByText(`${data.chapterCount} chapters`, { exact: true }).waitFor()
    assert.equal(
      await page.evaluate(() => document.body.scrollWidth > innerWidth),
      false,
      data.id + ' mobile overflow',
    )
  }
  assert.deepEqual(errors, [])
  console.log(`Reader smoke tests passed for ${labs.length} labs`)
} finally {
  await browser.close()
  await server.close()
}
