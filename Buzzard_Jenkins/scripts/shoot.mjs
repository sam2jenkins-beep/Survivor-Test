import { chromium } from 'playwright'

const OUT = '/private/tmp/claude-501/-Users-samjenkins-Desktop-Buzzard-Jenkins/049c238d-832b-4f5c-95c5-c26aac45080d/scratchpad'
const URL = 'http://localhost:5199/'

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await context.newPage()

const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))

await page.goto(URL, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(1200) // settle initial render + any tween

await page.screenshot({ path: `${OUT}/m1-current.png` })
console.log('shot: current (CURRENT preset, sides #1 / top #4)')

// Apply #2 UNIFORM
await page.locator('button', { hasText: '#2 UNIFORM' }).first().click()
await page.waitForTimeout(1100) // let the head interpolate
await page.screenshot({ path: `${OUT}/m1-uniform2.png` })
console.log('shot: uniform2 (#2 UNIFORM)')

// Also grab #0.5 for the extreme
await page.locator('button', { hasText: '#0.5' }).first().click()
await page.waitForTimeout(1100)
await page.screenshot({ path: `${OUT}/m1-half.png` })
console.log('shot: half (#0.5)')

console.log('\nCONSOLE ERRORS:', errors.length ? '\n' + errors.join('\n') : 'none')
await browser.close()
