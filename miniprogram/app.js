const { CLOUD_ENV } = require('./config')

App({
  globalData: {
    user: null,
    mock: false,
    envReady: false
  },

  onLaunch() {
    // 未配置云环境时进入本地演示模式，保证没有 AppID 也能跑通页面
    if (!CLOUD_ENV || !wx.cloud) {
      this.globalData.mock = true
      this.globalData.envReady = true
      this.globalData.user = require('./utils/mock').demoUser
      return
    }
    wx.cloud.init({ env: CLOUD_ENV, traceUser: true })
    this.globalData.envReady = true
  },

  onError(err) {
    console.error('[app error]', err)
  }
})
