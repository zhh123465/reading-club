const api = require('./api')

let pending = null

/**
 * 确保已登录并拿到用户信息。
 * 首次进入会调 auth.login；未绑定身份时返回 needBind=true。
 */
function ensureUser(force) {
  const app = getApp()
  if (!force && app.globalData.user) return Promise.resolve(app.globalData.user)
  if (pending) return pending
  pending = api
    .call('auth.login')
    .then((data) => {
      const user = data.user || null
      app.globalData.user = user
      pending = null
      return user
    })
    .catch((e) => {
      pending = null
      throw e
    })
  return pending
}

function logout() {
  getApp().globalData.user = null
}

module.exports = { ensureUser, logout }
