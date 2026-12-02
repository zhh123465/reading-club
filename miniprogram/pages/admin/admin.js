const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')

Page({
  data: {
    loading: true,
    stats: null,
    queue: [],
    handling: false
  },

  onLoad() {
    ensureUser().then(() => this.load())
  },

  load() {
    return api
      .call('admin.stats')
      .then((s) => this.setData({ loading: false, stats: s, queue: s.queue }))
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '无权限或加载失败', icon: 'none' })
      })
  },

  audit(e) {
    const { id, pass } = e.currentTarget.dataset
    if (this.data.handling) return
    wx.showModal({
      title: pass ? '通过这条笔记？' : '驳回这条笔记？',
      content: pass ? '通过后将出现在笔记流。' : '驳回会通知作者，并记录原因。',
      success: (r) => {
        if (!r.confirm) return
        this.setData({ handling: true })
        api
          .call('admin.auditNote', { id, pass })
          .then(() => {
            this.setData({
              handling: false,
              queue: this.data.queue.filter((q) => q._id !== id)
            })
            wx.showToast({ title: pass ? '已通过' : '已驳回', icon: 'none' })
          })
          .catch((err) => {
            this.setData({ handling: false })
            wx.showToast({ title: err.message || '操作失败', icon: 'none' })
          })
      }
    })
  },

  exportData() {
    wx.showLoading({ title: '生成中', mask: true })
    api
      .call('admin.export')
      .then((r) => {
        wx.hideLoading()
        wx.showLoading({ title: '下载中', mask: true })
        return new Promise((resolve, reject) => {
          wx.cloud.downloadFile({
            fileID: r.fileID,
            success: (res) => {
              wx.hideLoading()
              wx.openDocument({
                filePath: res.tempFilePath,
                fileType: 'xlsx',
                showMenu: true,
                success: () => resolve(),
                fail: (e) => reject(e)
              })
            },
            fail: (e) => reject(e)
          })
        })
      })
      .catch((e) => {
        wx.hideLoading()
        wx.showToast({ title: (e && e.message) || '导出失败', icon: 'none' })
      })
  },

  goImport() {
    wx.navigateTo({ url: '/pages/admin-import/admin-import' })
  }
})
