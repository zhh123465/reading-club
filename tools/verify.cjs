/**
 * 用微信开发者工具自动化跑一遍核心页面并截图。
 * 运行：node tools/verify.cjs [--keep]
 * 依赖：D:\mcp\wechat-devtools-mcp\node_modules\miniprogram-automator
 */
const path = require('path')
const fs = require('fs')
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')

const ROOT = 'D:/develop/reading-club'
const OUT = path.join(ROOT, 'design/shots/app')
const PAGES = [
  ['index', '/pages/index/index'],
  ['library', '/pages/library/library'],
  ['book', '/pages/book/book?id=b1'],
  ['reader', '/pages/reader/reader?id=b1&idx=1'],
  ['note-edit', '/pages/note-edit/note-edit?bookId=b1'],
  ['notes', '/pages/notes/notes'],
  ['note', '/pages/note/note?id=n2'],
  ['campaign', '/pages/campaign/campaign'],
  ['checkin', '/pages/checkin/checkin'],
  ['rank', '/pages/rank/rank'],
  ['me', '/pages/me/me'],
  ['admin', '/pages/admin/admin']
]

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })

  const mp = await automator.launch({
    cliPath: 'D:/微信web开发者工具/cli.bat',
    projectPath: ROOT,
    trustProject: true,
    timeout: 120000
  })

  mp.on('console', (msg) => {
    if (msg.type === 'error') console.log('[console.error]', msg.args && msg.args.join(' '))
  })

  for (const [name, url] of PAGES) {
    try {
      const page = await mp.reLaunch(url)
      await page.waitFor(1200)
      await mp.screenshot({ path: path.join(OUT, name + '.png') })
      console.log('ok', name)
    } catch (e) {
      console.log('fail', name, e.message)
    }
  }

  if (process.argv.indexOf('--keep') < 0) await mp.close()
  console.log('DONE', OUT)
}

main().catch((e) => {
  console.error('LAUNCH_FAILED', e && e.message)
  process.exit(1)
})
