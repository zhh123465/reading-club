const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const fs = require('fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const OUT = 'D:/develop/reading-club/design/shots/cloud'
fs.mkdirSync(OUT, { recursive: true })

async function call(mp, action, data) {
  await mp.evaluate(
    (a, d) => {
      globalThis.__c = 'pending'
      wx.cloud.callFunction({
        name: 'api',
        data: Object.assign({ action: a }, d),
        success: (r) => (globalThis.__c = JSON.stringify(r.result).slice(0, 4000)),
        fail: (e) => (globalThis.__c = 'FAIL ' + JSON.stringify(e).slice(0, 400))
      })
    },
    action,
    data || {}
  )
  for (let i = 0; i < 12; i++) {
    await sleep(800)
    const v = await mp.evaluate(() => globalThis.__c)
    if (v && v !== 'pending') return v
  }
  return 'TIMEOUT'
}

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  const detail = await call(mp, 'book.detail', { id: 'b1' })
  try {
    const parsed = JSON.parse(detail)
    console.log('CHAPTERS', parsed.data && parsed.data.book && parsed.data.book.chapters.length)
    console.log('SOURCE', parsed.data && parsed.data.book && parsed.data.book.sourceType)
  } catch (e) {
    console.log('RAW', detail.slice(0, 300))
  }

  for (const [name, url] of [
    ['book', '/pages/book/book?id=b1'],
    ['reader', '/pages/reader/reader?id=b1&idx=1'],
    ['index', '/pages/index/index']
  ]) {
    try {
      await mp.reLaunch(url)
      await sleep(2500)
      await mp.screenshot({ path: OUT + '/' + name + '.png' })
      console.log('shot', name)
    } catch (e) {
      console.log('fail', name, e && e.message)
    }
  }

  await mp.disconnect()
  console.log('DONE')
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
