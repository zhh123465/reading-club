const api = require('./api')

function currentUser() {
  const app = getApp()
  return (app && app.globalData && app.globalData.user) || null
}

function isLoggedIn() {
  const u = currentUser()
  return !!(u && u.name && u.status === 'active')
}

function login() {
  return new Promise((resolve, reject) => {
    wx.showModal({
      title: '需要登录',
      content: '登录后即可阅读全文、写笔记、签到和参与共读。',
      confirmText: '微信登录',
      cancelText: '先逛逛',
      success(res) {
        if (!res.confirm) return reject(new Error('cancel'))
        wx.showLoading({ title: '登录中', mask: true })
        wx.login({
          success() {
            api
              .call('auth.login')
              .then((data) => {
                wx.hideLoading()
                const user = data && data.user
                if (user && user.name) {
                  getApp().globalData.user = user
                  resolve(user)
                } else {
                  wx.navigateTo({ url: '/pages/bind/bind' })
                  reject(new Error('needBind'))
                }
              })
              .catch((e) => {
                wx.hideLoading()
                reject(e)
              })
          },
          fail(e) {
            wx.hideLoading()
            reject(e)
          }
        })
      },
      fail(e) {
        reject(e)
      }
    })
  })
}

/** 未登录时弹登录，登录成功继续；用户取消则 reject('cancel') */
function requireLogin() {
  return isLoggedIn() ? Promise.resolve(currentUser()) : login()
}

module.exports = { requireLogin, isLoggedIn, currentUser, login }
