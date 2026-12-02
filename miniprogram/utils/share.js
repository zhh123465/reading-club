const api = require('./api')
const { ensurePrivacy } = require('./privacy')

/** 生成可粘贴到 QQ 的小程序链接；失败时退化为小程序码 */
function shareToQQ(path, query) {
  wx.showLoading({ title: '生成中', mask: true })
  return api
    .call('share.link', { path, query })
    .then((r) => {
      wx.hideLoading()
      if (r.type === 'link') {
        wx.setClipboardData({
          data: r.url,
          success: () =>
            wx.showModal({
              title: '链接已复制',
              content: '粘贴到 QQ 发给好友，对方点击链接即可打开小程序。',
              showCancel: false
            })
        })
        return
      }

      wx.showLoading({ title: '下载小程序码', mask: true })
      ensurePrivacy()
        .then(() => {
          wx.cloud.downloadFile({
            fileID: r.fileID,
            success: (res) => {
              wx.hideLoading()
              wx.saveImageToPhotosAlbum({
                filePath: res.tempFilePath,
                success: () =>
                  wx.showModal({
                    title: '已保存到相册',
                    content: '把小程序码发到 QQ，对方用微信扫码即可打开。',
                    showCancel: false
                  }),
                fail: () =>
                  wx.showModal({
                    title: '保存失败',
                    content: '请在微信设置里允许「保存到相册」后重试。',
                    showCancel: false
                  })
              })
            },
            fail: () => {
              wx.hideLoading()
              wx.showToast({ title: '下载失败', icon: 'none' })
            }
          })
        })
        .catch(() => {
          wx.hideLoading()
          wx.showToast({ title: '请先同意隐私协议', icon: 'none' })
        })
    })
    .catch((e) => {
      wx.hideLoading()
      wx.showToast({ title: (e && e.message) || '生成失败', icon: 'none' })
    })
}

module.exports = { shareToQQ }
