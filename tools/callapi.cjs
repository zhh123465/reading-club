/** 直接调用云函数 api 的某个 action，打印返回，便于定位 */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const action = process.argv[2] || 'home.get'

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  await mp.evaluate((a) => {
    globalThis.__r = 'pending'
    wx.cloud.callFunction({
      name: 'api',
      data: { action: a },
      success: (r) => (globalThis.__r = JSON.stringify(r.result).slice(0, 1500)),
      fail: (e) => (globalThis.__r = 'FAIL ' + JSON.stringify(e).slice(0, 1500))
    })
  }, action)

  for (let i = 0; i < 10; i++) {
    await sleep(1200)
    const v = await mp.evaluate(() => globalThis.__r)
    if (v && v !== 'pending') {
      console.log('RESULT', v)
      break
    }
  }
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
