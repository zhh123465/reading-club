/** 给当前测试账号补上学号并升管理员 */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const openid = 'oYI4RxpUTTTI0CuBi5AkOe0gDs0E'

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  await mp.evaluate(
    (oid) => {
      globalThis.__p = 'pending'
      wx.cloud.callFunction({
        name: 'seed',
        data: {
          key: 'xinhuo-seed',
          action: 'patchUser',
          openid: oid,
          data: { studentNo: '241603010219', role: 'admin', roleText: '管理员' }
        },
        success: (r) => (globalThis.__p = JSON.stringify(r.result).slice(0, 300)),
        fail: (e) => (globalThis.__p = 'FAIL ' + JSON.stringify(e).slice(0, 300))
      })
    },
    openid
  )
  for (let i = 0; i < 10; i++) {
    await sleep(1200)
    const v = await mp.evaluate(() => globalThis.__p)
    if (v && v !== 'pending') {
      console.log('PATCH', v)
      break
    }
  }
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
