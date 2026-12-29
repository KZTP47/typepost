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
  const profile = await browser.newContext()
  context.after(() => profile.close())
  const page = await profile.newPage()
  page.setDefaultTimeout(7500)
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
    await page.waitForSelector('#answer')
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
  await page.waitForSelector('#answer')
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

test('a failed read on startup cannot replace an existing save with a blank journey', async context => {
  const page = await openGame(context)
  await page.fill('#answer', 'saved yesterday')
  await page.addInitScript(() => {
    const read = Storage.prototype.getItem
    Storage.prototype.getItem = function (key) {
      if (this === localStorage) throw new DOMException('Read temporarily blocked', 'SecurityError')
      return read.call(this, key)
    }
  })
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.evaluate(() => JSON.parse(localStorage[storageKey]).drafts['1.1']), 'saved yesterday')
  assert.equal(await page.inputValue('#answer'), 'saved yesterday')
})

test('a damaged primary save recovers both the last delivery and the next draft', async context => {
  const page = await openGame(context)
  await page.locator('.piece').nth(1).click()
  await page.click('[data-action=send]')
  await page.waitForSelector('.receipt')
  await page.click('[data-action=next]')
  await page.fill('#answer', '2 + 1')
  await page.evaluate(() => localStorage.setItem(storageKey, '{'))
  await page.reload()
  await page.waitForSelector('#answer')
  assert.deepEqual(await page.evaluate(() => journey.delivered), ['1.1'])
  assert.equal(await page.inputValue('#answer'), '2 + 1')
})

test('a blocked primary store falls back to browser storage across visits', async context => {
  const page = await openGame(context, () => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError') }
    })
  })
  await page.fill('#answer', 'my draft')
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.inputValue('#answer'), 'my draft')
})

async function exportJSON(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('dialog [data-action=export-json]')
  ])
  assert.match(download.suggestedFilename(), /^typepost-.*\.json$/)
  const stream = await download.createReadStream()
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8')
}
async function upload(page, text) {
  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.click('dialog [data-action=import-json]')
  ])
  await picker.setFiles({name:'typepost.json', mimeType:'application/json', buffer:Buffer.from(text)})
}

test('JSON transfers every mode across independent profiles, confirms replacement, restores the bag and supports undo', async context => {
  const first = await openGame(context)
  await first.fill('#answer', '"Pip"')
  await first.click('[data-action=send]')
  await first.waitForSelector('.receipt')
  await first.click('[data-action=next]')
  await first.fill('#answer','2 + 1')
  await first.click('[data-action=sound]')
  await first.click('[data-mode=typing]')
  await first.fill('#source','const recipientName = "Pip";')
  await first.click('[data-action=check-copy]')
  await first.click('[data-mode=challenges]')
  const solution = 'function countMail(bags: number[]) { return bags.reduce((sum,n) => sum + n, 0) }'
  await first.fill('#source',solution)
  await first.click('[data-action=submit-code]')
  await first.waitForSelector('#workResult .success')
  await first.click('[data-mode=sorter]')
  await first.fill('#source',await first.evaluate(() => sortingShift(0).solution))
  await first.click('[data-action=run-sorter]')
  await first.waitForSelector('#workResult .success')
  await first.click('[data-mode=projects]')
  await first.fill('#source','postcard("Ada", "See you soon", "coast", 1)')
  await first.click('[data-action=run-project]')
  await first.waitForSelector('#workResult .success')
  await first.click('[data-mode=playground]')
  const code = 'console.log("</textarea><img src=x>")'
  await first.fill('#source',code)
  await first.click('[data-action=saves]')
  await first.click('[data-action=save-now]')
  await first.waitForFunction(() => byId('saveMessage').textContent.includes('Saved just now'))
  assert.match(await first.innerText('#saveMessage'),/Saved just now/)
  const backup = await exportJSON(first)
  const data = JSON.parse(backup)
  assert.equal(data.format,'typepost')
  assert.deepEqual(data.journey.delivered,['1.1'])
  assert.deepEqual(data.journey.typed,['1.1'])
  assert.deepEqual(data.journey.solved,['bag-total'])
  assert.deepEqual(data.journey.sorter,{round:0,cleared:1,perfect:true})
  assert.equal(data.journey.steps.postcard,1)
  assert.equal(data.journey.programs[0].code,code)

  const other = await openGame(context)
  await other.fill('#answer','keep this')
  await other.click('[data-action=saves]')
  await upload(other,backup)
  await other.waitForSelector('[data-action=replace-save]')
  assert.equal(await other.inputValue('#answer'),'keep this')
  await other.click('dialog [data-action=saves]')
  assert.equal(await other.inputValue('#answer'),'keep this')
  await upload(other,backup)
  await other.click('[data-action=replace-save]')
  await other.waitForSelector('[data-action=undo-import]')
  assert.equal(await other.inputValue('#source'),code)
  assert.equal(await other.locator('img[src=x]').count(),0)
  assert.equal(await other.locator('.consoleOutput').count(),0,'never execute code on import')
  assert.equal(await other.getAttribute('#sound','aria-pressed'),'false')
  await other.click('[data-action=undo-import]')
  await other.click('[data-action=replace-save]')
  await other.waitForSelector('#answer')
  assert.equal(await other.inputValue('#answer'),'keep this')
  await upload(other,backup)
  await other.click('[data-action=replace-save]')
  await other.waitForSelector('[data-action=undo-import]')
  await other.reload()
  await other.waitForSelector('#source')
  assert.equal(await other.inputValue('#source'),code)
  await other.click('[data-mode=sorter]')
  assert.equal(await other.inputValue('#source'),await other.evaluate(() => sortingShift(0).solution))
  assert.ok(await other.isVisible('[data-action=next-shift]'))
  await other.click('[data-mode=challenges]')
  assert.equal(await other.inputValue('#source'),solution)
  await other.click('[data-mode=route]')
  assert.equal(await other.inputValue('#answer'),'2 + 1')
  await other.click('[data-action=send]')
  await other.waitForSelector('.receipt')
  assert.deepEqual(await other.evaluate(() => journey.delivered),['1.1','1.2'])
})

