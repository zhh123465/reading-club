const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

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
  const parsed = JSON.parse(detail)
  console.log('CHAPTERS', parsed.data && parsed.data.book && parsed.data.book.chapters.length)
  console.log('SOURCE', parsed.data && parsed.data.book && parsed.data.book.sourceType)

  await mp.reLaunch('/pages/book/book?id=b1')
  await sleep(2000)
  await mp.screenshot({ path: 'D:/develop/reading-club/design/shots/cloud/book.png' })

  await mp.reLaunch('/pages/reader/reader?id=b1&idx=1')
  await sleep(2000)
  await mp.screenshot({ path: 'D:/develop/reading-club/design/shots/cloud/reader.png' })

  await mp.reLaunch('/pages/index/index')
  await sleep(2000)
  await mp.screenshot({ path: 'D:/develop/reading-club/design/shots/cloud/index.png' })

  await mp.disconnect()
  console.log('DONE')
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
