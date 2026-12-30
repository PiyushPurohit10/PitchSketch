import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch()
try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.setDefaultTimeout(6000)
    await page.goto('http://127.0.0.1:8000/')
    const get = id => page.locator('#' + id)
    const click = id => get(id).click()
    const text = id => get(id).innerText()
    assert.equal(await get('home').inputValue(), '4-3-3')
    await get('home').selectOption('3-5-2')
    await click('undo')
    assert.equal(await get('home').inputValue(), '4-3-3')
    await click('redo')
    assert.equal(await get('home').inputValue(), '3-5-2')
    await click('showAway')
    assert.equal(await get('away').isDisabled(), true)
    await page.reload()
    assert.equal(await get('home').inputValue(), '3-5-2')
    assert.equal(await get('showAway').isChecked(), false)
    await page.getByRole('button', { name: 'Run', exact: true }).click()
    const box = await get('pitch').boundingBox()
    await page.mouse.move(box.x + box.width / 3, box.y + box.height / 4)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 })
    await page.mouse.up()
    assert.equal(await get('clear').isEnabled(), true)
    await click('clear')
    assert.equal(await get('clear').isEnabled(), false)
    const downloading = page.waitForEvent('download')
    await click('export')
    const image = await downloading
    assert.equal(image.suggestedFilename(), 'pitchsketch-3-5-2.png')
    assert.equal(await image.failure(), null)
    assert.match(await text('status'), /Saved/)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    console.log('Passed at width', width)
    await page.close()
  }
} finally {
  await browser.close()
}
