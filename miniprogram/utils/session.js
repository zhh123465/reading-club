const api = require('./api')

let pending = null

/**
 * 确保已登录并拿到用户信息。
 * 首次进入会调 auth.login；云环境下未绑定身份会跳到绑定页。
 */
function ensureUser(force) {
  const app = getApp()
  if (!force && app.globalData.user) return Promise.resolve(app.globalData.user)
  if (pending) return pending

  pending = api
    .call('auth.login')
    .then((data) => {
      const user = data && data.user
      pending = null
      if (!user) {
        const err = new Error('请先完善身份')
        err.code = 'NEED_BIND'
        wx.reLaunch({ url: '/pages/bind/bind' })
        throw err
      }
      app.globalData.user = user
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
