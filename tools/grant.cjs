/** 把某个学号提升为管理员：node tools/grant.cjs <学号> */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const studentNo = process.argv[2] || '2023010101'

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  await mp.evaluate(
    (no) => {
      globalThis.__g = 'pending'
      wx.cloud.callFunction({
        name: 'seed',
        data: { key: 'xinhuo-seed', action: 'grant', studentNo: no, role: 'admin' },
        success: (r) => (globalThis.__g = JSON.stringify(r.result)),
        fail: (e) => (globalThis.__g = 'FAIL ' + JSON.stringify(e))
      })
    },
    studentNo
  )
  for (let i = 0; i < 10; i++) {
    await sleep(1200)
    const v = await mp.evaluate(() => globalThis.__g)
    if (v && v !== 'pending') {
      console.log('GRANT', v)
      break
    }
  }
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
