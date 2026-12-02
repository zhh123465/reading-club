const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const fs = require('fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const OUT = 'D:/develop/reading-club/design/shots/cloud'
fs.mkdirSync(OUT, { recursive: true })
const PAGES = [
  ['index', '/pages/index/index'],
  ['notes', '/pages/notes/notes'],
  ['checkin', '/pages/checkin/checkin'],
  ['me', '/pages/me/me'],
  ['library', '/pages/library/library'],
  ['campaign', '/pages/campaign/campaign'],
  ['rank', '/pages/rank/rank'],
  ['note', '/pages/note/note?id=c2305f696b0ee94e006edd3c776eb5f3']
]

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  for (const [name, url] of PAGES) {
    await mp.reLaunch(url)
    await sleep(1600)
    await mp.screenshot({ path: OUT + '/' + name + '.png' })
    console.log('ok', name)
  }
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
