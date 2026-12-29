const { before, after, test } = require('node:test')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

const game = process.env.TYPEPOST_URL || pathToFileURL(resolve('game/index.html')).href
let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser?.close() })

async function openGame(context, setup) {
  const page = await browser.newPage()
  context.after(() => page.close())
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  context.after(() => assert.deepEqual(errors, []))
  if (setup) await page.addInitScript(setup)
  await page.goto(game)
  await page.waitForSelector('#answer')
  return page
}

test('a damaged save starts a playable journey and can be saved again', async context => {
  const page = await openGame(context)
  for (const damaged of ['{', '{"drafts":null,"delivered":"lost"}']) {
    await page.evaluate(value => localStorage.setItem(storageKey, value), damaged)
    await page.reload()
    assert.equal(await page.innerText('#title'), await page.evaluate(() => deliveries[0].title))
    await page.fill('#answer', 'unfinished')
    await page.reload()
    assert.equal(await page.inputValue('#answer'), 'unfinished')
  }
})

test('an older save keeps the draft and counts each existing delivery once', async context => {
  const page = await openGame(context)
  const { firstId, secondTitle } = await page.evaluate(() => {
    const [first, second] = deliveries
    const previous = JSON.parse(localStorage.getItem(storageKey))
    previous.delivered = [first.id, 'retired', first.id]
    previous.current = second.id
    previous.drafts[second.id] = '2 + 1'
    localStorage.setItem(storageKey, JSON.stringify(previous))
    return { firstId: first.id, secondTitle: second.title }
  })
  await page.reload()
  assert.equal(await page.innerText('#title'), secondTitle)
  assert.equal(await page.inputValue('#answer'), '2 + 1')
  const savedIds = await page.evaluate(() => JSON.parse(localStorage.getItem(storageKey)).delivered)
  assert.deepEqual(savedIds, [firstId])
})

test('a player who blocks storage can still send letters in the current tab', async context => {
  const page = await openGame(context, () => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError') }
    })
  })
  assert.ok((await page.innerText('#storageNotice')).trim(), 'Tell the player about temporary progress')
  const firstAnswer = await page.evaluate(() => deliveries[0].answer)
  await page.fill('#answer', firstAnswer)
  await page.click('[data-action="send"]')
  await page.waitForSelector('.receipt')
  await page.click('[data-action="next"]')
  assert.equal(await page.innerText('#title'), await page.evaluate(() => deliveries[1].title))
  assert.equal(await page.evaluate(() => journey.delivered.length), 1)
})
