const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const fs = require('fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const OUT = 'D:/develop/reading-club/design/shots/cloud'
fs.mkdirSync(OUT, { recursive: true })

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  const errs = []
  mp.on('console', (m) => {
    if (m.type === 'error') errs.push(JSON.stringify(m.args).slice(0, 200))
  })

  // 模拟点「退出登录」
  await mp.evaluate(() => {
    wx.setStorageSync('xh_logged_out', 1)
    getApp().globalData.user = null
  })
  await mp.reLaunch('/pages/index/index')
  await sleep(2500)
  await mp.screenshot({ path: OUT + '/guest-index.png' })

  await mp.reLaunch('/pages/me/me')
  await sleep(2000)
  await mp.screenshot({ path: OUT + '/guest-me.png' })

  // 恢复登录态
  await mp.evaluate(() => {
    wx.removeStorageSync('xh_logged_out')
  })
  await mp.reLaunch('/pages/index/index')
  await sleep(2500)
  await mp.screenshot({ path: OUT + '/index.png' })

  console.log('ERRORS', errs.join(' | ').slice(0, 500))
  console.log('DONE')
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
