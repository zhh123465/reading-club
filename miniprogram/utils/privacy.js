/** 隐私接口授权：调用相册/保存图片前先触发官方隐私弹窗 */
function ensurePrivacy() {
  return new Promise((resolve, reject) => {
    if (!wx.requirePrivacyAuthorize) return resolve()
    wx.requirePrivacyAuthorize({
      success: () => resolve(),
      fail: (e) => reject(e)
    })
  })
}

module.exports = { ensurePrivacy }
