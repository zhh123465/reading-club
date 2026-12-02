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
    wx.showModal({
      title: '导出本周数据',
      content: '正式版将生成 Excel（含笔记数、参与率、积分明细）。当前演示模式仅提示。',
      showCancel: false
    })
  },

  goImport() {
    wx.navigateTo({ url: '/pages/admin-import/admin-import' })
  }
})
