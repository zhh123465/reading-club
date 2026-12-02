const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const fs = require('fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const OUT = 'D:/develop/reading-club/design/shots/cloud'
fs.mkdirSync(OUT, { recursive: true })

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })

  await mp.evaluate(() => {
    wx.setStorageSync('xh_logged_out', 1)
    getApp().globalData.user = null
  })

  await mp.reLaunch('/pages/book/book?id=b1')
  await sleep(2000)
  const page = await mp.currentPage()
  const btn = await page.$('.btn-primary')
  if (btn) await btn.tap()
  await sleep(2500)

  const cur = await mp.currentPage()
  console.log('PATH', cur && cur.path)
  const data = await cur.data()
  console.log('CHAPTER_PARAS', data && data.chapter && data.chapter.paras && data.chapter.paras.length)
  await mp.screenshot({ path: OUT + '/reader-guest.png' })

  await mp.evaluate(() => wx.removeStorageSync('xh_logged_out'))
  console.log('DONE')
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
