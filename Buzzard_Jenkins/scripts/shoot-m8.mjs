import { chromium } from 'playwright'
const OUT = '/private/tmp/claude-501/-Users-samjenkins-Desktop-Buzzard-Jenkins/049c238d-832b-4f5c-95c5-c26aac45080d/scratchpad'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
await page.goto('http://localhost:5199/', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.evaluate(() => document.getElementById('m8')?.scrollIntoView({ block: 'start' }))
await page.waitForTimeout(500)
await page.screenshot({ path: `${OUT}/m8-front-matte.png` })
// set overhead + shiny
await page.locator('#light-angle').fill('1')
await page.getByRole('button', { name: 'shiny' }).click()
await page.waitForTimeout(500)
await page.evaluate(() => document.getElementById('m8')?.scrollIntoView({ block: 'start' }))
await page.waitForTimeout(300)
await page.screenshot({ path: `${OUT}/m8-overhead-shiny.png` })
console.log('m8 shots done | errors:', errors.length ? errors.join('\n') : 'none')
await browser.close()
