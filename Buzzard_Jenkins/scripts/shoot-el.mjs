import { chromium } from 'playwright'

const OUT = '/private/tmp/claude-501/-Users-samjenkins-Desktop-Buzzard-Jenkins/049c238d-832b-4f5c-95c5-c26aac45080d/scratchpad'
const URL = 'http://localhost:5199/'
const target = process.argv[2] || 'm2' // element id
const name = process.argv[3] || target

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

await page.goto(URL, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(600)
await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: 'start' }), target)
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/${name}.png` })
console.log('shot:', name, '| errors:', errors.length ? '\n' + errors.join('\n') : 'none')
await browser.close()
