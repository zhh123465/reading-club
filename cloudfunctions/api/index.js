const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const ctx = { db, _, cloud }

const routes = Object.assign(
  {},
  require('./lib/user'),
  require('./lib/books'),
  require('./lib/notes'),
  require('./lib/checkin'),
  require('./lib/campaign'),
  require('./lib/rank'),
  require('./lib/admin'),
  require('./lib/home'),
  require('./lib/me'),
  require('./lib/share')
)

// 去掉以 __ 开头的内部工具，只保留 action
Object.keys(routes).forEach((k) => {
  if (k.indexOf('__') === 0) delete routes[k]
})

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const action = event.action
  const handler = routes[action]
  if (!handler) return { code: 404, message: '未知接口：' + action }

  try {
    const data = await handler(event, Object.assign({ openid: OPENID }, ctx))
    return { code: 0, data: data === undefined ? null : data }
  } catch (e) {
    console.error('[api]', action, e)
    return { code: e.code || 500, message: e.message || '服务异常，请稍后再试' }
  }
}
