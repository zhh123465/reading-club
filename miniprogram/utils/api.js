const app = getApp()

function call(action, data = {}) {
  const a = getApp()
  if (!a.globalData.envReady) {
    return Promise.reject(new Error('应用未初始化'))
  }
  if (a.globalData.mock) {
    return require('./mock').call(action, data)
  }
  return wx.cloud
    .callFunction({ name: 'api', data: Object.assign({ action }, data) })
    .then((res) => {
      const r = res.result || {}
      if (r.code !== 0) {
        const err = new Error(r.message || '请求失败')
        err.code = r.code
        throw err
      }
      return r.data
    })
}

function upload(filePath) {
  const a = getApp()
  if (a.globalData.mock) return Promise.resolve({ fileID: filePath })
  const ext = (filePath.match(/\.(\w+)$/) || [, 'jpg'])[1]
  const cloudPath = `notes/${Date.now()}-${Math.floor(Math.random() * 1e6)}.${ext}`
  return wx.cloud.uploadFile({ cloudPath, filePath }).then((r) => ({ fileID: r.fileID }))
}

module.exports = { call, upload }
