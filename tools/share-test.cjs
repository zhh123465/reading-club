const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  await mp.evaluate(() => {
    globalThis.__s = 'pending'
    wx.cloud.callFunction({
      name: 'api',
      data: { action: 'share.link', path: 'pages/book/book', query: 'id=b1' },
      success: (r) => (globalThis.__s = JSON.stringify(r.result).slice(0, 500)),
      fail: (e) => (globalThis.__s = 'FAIL ' + JSON.stringify(e).slice(0, 500))
    })
  })
  for (let i = 0; i < 12; i++) {
    await sleep(1200)
    const v = await mp.evaluate(() => globalThis.__s)
    if (v && v !== 'pending') {
      console.log('SHARE', v)
      break
    }
  }
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