test('malformed, foreign, oversized and future saves cannot replace current work', async context => {
  const page = await openGame(context)
  await page.fill('#answer','valuable')
  await page.click('[data-action=saves]')
  const original = await page.evaluate(() => localStorage.getItem(storageKey))
  const good = JSON.parse(original)
  for (const bad of ['{','null','{}','[]', '{"delivered":[],"drafts":[]}', JSON.stringify({...good, version:500}),
    JSON.stringify({...good, current:'no such lesson'}), JSON.stringify({...good, programs:[{name:'bad', code:37}]}),
    JSON.stringify({...good, solved:['retired']}), JSON.stringify({...good, code:{'1.1':'x'.repeat(12001)}}),
    '{"drafts":{"__proto__":"text"},"delivered":[],"current":"1.1"}']) {
    await page.evaluate(() => { byId('saveMessage').textContent = '' })
    await upload(page,bad)
    await page.waitForFunction(() => byId('saveMessage').textContent.includes('unchanged'))
    assert.equal(await page.locator('[data-action=replace-save]').count(),0)
    assert.equal(await page.evaluate(() => localStorage.getItem(storageKey)),original)
  }
  await upload(page,JSON.stringify({current:'1.2', delivered:['1.1'],drafts:{'1.2':'3'}, sound:false}))
  await page.click('[data-action=replace-save]')
  await page.waitForSelector('[data-action=undo-import]')
  assert.equal(await page.inputValue('#answer'),'3')
  assert.equal(await page.getAttribute('#sound','aria-pressed'),'false')
})

test('JSON works even when all local browser storage is disabled', async context => {
  const page = await openGame(context, () => {
    for (const key of ['localStorage','indexedDB']) {
      Object.defineProperty(window, key, {
        get() { throw new DOMException('Storage disabled', 'SecurityError') }
      })
    }
  })
  await page.fill('#answer','temporary')
  await page.click('[data-action=saves]')
  await page.click('[data-action=save-now]')
  assert.match(await page.innerText('#saveMessage'), /Export/)
  const backup = await exportJSON(page)
  assert.equal(JSON.parse(backup).journey.drafts['1.1'],'temporary')
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.inputValue('#answer'),'')
  await page.click('[data-action=saves]')
  await upload(page,backup)
  await page.click('[data-action=replace-save]')
  await page.waitForSelector('[data-action=undo-import]')
  assert.match(await page.innerText('#saveMessage'), /tab only/)
  assert.equal(await page.inputValue('#answer'),'temporary')
})

test('a stale tab warns instead of silently overwriting newer work', async context => {
  const page = await openGame(context)
  const other = await page.context().newPage()
  await other.goto(game)
  await other.waitForSelector('#answer')
  await page.fill('#answer','valuable')
  await other.fill('#answer','separate draft')
  await other.waitForFunction(() => byId('storageNotice').textContent.includes('Another tab'))
  await other.click('[data-action=saves]')
  assert.equal(JSON.parse(await exportJSON(other)).journey.drafts['1.1'],'separate draft')
  await other.close()
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.inputValue('#answer'),'valuable')
})

test('fallback resumes after a quota failure and returns to local storage when it works again', async context => {
  const page = await openGame(context, () => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function(key, value) {
      if (this === localStorage && sessionStorage.getItem('full')) throw new DOMException('Full','QuotaExceededError')
      return set.call(this, key, value)
    }
  })
  await page.fill('#answer', 'first')
  await page.evaluate(() => sessionStorage.setItem('full','yes'))
  await page.fill('#answer', 'second')
  await page.waitForFunction(() => progressStore.status === 'Saved')
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.inputValue('#answer'),'second')
  await page.fill('#answer','third')
  await page.waitForFunction(() => progressStore.status === 'Saved')
  await page.evaluate(() => sessionStorage.removeItem('full'))
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.inputValue('#answer'),'third')
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem(storageKey)).drafts['1.1']),'third')
})

test('cold IndexedDB initialization still recovers an existing draft before rendering', async context => {
  const page = await openGame(context)
  await page.fill('#answer', 'saved before restart')
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError') }
    })
    const original = indexedDB.open.bind(indexedDB)
    indexedDB.open = (...args) => {
      const delayed = {}
      window.finishOpening = () => {
        const request = original(...args)
        for (const event of ['upgradeneeded', 'success', 'error', 'blocked']) {
          request.addEventListener(event, () => {
            if (event === 'upgradeneeded' || event === 'success') delayed.result = request.result
            delayed['on' + event]?.()
          })
        }
      }
      return delayed
    }
  })
  await page.reload()
  await page.waitForSelector('#workspace button.glass')
  assert.match(await page.innerText('#title'), /Opening your progress/)
  await page.evaluate(() => window.finishOpening())
  await page.waitForSelector('#answer')
  assert.equal(await page.inputValue('#answer'), 'saved before restart')
})
