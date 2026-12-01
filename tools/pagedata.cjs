const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  const errs = []
  mp.on('console', (m) => {
    if (m.type === 'error' || m.type === 'warning') errs.push(m.type + ': ' + JSON.stringify(m.args).slice(0, 300))
  })
  mp.on('exception', (e) => errs.push('EXC: ' + JSON.stringify(e).slice(0, 400)))

  const page = await mp.reLaunch('/pages/index/index')
  await sleep(3000)
  const data = await page.data()
  console.log('PATH', page.path)
  console.log('KEYS', Object.keys(data || {}).join(','))
  console.log('LOADING', data && data.loading)
  console.log('USER', JSON.stringify(data && data.user).slice(0, 200))
  console.log('CAMPAIGN', JSON.stringify(data && data.campaign).slice(0, 200))
  console.log('NOTES', (data && data.notes && data.notes.length) || 0)
  console.log('CHECKIN', JSON.stringify(data && data.checkin))
  console.log('ERRORS', errs.join(' | ').slice(0, 1200))
  await mp.disconnect()
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
