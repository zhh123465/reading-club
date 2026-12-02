const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')
const { fmtDuration } = require('../../utils/format')

Page({
  data: {
    loading: true,
    checked: false,
    canCheckin: false,
    seconds: 0,
    durationText: '0 分钟',
    streak: 0,
    days: [],
    points: 0,
    checking: false
  },

  onLoad() {
    requireLogin()
      .then(() => this.load())
      .catch(() => setTimeout(() => wx.navigateBack({ delta: 1 }), 300))
  },

  onShow() {
    if (!this.data.loading) this.load()
  },

  load() {
    return api
      .call('checkin.status')
      .then((s) =>
        this.setData({
          loading: false,
          checked: s.checked,
          canCheckin: s.canCheckin,
          seconds: s.seconds,
          durationText: fmtDuration(s.seconds),
          streak: s.streak,
          days: s.days,
          points: s.points
        })
      )
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  doCheckin() {
    if (this.data.checked) {
      wx.showToast({ title: '今天已经签过了', icon: 'none' })
      return
    }
    if (!this.data.canCheckin) {
      wx.showModal({
        title: '还不能签到',
        content: '阅读满 10 分钟，或今天写过一篇笔记，就可以签到。',
        showCancel: false
      })
      return
    }
    if (this.data.checking) return
    this.setData({ checking: true })
    api
      .call('checkin.do')
      .then((r) => {
        this.setData({ checking: false })
        if (!r.ok) {
          wx.showToast({ title: r.message, icon: 'none' })
          return
        }
        wx.showToast({ title: '签到成功 +2 积分', icon: 'none' })
        this.load()
      })
      .catch((e) => {
        this.setData({ checking: false })
        wx.showToast({ title: e.message || '签到失败', icon: 'none' })
      })
  },

  goRead() {
    wx.navigateTo({ url: '/pages/reader/reader?id=b1&idx=1' })
  },

  goRank() {
    wx.navigateTo({ url: '/pages/rank/rank' })
  },
})
