/** 连接已运行的小程序，遍历页面并截图 */
const fs = require('fs')
const path = require('path')
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')

const OUT = 'D:/develop/reading-club/design/shots/app'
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

;(async () => {
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })

  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  console.log('CONNECTED')

  mp.on('console', (m) => {
    if (m.type === 'error') console.log('CONSOLE_ERROR', JSON.stringify(m.args).slice(0, 300))
  })
  mp.on('exception', (e) => console.log('EXCEPTION', JSON.stringify(e).slice(0, 400)))

  for (const [name, url] of PAGES) {
    try {
      await mp.reLaunch(url)
      await new Promise((r) => setTimeout(r, 1500))
      const page = await mp.currentPage()
      console.log('PAGE', name, page && page.path)
      await mp.screenshot({ path: path.join(OUT, name + '.png') })
    } catch (e) {
      console.log('FAIL', name, e && e.message)
    }
  }

  await mp.disconnect()
  console.log('DONE')
  process.exit(0)
})().catch((e) => {
  console.log('CONNECT_FAIL', e && e.message)
  process.exit(1)
})
