// Serve a static folder on loopback under a repository prefix for the duration of this test.
const { createServer } = require('node:http')
const { readFile } = require('node:fs/promises')
const { extname, resolve, sep } = require('node:path')
const { once } = require('node:events')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const root = resolve(process.argv[2] || '.')
const prefix = '/Learn-Typescript/'
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'}
const server = createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,'http://localhost')
    if (!url.pathname.startsWith(prefix)) throw Error('Outside the project')
    const file = resolve(root, decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html')
    const mime = types[extname(file)]
    if (!file.startsWith(root+sep) || !mime) throw Error('Outside the game')
    const content = await readFile(file)
    res.writeHead(200,{'Content-Type':mime, 'X-Content-Type-Options':'nosniff'})
    res.end(content)
  } catch { res.writeHead(404); res.end() }
})

async function testPages() {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base = 'http://127.0.0.1:' + server.address().port + prefix
  const browser = await chromium.launch()
  try {
    // An early send must wait for the real script, without having to resubmit.
    const early = await browser.newPage()
    let release
    const hold = new Promise(resolve => { release = resolve })
    await early.route('**/vendor/checker.js', async route => { await hold; await route.continue() })
    await early.goto(base + 'game/index.html',{waitUntil:'commit'})
    await early.locator('.piece').nth(1).click()
    await early.click('[data-action=send]')
    assert.match(await early.innerText('[data-action=send]'), /Loading checker/)
    release()
    await early.waitForSelector('.receipt')
    await early.close()
    const retry = await browser.newPage()
    await retry.route('**/vendor/checker.js', route => route.abort())
    await retry.goto(base+'game/index.html')
    await retry.locator('.piece').nth(1).click()
    await retry.click('[data-action=send]')
    await retry.waitForSelector('.feedback')
    assert.match(await retry.innerText('.feedback'), /didn’t load/)
    assert.equal(await retry.inputValue('#answer'), '"Pip"')
    await retry.unroute('**/vendor/checker.js')
    await retry.click('[data-action=send]')
    await retry.waitForSelector('.receipt')
    await retry.close()
    console.log('Delayed and failed checker downloads, answer retention and successful recovery passed.')
    const page = await browser.newPage({viewport:{width:1366,height:768}})
    const errors = []
    const resources = new Set()
    await page.route('**/*',route=>{
      const url = route.request().url()
      if (url.startsWith(base)) return route.continue()
      errors.push('Unexpected request ' + url)
      return route.abort()
    })
    page.on('pageerror',error=>errors.push(error.message))
    page.on('response',response=>{
      if (!response.ok()) errors.push(response.status()+' '+response.url())
      else resources.add(response.url())
    })
    await page.goto(base)
    await page.waitForSelector('.piece')
    await page.locator('.piece').nth(1).click()
    await page.locator('[data-action=send]').click()
    await page.waitForSelector('.receipt')
    await page.reload()
    await page.waitForSelector('h1')
    assert.match(await page.innerText('h1'),/Three stamps/)
    for (const index of [4,8,12]) {
      await page.click('nav [data-action=map]')
      await page.click('dialog [data-index="'+index+'"]')
      await page.click('dialog [data-id="'+(index+1)+'.1"]')
      await page.waitForLoadState('networkidle')
    }
    const bookLoaded = page.waitForResponse(response => response.url().endsWith('/stamps.png'))
    await page.click('nav [data-action=album]')
    await (await bookLoaded).finished()
    for (const file of ['coast.png','rail.png','town.png','night.png','stamps.png','fox.png','nunito.woff2','jetbrains-mono.woff2','lobster.woff2','checker.js']) {
      assert.ok([...resources].some(url=>url.endsWith('/'+file)),file)
    }
    assert.deepEqual(errors,[])
    console.log('Static project subpath OK. No external requests. First delivery, reload, four scenes and stamp book verified.')

    // Close the only game tab, reopen the published root and follow its redirect.
    const profile = await browser.newContext()
    const first = await profile.newPage()
    await first.goto(base)
    await first.fill('#answer', '"Pip"')
    await first.click('[data-action=send]')
    await first.waitForSelector('.receipt')
    await first.click('[data-mode=playground]')
    await first.fill('#source', 'console.log("Still here")')
    await first.close()
    const reopened = await profile.newPage()
    await reopened.goto(base)
    await reopened.waitForSelector('#source')
    assert.equal(await reopened.inputValue('#source'), 'console.log("Still here")')
    await reopened.click('[data-action=run-program]')
    await reopened.waitForSelector('.consoleOutput')
    assert.equal(await reopened.innerText('.consoleOutput'), 'Still here')
    await reopened.click('[data-mode=route]')
    assert.match(await reopened.innerText('#title'), /Three stamps/)
    await profile.close()
    console.log('Site root reopened in another tab with the route, current mode and program intact.')
  } finally { await browser.close() }
}
testPages().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>server.close())
