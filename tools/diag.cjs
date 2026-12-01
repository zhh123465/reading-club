/** 连接已在跑的小程序自动化端口，输出页面与 console，用于排查白屏 */
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')

;(async () => {
  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  mp.on('console', (m) => console.log('CONSOLE', m.type, JSON.stringify(m.args)))
  mp.on('exception', (e) => console.log('EXCEPTION', JSON.stringify(e).slice(0, 800)))
  const page = await mp.currentPage()
  console.log('PAGE', page && page.path)
  if (page) {
    const data = await page.data()
    console.log('DATA_KEYS', Object.keys(data || {}).join(','))
    console.log('DATA', JSON.stringify(data).slice(0, 600))
  }
  await new Promise((r) => setTimeout(r, 3000))
  await mp.disconnect()
  console.log('DONE')
  process.exit(0)
})().catch((e) => {
  console.log('FAIL', e && e.message)
  process.exit(1)
})
