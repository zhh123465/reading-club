/** 在模拟器里调用 seed 云函数，初始化或刷新章节 */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const action = process.argv[2] || 'init'

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  console.log('CONNECTED', action)

  await mp.evaluate(
    (act) => {
      globalThis.__seed = 'pending'
      wx.cloud.callFunction({
        name: 'seed',
        data: { key: 'xinhuo-seed', action: act },
        success: (r) => {
          globalThis.__seed = JSON.stringify(r.result)
        },
        fail: (e) => {
          globalThis.__seed = 'FAIL ' + JSON.stringify(e)
        }
      })
    },
    action
  )

  for (let i = 0; i < 12; i++) {
    await sleep(1500)
    const v = await mp.evaluate(() => globalThis.__seed)
    if (v && v !== 'pending') {
      console.log('SEED_RESULT', v)
      await mp.disconnect()
      process.exit(0)
    }
  }

  console.log('SEED_TIMEOUT')
  await mp.disconnect()
  process.exit(2)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
