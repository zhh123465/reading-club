/** 云环境后端链路：写笔记 → 阅读计时 → 签到 → 榜单 */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function call(mp, action, data) {
  await mp.evaluate(
    (a, d) => {
      globalThis.__c = 'pending'
      wx.cloud.callFunction({
        name: 'api',
        data: Object.assign({ action: a }, d),
        success: (r) => (globalThis.__c = JSON.stringify(r.result).slice(0, 400)),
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
  console.log('CONNECTED')

  console.log('NOTE', await call(mp, 'note.create', {
    bookId: 'b1',
    bookTitle: '共产党宣言',
    chapterTitle: '第一章',
    quote: '无产者在这个革命中失去的只是锁链。',
    thought: '这句话的前半句是有具体所指的：失去的是选择劳动方式的自由，而不是抽象的“一切”。',
    visibility: 'all'
  }))

  for (let i = 0; i < 6; i++) {
    await call(mp, 'checkin.report', { seconds: 120 })
  }
  console.log('CHECKIN_DO', await call(mp, 'checkin.do', {}))
  console.log('CHECKIN_STATUS', await call(mp, 'checkin.status', {}))
  console.log('RANK', await call(mp, 'rank.list', { range: 'week' }))
  console.log('ME', await call(mp, 'me.get', {}))

  await mp.reLaunch('/pages/me/me')
  await sleep(2000)
  await mp.screenshot({ path: 'D:/develop/reading-club/design/shots/cloud/me.png' })

  await mp.reLaunch('/pages/rank/rank')
  await sleep(2000)
  await mp.screenshot({ path: 'D:/develop/reading-club/design/shots/cloud/rank.png' })

  await mp.reLaunch('/pages/notes/notes')
  await sleep(2000)
  await mp.screenshot({ path: 'D:/develop/reading-club/design/shots/cloud/notes.png' })

  await mp.disconnect()
  console.log('DONE')
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
