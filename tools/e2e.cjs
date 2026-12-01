/** 云环境端到端：绑定身份 → 首页 → 书库 → 打卡，逐页截图 */
const fs = require('fs')
const path = require('path')
const automator = require('D:/mcp/wechat-devtools-mcp/node_modules/miniprogram-automator')

const OUT = 'D:/develop/reading-club/design/shots/cloud'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })

  const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' })
  console.log('CONNECTED')

  mp.on('console', (m) => {
    if (m.type === 'error') console.log('CONSOLE_ERROR', JSON.stringify(m.args).slice(0, 300))
  })

  // 1. 绑定
  let page = await mp.reLaunch('/pages/bind/bind')
  await sleep(1200)
  const inputs = await page.$$('input')
  console.log('INPUTS', inputs.length)
  if (inputs[0]) await inputs[0].input('林知远')
  if (inputs[1]) await inputs[1].input('2023010101')
  await mp.screenshot({ path: path.join(OUT, 'bind.png') })

  const submit = await page.$('.btn-primary')
  if (submit) await submit.tap()
  await sleep(2500)
  console.log('AFTER_BIND', (await mp.currentPage()).path)
  await mp.screenshot({ path: path.join(OUT, 'home.png') })

  // 2. 书库
  page = await mp.reLaunch('/pages/library/library')
  await sleep(1800)
  await mp.screenshot({ path: path.join(OUT, 'library.png') })
  console.log('BOOK_ROWS', (await page.$$('.book-row')).length)

  // 3. 打卡
  page = await mp.reLaunch('/pages/checkin/checkin')
  await sleep(1500)
  await mp.screenshot({ path: path.join(OUT, 'checkin.png') })

  // 4. 我的
  page = await mp.reLaunch('/pages/me/me')
  await sleep(1500)
  await mp.screenshot({ path: path.join(OUT, 'me.png') })

  await mp.disconnect()
  console.log('DONE')
  process.exit(0)
})().catch((e) => {
  console.log('ERR', e && e.message)
  process.exit(1)
})
