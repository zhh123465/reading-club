/** 生成 tabBar 图标：81×81 PNG，两套颜色 */
const fs = require('fs')
const path = require('path')
const { chromium } = require(process.env.TEMP.replace(/\\/g, '/') + '/opencode/node_modules/playwright-core')

const CHROMES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
]
const exe = CHROMES.find((p) => fs.existsSync(p))
const OUT = 'D:/develop/reading-club/miniprogram/images/tabbar'
const COLORS = { '': '#6F675D', '-on': '#A32A25' }
const ICONS = ['home', 'book', 'pen', 'user']

;(async () => {
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ executablePath: exe, headless: true })
  const page = await browser.newPage({ viewport: { width: 400, height: 100 }, deviceScaleFactor: 1 })
  await page.goto('file:///D:/develop/reading-club/tools/icons.html')

  for (const [suffix, color] of Object.entries(COLORS)) {
    await page.evaluate((c) => {
      document.querySelectorAll('svg').forEach((s) => (s.style.stroke = c))
    }, color)
    for (const name of ICONS) {
      const el = await page.$('#' + name)
      await el.screenshot({ path: path.join(OUT, name + suffix + '.png'), omitBackground: true })
    }
  }
  await browser.close()
  console.log('icons:', fs.readdirSync(OUT).join(', '))
})()
