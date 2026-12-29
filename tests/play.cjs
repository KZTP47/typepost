// Run from the repository root with npm run playtest.
// TYPEPOST_OUT sets the external directory for optional screenshots.
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const fs = require('node:fs')
const { chromium } = require('playwright')
const entry = process.env.TYPEPOST_URL || pathToFileURL(path.resolve('game/index.html')).href
const out = process.env.TYPEPOST_OUT
const failures = []
async function capture(page,name) {
  if (!out) return
  fs.mkdirSync(out,{recursive:true})
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'})
}

async function play(browser) {
  const page = await browser.newPage({viewport:{width:1440,height:900}})
  const action = name => page.locator('[data-action="' + name + '"]:visible').first()
  const click = name => action(name).click()
  page.on('pageerror', error => failures.push(error.message))
  page.on('requestfailed', request => failures.push(request.url()))
  await page.goto(entry)
  await page.waitForSelector('.piece')
  await capture(page,'desktop')
  await page.locator('.piece').first().click()
  await click('send')
  await page.waitForSelector('.feedback')
  assert.match(await page.locator('.feedback').innerText(),/quotes/)
  await capture(page,'retry')
  await click('hint')
  await page.locator('dialog [data-action="reveal"]').click()
  await page.locator('dialog [data-action="fill"]').click()
  assert.equal(await page.inputValue('#answer'), '"Pip"')
  await click('reset')
  assert.equal(await page.inputValue('#answer'),'')
  await page.locator('.piece').nth(1).dragTo(page.locator('#workspace .editor'))
  assert.equal(await page.inputValue('#answer'), '"Pip"')
  await page.locator('#answer').fill("'Pip'")
  await page.locator('#answer').press('Enter')
  await page.waitForSelector('.receipt')
  await capture(page,'sent')
  await page.reload()
  await page.waitForSelector('#answer')
  assert.match(await page.innerText('#title'),/Three stamps/)
  await page.fill('#answer', '2 + 1')
  await page.reload()
  assert.equal(await page.inputValue('#answer'),'2 + 1')
  await click('settings')
  await page.locator('[data-setting="writing"]').check()
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.piece').count(),0)
  await click('map')
  await page.locator('dialog [data-index="0"]').click()
  await page.locator('dialog [data-id="1.1"]').click()
  assert.match(await page.innerText('#goal'),/Type Pip/)
  await click('guide')
  assert.doesNotMatch(await page.innerText('dialog'), /choose the piece/i)
  await page.keyboard.press('Escape')
  await click('send')
  assert.doesNotMatch(await page.innerText('.feedback'), /piece/i)
  await click('choices')
  assert.equal(await page.locator('.piece').count(),3)
  await click('sound')
  await page.reload()
  await page.waitForSelector('#answer')
  assert.equal(await page.getAttribute('#sound','aria-pressed'),'false')
  await click('settings')
  await page.locator('[data-setting="writing"]').uncheck()
  await page.keyboard.press('Escape')
  for (const [stop, id, answer, expected] of [[2,'3.8','hour <= 5',/too early/],[12,'13.6','Result',/infer/]]) {
    await click('map')
    await page.locator('dialog [data-index="'+stop+'"]').click()
    await page.locator('dialog [data-id="'+id+'"]').click()
    await page.fill('#answer',answer)
    await click('send')
    await page.waitForSelector('.feedback')
    assert.match(await page.innerText('.feedback'),expected)
    assert.equal(await page.evaluate(()=>journey.delivered.length),1)
  }
  await page.evaluate(()=>renderLesson(deliveries[1]))
  await click('map')
  await capture(page,'map')
  await page.locator('dialog [data-index="15"]').click()
  await page.locator('dialog [data-id="16.8"]').click()
  await capture(page,'capstone')
  await page.fill('#answer','return [];')
  await click('send')
  await page.waitForSelector('.feedback')
  await page.fill('#answer', 'const contents: Content[] = [];\nfor (const letter of bag) {\n  if (letter.signed) contents.push(letter.contents);\n}\nreturn contents;')
  await click('send')
  await page.waitForSelector('.receipt')
  console.log('Keyboard, retry, drag, hints, settings, resume, map, alternate capstone solution passed')

  await page.evaluate(()=>{localStorage.clear()})
  await page.reload()
  await page.waitForSelector('#answer')
  await page.evaluate(()=>{ journey.motion = false; journey.sound = false })
  const itinerary = await page.evaluate(() => route.map(stop => stop.deliveries.map(lesson => lesson.id)))
  const allIds = itinerary.flat()
  assert.ok(allIds.length, 'The route must contain playable deliveries')
  for (const [index, expected] of allIds.entries()) {
    // All selection, help and navigation actions go through the UI.
    assert.equal(await page.evaluate(()=>current.id),expected)
    if (await page.locator('.piece').count()) {
      const answerIndex = await page.evaluate(()=>current.pieces.indexOf(current.answer))
      await page.locator('.piece').nth(answerIndex).click()
    } else {
      await click('guide')
      await page.locator('dialog [data-action="reveal"]').click()
      await page.locator('dialog [data-action="fill"]').click()
    }
    await click('send')
    await page.waitForSelector('.receipt,.feedback')
    if (await page.locator('.feedback').count()) throw new Error(expected + ' ' + await page.innerText('.feedback'))
    if (expected === '1.8') {
      await page.locator('main [data-action="again"]').click()
      await page.fill('#answer',"'Gull Bay'")
      await click('send')
      await page.waitForSelector('.receipt')
      assert.equal(await page.evaluate(()=>journey.delivered.length),index + 1)
    }
    if (index + 1 < allIds.length) await click('next')
  }
  assert.deepEqual(await page.evaluate(() => journey.delivered), allIds)
  await capture(page,'ending')
  await page.locator('main [data-action="album"]').click()
  assert.equal(await page.locator('.collectible.earned').count(),itinerary.length)
  await capture(page,'album')
  await page.locator('.collectible').last().click()
  assert.match(await page.innerText('dialog'),/addressed to you/)
  await page.close()
  console.log('Full route, replay, all ' + itinerary.length + ' stamps and final reply passed')
}
async function layouts(browser) {
  const page = await browser.newPage({hasTouch:true, reducedMotion:'reduce'})
  page.on('pageerror', error => failures.push(error.message))
  await page.goto(entry)
  // The Pages root redirects to the game. Wait for the editor on that page.
  await page.waitForSelector('#answer')
  await page.evaluate(()=>document.fonts.ready)
  for(const [width,height,name] of [[1280,720,'laptop'],[850,768],[768,1024],[390,844,'mobile'],[320,640]]) {
    await page.setViewportSize({width,height})
    await page.evaluate(()=>renderLesson(deliveries[0]))
    if (name) await capture(page,name)
    const overflow = await page.evaluate(() => {
      const issues = []
      for (const delivery of deliveries) {
        renderLesson(delivery)
        for (const node of document.querySelectorAll('html,.sheet,.location,.pieces,.actions,.editor,.code,.code-row,.brief,.conversation')) {
          if (node.scrollWidth > node.clientWidth+2) issues.push([delivery.id,node.className,node.scrollWidth,node.clientWidth])
        }
      }
      return issues
    })
    if (overflow.length) failures.push({width,count:overflow.length,examples:overflow.slice(0,4)})
    if (name === 'mobile') {
      await capture(page,'phone-capstone')
      await page.evaluate(()=>renderLesson(deliveries[0]))
      await page.locator('.piece').nth(1).tap()
      await page.tap('[data-action=send]')
      await page.waitForSelector('.receipt')
      await page.tap('nav [data-action=map]')
      await capture(page,'phone-map')
      await page.tap('dialog .close')
    }
    console.log(width, overflow.length, 'overflow reports')
  }
  await page.close()
}
;(async()=>{
  const browser = await chromium.launch()
  try {
    await Promise.all([play(browser),layouts(browser)])
    assert.deepEqual(failures,[])
  } finally { await browser.close() }
})().catch(error=>{console.error(error);process.exitCode=1})
