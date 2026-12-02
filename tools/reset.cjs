/** 清空测试期的笔记/评论/打卡/积分等数据，保留书目与账号 */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  await mp.evaluate(() => {
    globalThis.__r = 'pending'
    wx.cloud.callFunction({
      name: 'seed',
      data: { key: 'xinhuo-seed', action: 'reset' },
      success: (r) => (globalThis.__r = JSON.stringify(r.result).slice(0, 600)),
      fail: (e) => (globalThis.__r = 'FAIL ' + JSON.stringify(e).slice(0, 400))
    })
  })
  for (let i = 0; i < 20; i++) {
    await sleep(1500)
    const v = await mp.evaluate(() => globalThis.__r)
    if (v && v !== 'pending') {
      console.log('RESET', v)
      break
    }
  }
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
