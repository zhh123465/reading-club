const api = require('./api')

const LOGOUT_KEY = 'xh_logged_out'
let pending = null

function setLoggedOut(v) {
  try {
    if (v) wx.setStorageSync(LOGOUT_KEY, 1)
    else wx.removeStorageSync(LOGOUT_KEY)
  } catch (e) {}
}

function isLoggedOut() {
  try {
    return !!wx.getStorageSync(LOGOUT_KEY)
  } catch (e) {
    return false
  }
}

function currentUser() {
  const app = getApp()
  return (app && app.globalData && app.globalData.user) || null
}

/**
 * 确保已登录。主动退出过（loggedOut 标记）时直接返回 null，不自动登录。
 */
function ensureUser(force) {
  const app = getApp()
  if (!force && app.globalData.user) return Promise.resolve(app.globalData.user)
  if (!force && isLoggedOut()) return Promise.resolve(null)
  if (pending) return pending

  pending = api
    .call('auth.login')
    .then((data) => {
      const user = data && data.user
      pending = null
      app.globalData.user = user || null
      return user || null
    })
    .catch((e) => {
      pending = null
      throw e
    })
  return pending
}

function logout() {
  setLoggedOut(true)
  getApp().globalData.user = null
}

module.exports = { ensureUser, logout, setLoggedOut, isLoggedOut, currentUser }
