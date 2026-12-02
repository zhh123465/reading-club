const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')
const { fmtDuration } = require('../../utils/format')

Page({
  data: {
    loading: true,
    guest: false,
    user: { name: '', branch: '', roleText: '' },
    stats: {},
    durationText: '0 分钟',
    shelf: [],
    canAdmin: false
  },

  onLoad() {
    const auth = require('../../utils/auth')
    if (!auth.isLoggedIn()) {
      this.setData({ loading: false, guest: true })
      return
    }
    requireLogin()
      .then(() => this.load())
      .catch(() => this.setData({ loading: false, guest: true }))
  },

  goLogin() {
    requireLogin()
      .then(() => {
        this.setData({ guest: false, loading: true })
        this.load()
      })
      .catch(() => {})
  },

  onShow() {
    if (!this.data.loading) this.load()
  },

  load() {
    return api
      .call('me.get')
      .then((res) => {
        const u = res.user
        this.setData({
          loading: false,
          user: u,
          stats: res.stats,
          durationText: fmtDuration(res.stats.seconds),
          shelf: res.shelf,
          canAdmin: u.role === 'admin' || u.role === 'secretary'
        })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  exportArchive() {
    api.call('me.archive').then((a) => {
      const text =
        a.term +
        ' 学习档案\n' +
        a.user.name +
        ' · ' +
        a.user.branch +
        '\n\n' +
        '读完 ' + a.stats.books + ' 本 / 笔记 ' + a.stats.notes + ' 篇 / 被点评 ' + a.stats.reviews + ' 次\n' +
        '累计阅读 ' + fmtDuration(a.stats.seconds) + ' / 连续打卡 ' + a.stats.days + ' 天\n\n' +
        '最近在读：' + a.books.join('、') + '\n\n' +
        a.notes.map((n) => '· ' + n.date + ' 《' + n.book + '》' + n.title).join('\n')
      wx.setClipboardData({
        data: text,
        success: () => {
          wx.showModal({
            title: '学习档案已复制',
            content: '可直接粘贴到 Word 或微信里。正式版将支持导出 PDF / Excel。',
            showCancel: false
          })
        }
      })
    })
  },

  goCheckin() {
    wx.navigateTo({ url: '/pages/checkin/checkin' })
  },

  goRank() {
    wx.navigateTo({ url: '/pages/rank/rank' })
  },

  goNotes() {
    wx.switchTab({ url: '/pages/notes/notes' })
  },

  goBook(e) {
    wx.navigateTo({ url: '/pages/book/book?id=' + e.currentTarget.dataset.id })
  },

  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' })
  },

  goEdit() {
    wx.navigateTo({ url: '/pages/bind/bind' })
  },

  about() {
    wx.showModal({
      title: '丹书札记',
      content: '学院共读与学习分享平台。\n版本 0.1.0\n\n愿你在这里读到的不只是书，还有人。',
      showCancel: false
    })
  },

  privacy() {
    wx.showModal({
      title: '隐私说明',
      content: '仅收集姓名、学号、支部用于身份核验和内容归属；不收集手机号、位置与通讯录。学习数据仅用于本人档案与院内统计。',
      showCancel: false
    })
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后仍可浏览书库和笔记，阅读与写笔记需要重新登录。',
      confirmText: '退出',
      success: (r) => {
        if (!r.confirm) return
        require('../../utils/session').logout()
        wx.reLaunch({
          url: '/pages/index/index',
          success: () => wx.showToast({ title: '已退出', icon: 'none' })
        })
      }
    })
  },

  resetAccount() {
    wx.showModal({
      title: '清除本机绑定',
      content: '会删除当前微信在本小程序里的身份与学习记录，下次进入需要重新填写姓名学号。仅用于换号测试，正式使用请谨慎。',
      confirmText: '清除',
      success: (r) => {
        if (!r.confirm) return
        wx.showLoading({ title: '处理中', mask: true })
        api
          .call('auth.unbind')
          .then(() => {
            wx.hideLoading()
            require('../../utils/session').logout()
            wx.reLaunch({ url: '/pages/index/index' })
          })
          .catch((e) => {
            wx.hideLoading()
            wx.showToast({ title: (e && e.message) || '操作失败', icon: 'none' })
          })
      }
    })
  }
})
