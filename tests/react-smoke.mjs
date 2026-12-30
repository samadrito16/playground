import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import chapters from '../src/react.json' with { type: 'json' }
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome' })
const base = process.env.URL || 'http://127.0.0.1:5173/'
try {
  const page = await browser.newPage({ viewport: { width: 1340, height: 880 } })
  const errors = []
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  async function shot(name) {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(260)
    if (process.env.SHOTS) await page.screenshot({ path: '/tmp/parda-' + name + '.png' })
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      'Horizontal overflow on ' + name,
    )
  }
  await page.goto(base)
  await page.getByRole('link', { name: 'React', exact: true }).click()
  await page.getByText('106 tasks', { exact: true }).waitFor()
  await shot('home')
  await page.getByText('Start lab').click()
  const editor = page.getByLabel('React editor')
  const check = page.getByText('Check', { exact: true })
  const preview = page.frameLocator('iframe[title="React preview"]')
  await editor.waitFor()
  await check.click()
  await page.getByText('Check failed', { exact: true }).waitFor()
  async function write(code) {
    await editor.click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(code)
  }
  await write(chapters[0].tasks[0].solution)
  await preview.locator('h1').waitFor()
  await shot('editor')
  await check.click()
  await page.getByText('Task passed', { exact: true }).waitFor()
  await page.reload()
  await page.getByText('1 / 4 done', { exact: true }).waitFor()
  await preview.locator('h1').waitFor()
  await page.getByText('Lab overview').click()
  await page.getByRole('link', { name: /JavaScript/ }).click()
  await page.getByText('263 tasks', { exact: true }).waitFor()
  await page.getByText('Start lab').click()
  assert.equal(
    await page
      .getByLabel('JavaScript editor')
      .innerText()
      .then((s) => s.includes('logOrder')),
    true,
  )
  const jsEditor = page.getByLabel('JavaScript editor')
  await jsEditor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('// personal JavaScript draft')
  await page.goto(base + '#/react/1/2')
  await page.getByText('Preview input', { exact: true }).click()
  await page.getByText('shows[0]', { exact: true }).waitFor()
  await page.goto(base + '#/react/25/5')
  await page.getByText('AppRoutes', { exact: true }).first().waitFor()
  await write(chapters[24].tasks[4].solution)
  await preview.getByText('Pune 52').click()
  await preview.locator('article li a').first().click()
  await preview.getByText('E4', { exact: true }).click()
  await preview.getByText('E5', { exact: true }).click()
  await preview.getByText('Checkout', { exact: true }).click()
  await preview.getByLabel('Name').fill('Jo')
  await preview.getByLabel('Phone').fill('0000000000')
  await preview.getByText('Book 2 seats').click()
  await preview.getByText('Ticket PB81820', { exact: true }).waitFor()
  await check.click()
  await page.getByText('Task passed', { exact: true }).waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByText('Preview', { exact: true }).click()
  await page.locator('.react-preview').scrollIntoViewIfNeeded()
  await shot('mobile-editor')
  await page.goto(base + '#/react')
  await page.getByText('Continue lab').waitFor()
  await shot('mobile')
  await page.setViewportSize({ width: 1340, height: 880 })
  await page.goto(base + '#/javascript/1/1')
  await jsEditor.waitFor()
  assert.match(await jsEditor.innerText(), /personal JavaScript draft/)
  await page.goto(base + '#/react/1/1')
  await preview.locator('h1').waitFor()
  await page.getByText('1 / 4 done', { exact: true }).waitFor()
  // Exercise the final pass in this temporary profile with every other task complete.
  const ids = chapters.flatMap((c, i) => c.tasks.map((_, j) => i + '-' + j))
  await page.evaluate(
    (ids) =>
      localStorage.setItem(
        'parda.react.v1.done',
        JSON.stringify(Object.fromEntries(ids.map((id) => [id, 'hard']))),
      ),
    ids.slice(0, -1),
  )
  await page.goto(base + '#/react/26/5')
  await page.reload()
  await page.getByText('4 / 5 done', { exact: true }).waitFor()
  await write(chapters.at(-1).tasks.at(-1).solution)
  await check.click()
  await page.getByText('All 26 chapters complete!', { exact: true }).waitFor()
  await page.getByText('Review progress', { exact: true }).click()
  await page.getByText('100%', { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  console.log('React editor, navigation, progress and booking flow passed')
} finally {
  await browser.close()
}
