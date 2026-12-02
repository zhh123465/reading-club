const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')
const { fmtDuration } = require('../../utils/format')

Page({
  data: {
    loading: true,
    user: {},
    greeting: '你好',
    checkin: { durationText: '0 分钟', streak: 0, points: 0, checked: false, seconds: 0 },
    campaign: null,
    notes: [],
    recommend: [],
    quote: {}
  },

  onLoad() {
    const h = new Date().getHours()
    const greeting = h < 6 ? '夜深了' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好'
    this.setData({ greeting })
    this.load()
  },

  onShow() {
    if (!this.data.loading) this.loadCheckin()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    return ensureUser()
      .then(() =>
        Promise.all([api.call('home.get'), api.call('checkin.status')])
      )
      .then(([home, checkin]) => {
        this.setData({
          loading: false,
          user: home.user,
          campaign: Object.assign({}, home.campaign, {
            coverBook: { title: home.campaign.bookTitle, color: 'c1' }
          }),
          notes: home.notes,
          recommend: home.recommend,
          quote: home.quote,
          checkin: Object.assign({}, checkin, {
            durationText: fmtDuration(checkin.seconds)
          })
        })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  loadCheckin() {
    api.call('checkin.status').then((c) => {
      this.setData({ checkin: Object.assign({}, c, { durationText: fmtDuration(c.seconds) }) })
    })
  },

  goCampaign() {
    wx.navigateTo({ url: '/pages/campaign/campaign' })
  },

  goCheckin() {
    requireLogin()
      .then(() => wx.navigateTo({ url: '/pages/checkin/checkin' }))
      .catch(() => {})
  },

  goRank() {
    wx.navigateTo({ url: '/pages/rank/rank' })
  },

  goBook(e) {
    wx.navigateTo({ url: '/pages/book/book?id=' + e.currentTarget.dataset.id })
  },

  goNotes() {
    wx.switchTab({ url: '/pages/notes/notes' })
  },

  goWrite() {
    requireLogin()
      .then(() => wx.navigateTo({ url: '/pages/note-edit/note-edit' }))
      .catch(() => {})
  },

  onLike(e) {
    const id = e.detail.id
    requireLogin()
      .then(() => api.call('note.like', { id }))
      .then((r) => {
        if (!r) return
        const notes = this.data.notes.map((n) => {
          if (n._id !== id) return n
          return Object.assign({}, n, {
            liked: r.liked,
            likeCount: n.likeCount + (r.liked ? 1 : -1)
          })
        })
        this.setData({ notes })
      })
      .catch(() => {})
  }
})
