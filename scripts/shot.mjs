// Screenshot helper: node scripts/shot.mjs <url> <out.png> <width> <height> [waitMs] [fullPage]
import { chromium } from 'playwright-core'
const [url, out, w = '1440', h = '900', wait = '2500', full = ''] = process.argv.slice(2)
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'],
})
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +w < 600 ? 2 : 1 })
const logs = []
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`) })
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(+wait)
if (process.env.SCROLL) { await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'start' }), process.env.SCROLL); await page.waitForTimeout(1200) }
if (process.env.CLICK) { for (const sel of process.env.CLICK.split('|')) { await page.click(sel); await page.waitForTimeout(400) } }
await page.screenshot({ path: out, fullPage: full === 'full' })
console.log(logs.slice(0, 20).join('\n') || 'no console errors')
await browser.close()
